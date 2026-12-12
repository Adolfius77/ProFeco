package mx.itson.profeco.retroalimentacion.api;

import io.quarkus.panache.common.Sort;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.retroalimentacion.dominio.Reporte;

import java.util.List;

@Path("/api/reportes/mi-establecimiento")
@Produces(MediaType.APPLICATION_JSON)
public class ReportesEstablecimientoResource {

    @GET
    public Response deMiEstablecimiento(@HeaderParam("X-Establecimiento-Id") Long establecimientoId) {
        if (establecimientoId == null) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity(new MensajeError("Solo una cuenta de establecimiento tiene este reporte")).build();
        }
        List<Reporte> reportes = Reporte.list("establecimientoId", Sort.descending("creadoEn"), establecimientoId);
        return Response.ok(reportes.stream().map(ReporteDTO::de).toList()).build();
    }
}
