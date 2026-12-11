package mx.itson.profeco.catalogo.api;

import io.quarkus.panache.common.Sort;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import mx.itson.profeco.catalogo.dominio.Establecimiento;

import java.util.List;

@Path("/api/establecimientos")
@Produces(MediaType.APPLICATION_JSON)
public class EstablecimientoResource {

    @GET
    public List<EstablecimientoDTO> listar() {
        List<Establecimiento> lista = Establecimiento.listAll(Sort.by("nombre"));
        return lista.stream().map(EstablecimientoDTO::de).toList();
    }
}
