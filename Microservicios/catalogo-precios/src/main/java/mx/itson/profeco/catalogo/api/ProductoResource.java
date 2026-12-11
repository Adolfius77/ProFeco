package mx.itson.profeco.catalogo.api;

import io.quarkus.panache.common.Sort;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.catalogo.dominio.Precio;
import mx.itson.profeco.catalogo.dominio.Producto;

import java.util.List;
import java.util.Locale;


@Path("/api/productos")
@Produces(MediaType.APPLICATION_JSON)
public class ProductoResource {

    @GET
    public List<ProductoDTO> buscar(@QueryParam("q") String q) {
        List<Producto> productos;
        if (q == null || q.isBlank()) {
            productos = Producto.listAll(Sort.by("nombre"));
        } else {
            String patron = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
            productos = Producto.list("lower(nombre) like ?1 or lower(marca) like ?1", Sort.by("nombre"), patron);
        }
        return productos.stream().map(ProductoDTO::de).toList();
    }

    @GET
    @Path("/{id}/precios")
    public Response precios(@PathParam("id") Long id) {
        Producto producto = Producto.findById(id);
        if (producto == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new MensajeError("Producto no encontrado")).build();
        }
        List<Precio> precios = Precio.list("producto.id = ?1", Sort.by("monto"), id);
        return Response.ok(precios.stream().map(PrecioDTO::de).toList()).build();
    }
}
