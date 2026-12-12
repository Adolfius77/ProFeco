package mx.itson.profeco.catalogo.api;

import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.catalogo.dominio.Establecimiento;
import mx.itson.profeco.catalogo.dominio.Precio;
import mx.itson.profeco.catalogo.dominio.Producto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Path("/api/productos/{id}/precio")
@Produces(MediaType.APPLICATION_JSON)
public class PrecioResource {

    private static final BigDecimal MAXIMO = new BigDecimal("100000");

    @PUT
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response publicar(@PathParam("id") Long productoId, NuevoPrecio cuerpo,
                             @HeaderParam("X-Establecimiento-Id") Long establecimientoId) {
        if (establecimientoId == null) {
            return error(Response.Status.FORBIDDEN, "Solo una cuenta de establecimiento puede publicar precios");
        }
        if (cuerpo == null || cuerpo.precio() == null || cuerpo.precio().compareTo(BigDecimal.ZERO) <= 0
                || cuerpo.precio().compareTo(MAXIMO) > 0 || cuerpo.precio().scale() > 2) {
            return error(Response.Status.BAD_REQUEST, "El precio debe ser mayor a cero, con máximo dos decimales");
        }
        Producto producto = Producto.findById(productoId);
        if (producto == null) {
            return error(Response.Status.NOT_FOUND, "Producto no encontrado");
        }
        Establecimiento establecimiento = Establecimiento.findById(establecimientoId);
        if (establecimiento == null) {
            return error(Response.Status.NOT_FOUND, "Establecimiento no encontrado");
        }
        Precio precio = Precio.find("producto.id = ?1 and establecimiento.id = ?2", productoId, establecimientoId)
                .firstResult();
        if (precio == null) {
            precio = new Precio();
            precio.producto = producto;
            precio.establecimiento = establecimiento;
            precio.monto = cuerpo.precio();
            precio.actualizadoEn = LocalDateTime.now();
            precio.persist();
        } else {
            precio.monto = cuerpo.precio();
            precio.actualizadoEn = LocalDateTime.now();
        }
        return Response.ok(PrecioDTO.de(precio)).build();
    }

    private static Response error(Response.Status estado, String mensaje) {
        return Response.status(estado).entity(new MensajeError(mensaje)).build();
    }
}
