package mx.itson.profeco.retroalimentacion.api;

import io.quarkus.panache.common.Sort;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.retroalimentacion.dominio.EstadoReporte;
import mx.itson.profeco.retroalimentacion.dominio.Reporte;
import mx.itson.profeco.retroalimentacion.eventos.PublicadorReportes;
import mx.itson.profeco.retroalimentacion.eventos.ReporteValidado;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * Recorrido 3. Validar es sincrono (ProFeCo espera confirmacion), sancionar es asincrono
 * porque Sanciones recibe el evento ReporteValidado por RabbitMQ.
 *
 * POST /api/reportes                     rol CONSUMIDOR   crea el reporte en PENDIENTE
 * GET  /api/reportes?estado=PENDIENTE    rol PROFECO      bandeja de validacion
 * PUT  /api/reportes/{id}/validar        rol PROFECO      VALIDADO y publica ReporteValidado
 * PUT  /api/reportes/{id}/rechazar       rol PROFECO      RECHAZADO, no cuenta para sanciones
 *
 * El 403 del consumidor que intenta validar lo da el gateway antes de llegar aqui.
 */
@Path("/api/reportes")
@Produces(MediaType.APPLICATION_JSON)
public class ReporteResource {

    @Inject
    PublicadorReportes publicador;

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response crear(NuevoReporte nuevo, @HeaderParam("X-Usuario") String usuario) {
        String error = validar(nuevo);
        if (error != null) {
            return Response.status(Response.Status.BAD_REQUEST).entity(new MensajeError(error)).build();
        }
        Reporte reporte = new Reporte();
        reporte.establecimientoId = nuevo.establecimientoId();
        reporte.establecimiento = nuevo.establecimiento().trim();
        reporte.productoId = nuevo.productoId();
        reporte.producto = nuevo.producto().trim();
        reporte.precioPublicado = nuevo.precioPublicado();
        reporte.precioCobrado = nuevo.precioCobrado();
        reporte.comentario = nuevo.comentario();
        reporte.reportadoPor = usuario == null ? "desconocido" : usuario;
        reporte.estado = EstadoReporte.PENDIENTE;
        reporte.creadoEn = LocalDateTime.now();
        reporte.persist();
        return Response.status(Response.Status.CREATED).entity(ReporteDTO.de(reporte)).build();
    }

    @GET
    public Response listar(@QueryParam("estado") String estado) {
        List<Reporte> reportes;
        if (estado == null || estado.isBlank()) {
            reportes = Reporte.listAll(Sort.descending("creadoEn"));
        } else {
            EstadoReporte filtro;
            try {
                filtro = EstadoReporte.valueOf(estado.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException e) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(new MensajeError("Estado desconocido " + estado)).build();
            }
            reportes = Reporte.list("estado", Sort.descending("creadoEn"), filtro);
        }
        return Response.ok(reportes.stream().map(ReporteDTO::de).toList()).build();
    }

    @PUT
    @Path("/{id}/validar")
    @Transactional
    public Response validarReporte(@PathParam("id") Long id, @HeaderParam("X-Usuario") String usuario) {
        Reporte reporte = Reporte.findById(id);
        if (reporte == null) {
            return Response.status(Response.Status.NOT_FOUND).entity(new MensajeError("Reporte no encontrado")).build();
        }
        if (reporte.estado != EstadoReporte.PENDIENTE) {
            return Response.status(Response.Status.CONFLICT)
                    .entity(new MensajeError("El reporte ya estaba " + reporte.estado.name())).build();
        }
        reporte.estado = EstadoReporte.VALIDADO;
        reporte.validadoPor = usuario;
        reporte.validadoEn = LocalDateTime.now();

        publicador.publicar(new ReporteValidado(
                UUID.randomUUID().toString(),
                reporte.id,
                reporte.establecimientoId,
                reporte.productoId,
                reporte.precioPublicado,
                reporte.precioCobrado,
                reporte.validadoPor,
                reporte.validadoEn.toString()));

        return Response.ok(ReporteDTO.de(reporte)).build();
    }

    @PUT
    @Path("/{id}/rechazar")
    @Transactional
    public Response rechazarReporte(@PathParam("id") Long id, @HeaderParam("X-Usuario") String usuario) {
        Reporte reporte = Reporte.findById(id);
        if (reporte == null) {
            return Response.status(Response.Status.NOT_FOUND).entity(new MensajeError("Reporte no encontrado")).build();
        }
        if (reporte.estado != EstadoReporte.PENDIENTE) {
            return Response.status(Response.Status.CONFLICT)
                    .entity(new MensajeError("El reporte ya estaba " + reporte.estado.name())).build();
        }
        reporte.estado = EstadoReporte.RECHAZADO;
        reporte.validadoPor = usuario;
        reporte.validadoEn = LocalDateTime.now();
        return Response.ok(ReporteDTO.de(reporte)).build();
    }

    private static String validar(NuevoReporte n) {
        if (n == null || n.establecimientoId() == null || n.establecimiento() == null || n.establecimiento().isBlank()) {
            return "Falta el establecimiento";
        }
        if (n.productoId() == null || n.producto() == null || n.producto().isBlank()) {
            return "Falta el producto";
        }
        if (n.precioPublicado() == null || n.precioCobrado() == null
                || n.precioPublicado().compareTo(BigDecimal.ZERO) <= 0 || n.precioCobrado().compareTo(BigDecimal.ZERO) <= 0) {
            return "Los precios deben ser mayores a cero";
        }
        if (n.precioPublicado().compareTo(n.precioCobrado()) == 0) {
            return "El precio cobrado es igual al publicado, no hay inconsistencia";
        }
        return null;
    }
}
