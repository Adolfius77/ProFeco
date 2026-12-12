package mx.itson.profeco.retroalimentacion.api;

import io.quarkus.panache.common.Sort;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.retroalimentacion.api.PeticionesOpiniones.NuevaSugerencia;
import mx.itson.profeco.retroalimentacion.dominio.Sugerencia;

import java.time.LocalDateTime;
import java.util.List;

@Path("/api/wishlist")
@Produces(MediaType.APPLICATION_JSON)
public class WishlistResource {

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response sugerir(NuevaSugerencia nueva, @HeaderParam("X-Usuario") String usuario) {
        if (nueva == null || nueva.establecimientoId() == null || nueva.establecimiento() == null
                || nueva.establecimiento().isBlank()) {
            return error(Response.Status.BAD_REQUEST, "Falta el establecimiento");
        }
        if (nueva.descripcion() == null || nueva.descripcion().isBlank() || nueva.descripcion().length() > 300) {
            return error(Response.Status.BAD_REQUEST, "Describe el producto o servicio en máximo 300 caracteres");
        }
        Sugerencia sugerencia = new Sugerencia();
        sugerencia.establecimientoId = nueva.establecimientoId();
        sugerencia.establecimiento = nueva.establecimiento().trim();
        sugerencia.descripcion = nueva.descripcion().trim();
        sugerencia.autor = usuario == null ? "desconocido" : usuario;
        sugerencia.creadaEn = LocalDateTime.now();
        sugerencia.persist();
        return Response.status(Response.Status.CREATED).entity(SugerenciaDTO.de(sugerencia)).build();
    }

    @GET
    @Path("/mias")
    public Response mias(@HeaderParam("X-Usuario") String usuario) {
        if (usuario == null || usuario.isBlank()) {
            return error(Response.Status.UNAUTHORIZED, "Falta la identidad del usuario");
        }
        List<Sugerencia> lista = Sugerencia.list("autor", Sort.descending("creadaEn"), usuario);
        return Response.ok(lista.stream().map(SugerenciaDTO::de).toList()).build();
    }

    @GET
    @Path("/mi-establecimiento")
    public Response deMiEstablecimiento(@HeaderParam("X-Establecimiento-Id") Long establecimientoId) {
        if (establecimientoId == null) {
            return error(Response.Status.FORBIDDEN, "Solo una cuenta de establecimiento tiene este reporte");
        }
        List<Sugerencia> lista = Sugerencia.list("establecimientoId", Sort.descending("creadaEn"), establecimientoId);
        return Response.ok(lista.stream().map(SugerenciaDTO::de).toList()).build();
    }

    private static Response error(Response.Status estado, String mensaje) {
        return Response.status(estado).entity(new MensajeError(mensaje)).build();
    }
}
