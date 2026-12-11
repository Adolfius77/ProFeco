package mx.itson.profeco.sanciones.api;

import io.quarkus.panache.common.Sort;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import mx.itson.profeco.sanciones.dominio.Amonestacion;
import mx.itson.profeco.sanciones.dominio.ConteoEstablecimiento;
import mx.itson.profeco.sanciones.dominio.ServicioSanciones;

import java.util.List;

/**
 * Rol PROFECO (lo exige el gateway).
 * GET /api/sanciones/establecimientos          resumen de todos los establecimientos con reportes
 * GET /api/sanciones/establecimientos/{id}     resumen de uno
 */
@Path("/api/sanciones")
@Produces(MediaType.APPLICATION_JSON)
public class SancionResource {

    @Inject
    ServicioSanciones servicio;

    @GET
    @Path("/establecimientos")
    public List<ResumenEstablecimiento> todos() {
        List<ConteoEstablecimiento> conteos = ConteoEstablecimiento.listAll(Sort.descending("reportesValidados"));
        return conteos.stream().map(c -> resumen(c.establecimientoId, c.reportesValidados)).toList();
    }

    @GET
    @Path("/establecimientos/{id}")
    public ResumenEstablecimiento uno(@PathParam("id") Long id) {
        ConteoEstablecimiento conteo = ConteoEstablecimiento.dePorEstablecimiento(id);
        return resumen(id, conteo == null ? 0 : conteo.reportesValidados);
    }

    private ResumenEstablecimiento resumen(Long establecimientoId, int reportes) {
        List<Amonestacion> amonestaciones = Amonestacion.list("establecimientoId", Sort.descending("registradaEn"), establecimientoId);
        return new ResumenEstablecimiento(establecimientoId, reportes, servicio.umbral(),
                amonestaciones.stream().map(AmonestacionDTO::de).toList());
    }
}
