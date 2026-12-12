package mx.itson.profeco.retroalimentacion.api;

import io.quarkus.panache.common.Sort;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.retroalimentacion.api.PeticionesOpiniones.NuevaCalificacion;
import mx.itson.profeco.retroalimentacion.dominio.Calificacion;

import java.time.LocalDateTime;
import java.util.List;

@Path("/api/calificaciones")
@Produces(MediaType.APPLICATION_JSON)
public class CalificacionResource {

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response calificar(NuevaCalificacion nueva, @HeaderParam("X-Usuario") String usuario) {
        if (nueva == null || nueva.establecimientoId() == null || nueva.establecimiento() == null
                || nueva.establecimiento().isBlank()) {
            return error(Response.Status.BAD_REQUEST, "Falta el establecimiento");
        }
        if (nueva.estrellas() == null || nueva.estrellas() < 1 || nueva.estrellas() > 5) {
            return error(Response.Status.BAD_REQUEST, "La calificación debe ser de 1 a 5 estrellas");
        }
        if (nueva.comentario() != null && nueva.comentario().length() > 500) {
            return error(Response.Status.BAD_REQUEST, "El comentario admite máximo 500 caracteres");
        }
        Calificacion calificacion = new Calificacion();
        calificacion.establecimientoId = nueva.establecimientoId();
        calificacion.establecimiento = nueva.establecimiento().trim();
        calificacion.estrellas = nueva.estrellas();
        calificacion.comentario = nueva.comentario() == null || nueva.comentario().isBlank() ? null : nueva.comentario().trim();
        calificacion.autor = usuario == null ? "desconocido" : usuario;
        calificacion.creadaEn = LocalDateTime.now();
        calificacion.persist();
        return Response.status(Response.Status.CREATED).entity(CalificacionDTO.de(calificacion)).build();
    }

    @GET
    public Response deEstablecimiento(@QueryParam("establecimientoId") Long establecimientoId) {
        if (establecimientoId == null) {
            return error(Response.Status.BAD_REQUEST, "Falta establecimientoId");
        }
        return Response.ok(resumen(establecimientoId)).build();
    }

    @GET
    @Path("/mi-establecimiento")
    public Response deMiEstablecimiento(@HeaderParam("X-Establecimiento-Id") Long establecimientoId) {
        if (establecimientoId == null) {
            return error(Response.Status.FORBIDDEN, "Solo una cuenta de establecimiento tiene este reporte");
        }
        return Response.ok(resumen(establecimientoId)).build();
    }

    private static ResumenCalificaciones resumen(Long establecimientoId) {
        List<Calificacion> lista = Calificacion.list("establecimientoId", Sort.descending("creadaEn"), establecimientoId);
        return ResumenCalificaciones.de(establecimientoId, lista.stream().map(CalificacionDTO::de).toList());
    }

    private static Response error(Response.Status estado, String mensaje) {
        return Response.status(estado).entity(new MensajeError(mensaje)).build();
    }
}
