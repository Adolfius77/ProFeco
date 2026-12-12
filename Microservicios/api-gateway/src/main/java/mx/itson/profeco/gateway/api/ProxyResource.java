package mx.itson.profeco.gateway.api;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;
import org.eclipse.microprofile.jwt.JsonWebToken;
import org.jboss.logging.Logger;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@Path("/api")
public class ProxyResource {

    private static final Logger LOG = Logger.getLogger(ProxyResource.class);

    private static final HttpClient HTTP = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    @Inject
    JsonWebToken jwt;

    @Inject
    Destinos destinos;

    @GET
    @Path("{ruta: .*}")
    public Response get(@PathParam("ruta") String ruta, @Context UriInfo uri, @Context HttpHeaders headers) {
        return reenviar("GET", ruta, uri, headers, null);
    }

    @POST
    @Path("{ruta: .*}")
    @Consumes(MediaType.WILDCARD)
    public Response post(@PathParam("ruta") String ruta, @Context UriInfo uri, @Context HttpHeaders headers, byte[] cuerpo) {
        return reenviar("POST", ruta, uri, headers, cuerpo);
    }

    @PUT
    @Path("{ruta: .*}")
    @Consumes(MediaType.WILDCARD)
    public Response put(@PathParam("ruta") String ruta, @Context UriInfo uri, @Context HttpHeaders headers, byte[] cuerpo) {
        return reenviar("PUT", ruta, uri, headers, cuerpo);
    }

    @DELETE
    @Path("{ruta: .*}")
    public Response delete(@PathParam("ruta") String ruta, @Context UriInfo uri, @Context HttpHeaders headers) {
        return reenviar("DELETE", ruta, uri, headers, null);
    }

    private Response reenviar(String metodo, String ruta, UriInfo uri, HttpHeaders headers, byte[] cuerpo) {
        String base = destinos.para(ruta);
        if (base == null) {
            return error(Response.Status.NOT_FOUND, "Ruta no encontrada");
        }
        URI original = uri.getRequestUri();
        String destino = base + original.getRawPath()
                + (original.getRawQuery() == null ? "" : "?" + original.getRawQuery());

        HttpRequest.BodyPublisher publicador = (cuerpo == null || cuerpo.length == 0)
                ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofByteArray(cuerpo);
        HttpRequest.Builder peticion = HttpRequest.newBuilder(URI.create(destino))
                .timeout(Duration.ofSeconds(15))
                .method(metodo, publicador)
                .header("Accept", "application/json");
        MediaType tipo = headers.getMediaType();
        if (tipo != null) {
            peticion.header("Content-Type", tipo.toString());
        }
        agregarIdentidad(peticion);

        try {
            HttpResponse<byte[]> respuesta = HTTP.send(peticion.build(), HttpResponse.BodyHandlers.ofByteArray());
            Response.ResponseBuilder salida = Response.status(respuesta.statusCode());
            respuesta.headers().firstValue("Content-Type").ifPresent(ct -> salida.header("Content-Type", ct));
            byte[] cuerpoRespuesta = respuesta.body();
            if (cuerpoRespuesta != null && cuerpoRespuesta.length > 0) {
                salida.entity(cuerpoRespuesta);
            }
            return salida.build();
        } catch (IOException e) {
            LOG.warnf("No se pudo contactar %s (%s)", destino, e.getMessage());
            return error(Response.Status.BAD_GATEWAY, "El servicio no esta disponible");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return error(Response.Status.BAD_GATEWAY, "Peticion interrumpida");
        }
    }

    private void agregarIdentidad(HttpRequest.Builder peticion) {
        if (jwt == null || jwt.getRawToken() == null) {
            return;
        }
        if (jwt.getName() != null) {
            peticion.header("X-Usuario", jwt.getName());
        }
        if (jwt.getGroups() != null && !jwt.getGroups().isEmpty()) {
            peticion.header("X-Rol", jwt.getGroups().iterator().next());
        }
        String nombre = claimTexto("nombre");
        if (nombre != null) {
            peticion.header("X-Usuario-Nombre", URLEncoder.encode(nombre, StandardCharsets.UTF_8));
        }
        String establecimiento = claimTexto("establecimientoId");
        if (establecimiento != null) {
            peticion.header("X-Establecimiento-Id", establecimiento);
        }
    }

    private String claimTexto(String nombre) {
        Object valor = jwt.getClaim(nombre);
        if (valor == null) {
            return null;
        }
        String texto = valor.toString();
        if (texto.length() >= 2 && texto.startsWith("\"") && texto.endsWith("\"")) {
            texto = texto.substring(1, texto.length() - 1);
        }
        return texto.isBlank() || "null".equals(texto) ? null : texto;
    }

    private static Response error(Response.Status estado, String mensaje) {
        String json = "{\"mensaje\":\"" + mensaje + "\"}";
        return Response.status(estado).type(MediaType.APPLICATION_JSON).entity(json).build();
    }
}
