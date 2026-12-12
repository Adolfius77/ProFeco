package mx.itson.profeco.usuarios.api;

import io.quarkus.panache.common.Sort;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.usuarios.api.PeticionesPreferencias.CambioArticulo;
import mx.itson.profeco.usuarios.api.PeticionesPreferencias.NuevaBusqueda;
import mx.itson.profeco.usuarios.api.PeticionesPreferencias.NuevoArticulo;
import mx.itson.profeco.usuarios.api.PeticionesPreferencias.NuevoFavorito;
import mx.itson.profeco.usuarios.dominio.ArticuloLista;
import mx.itson.profeco.usuarios.dominio.BusquedaProducto;
import mx.itson.profeco.usuarios.dominio.EstablecimientoFavorito;

import java.time.LocalDateTime;
import java.util.List;

@Path("/api/preferencias")
@Produces(MediaType.APPLICATION_JSON)
public class PreferenciasResource {

    private static final int MAS_BUSCADOS = 5;

    @GET
    public Response obtener(@HeaderParam("X-Usuario") String usuario) {
        if (vacio(usuario)) {
            return sinUsuario();
        }
        return Response.ok(preferenciasDe(usuario)).build();
    }

    @PUT
    @Path("/favoritos/{establecimientoId}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response agregarFavorito(@PathParam("establecimientoId") Long establecimientoId, NuevoFavorito cuerpo,
                                    @HeaderParam("X-Usuario") String usuario) {
        if (vacio(usuario)) {
            return sinUsuario();
        }
        if (cuerpo == null || vacio(cuerpo.establecimiento())) {
            return error(Response.Status.BAD_REQUEST, "Falta el nombre del establecimiento");
        }
        EstablecimientoFavorito existente = EstablecimientoFavorito
                .find("usuario = ?1 and establecimientoId = ?2", usuario, establecimientoId).firstResult();
        if (existente == null) {
            EstablecimientoFavorito favorito = new EstablecimientoFavorito();
            favorito.usuario = usuario;
            favorito.establecimientoId = establecimientoId;
            favorito.establecimiento = cuerpo.establecimiento().trim();
            favorito.persist();
        }
        return Response.ok(preferenciasDe(usuario)).build();
    }

    @DELETE
    @Path("/favoritos/{establecimientoId}")
    @Transactional
    public Response quitarFavorito(@PathParam("establecimientoId") Long establecimientoId,
                                   @HeaderParam("X-Usuario") String usuario) {
        if (vacio(usuario)) {
            return sinUsuario();
        }
        EstablecimientoFavorito.delete("usuario = ?1 and establecimientoId = ?2", usuario, establecimientoId);
        return Response.ok(preferenciasDe(usuario)).build();
    }

    @POST
    @Path("/lista")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response agregarALista(NuevoArticulo cuerpo, @HeaderParam("X-Usuario") String usuario) {
        if (vacio(usuario)) {
            return sinUsuario();
        }
        if (cuerpo == null || cuerpo.productoId() == null || vacio(cuerpo.producto())) {
            return error(Response.Status.BAD_REQUEST, "Falta el producto");
        }
        int cantidad = cuerpo.cantidad() == null ? 1 : cuerpo.cantidad();
        if (cantidad < 1 || cantidad > 99) {
            return error(Response.Status.BAD_REQUEST, "La cantidad debe ser de 1 a 99");
        }
        ArticuloLista articulo = ArticuloLista
                .find("usuario = ?1 and productoId = ?2", usuario, cuerpo.productoId()).firstResult();
        if (articulo == null) {
            articulo = new ArticuloLista();
            articulo.usuario = usuario;
            articulo.productoId = cuerpo.productoId();
            articulo.producto = cuerpo.producto().trim();
            articulo.cantidad = cantidad;
            articulo.comprado = false;
            articulo.persist();
        } else {
            articulo.cantidad = Math.min(99, articulo.cantidad + cantidad);
            articulo.comprado = false;
        }
        return Response.status(Response.Status.CREATED).entity(preferenciasDe(usuario)).build();
    }

    @PUT
    @Path("/lista/{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response cambiarArticulo(@PathParam("id") Long id, CambioArticulo cuerpo,
                                    @HeaderParam("X-Usuario") String usuario) {
        if (vacio(usuario)) {
            return sinUsuario();
        }
        ArticuloLista articulo = ArticuloLista.find("id = ?1 and usuario = ?2", id, usuario).firstResult();
        if (articulo == null) {
            return error(Response.Status.NOT_FOUND, "Ese producto no está en tu lista");
        }
        if (cuerpo != null && cuerpo.cantidad() != null) {
            if (cuerpo.cantidad() < 1 || cuerpo.cantidad() > 99) {
                return error(Response.Status.BAD_REQUEST, "La cantidad debe ser de 1 a 99");
            }
            articulo.cantidad = cuerpo.cantidad();
        }
        if (cuerpo != null && cuerpo.comprado() != null) {
            articulo.comprado = cuerpo.comprado();
        }
        return Response.ok(preferenciasDe(usuario)).build();
    }

    @DELETE
    @Path("/lista/{id}")
    @Transactional
    public Response quitarDeLista(@PathParam("id") Long id, @HeaderParam("X-Usuario") String usuario) {
        if (vacio(usuario)) {
            return sinUsuario();
        }
        ArticuloLista.delete("id = ?1 and usuario = ?2", id, usuario);
        return Response.ok(preferenciasDe(usuario)).build();
    }

    @POST
    @Path("/busquedas")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response registrarBusqueda(NuevaBusqueda cuerpo, @HeaderParam("X-Usuario") String usuario) {
        if (vacio(usuario)) {
            return sinUsuario();
        }
        if (cuerpo == null || cuerpo.productoId() == null || vacio(cuerpo.producto())) {
            return error(Response.Status.BAD_REQUEST, "Falta el producto");
        }
        BusquedaProducto busqueda = BusquedaProducto
                .find("usuario = ?1 and productoId = ?2", usuario, cuerpo.productoId()).firstResult();
        if (busqueda == null) {
            busqueda = new BusquedaProducto();
            busqueda.usuario = usuario;
            busqueda.productoId = cuerpo.productoId();
            busqueda.producto = cuerpo.producto().trim();
            busqueda.veces = 1;
            busqueda.ultimaVez = LocalDateTime.now();
            busqueda.persist();
        } else {
            busqueda.veces = busqueda.veces + 1;
            busqueda.ultimaVez = LocalDateTime.now();
        }
        return Response.noContent().build();
    }

    private static PreferenciasDTO preferenciasDe(String usuario) {
        List<EstablecimientoFavorito> favoritos =
                EstablecimientoFavorito.list("usuario", Sort.by("establecimiento"), usuario);
        List<ArticuloLista> lista = ArticuloLista.list("usuario", Sort.by("id"), usuario);
        List<BusquedaProducto> buscados = BusquedaProducto.list("usuario", Sort.descending("veces"), usuario);
        return new PreferenciasDTO(
                favoritos.stream().map(PreferenciasDTO.Favorito::de).toList(),
                lista.stream().map(PreferenciasDTO.Articulo::de).toList(),
                buscados.stream().limit(MAS_BUSCADOS).map(PreferenciasDTO.Buscado::de).toList());
    }

    private static boolean vacio(String texto) {
        return texto == null || texto.isBlank();
    }

    private static Response sinUsuario() {
        return error(Response.Status.UNAUTHORIZED, "Falta la identidad del usuario");
    }

    private static Response error(Response.Status estado, String mensaje) {
        return Response.status(estado).entity(new MensajeError(mensaje)).build();
    }
}
