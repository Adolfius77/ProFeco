package mx.itson.profeco.usuarios.api;

import mx.itson.profeco.usuarios.dominio.ArticuloLista;
import mx.itson.profeco.usuarios.dominio.BusquedaProducto;
import mx.itson.profeco.usuarios.dominio.EstablecimientoFavorito;

import java.util.List;

public record PreferenciasDTO(List<Favorito> favoritos, List<Articulo> lista, List<Buscado> masBuscados) {

    public record Favorito(Long establecimientoId, String establecimiento) {
        static Favorito de(EstablecimientoFavorito f) {
            return new Favorito(f.establecimientoId, f.establecimiento);
        }
    }

    public record Articulo(Long id, Long productoId, String producto, Integer cantidad, Boolean comprado) {
        static Articulo de(ArticuloLista a) {
            return new Articulo(a.id, a.productoId, a.producto, a.cantidad, a.comprado);
        }
    }

    public record Buscado(Long productoId, String producto, Integer veces) {
        static Buscado de(BusquedaProducto b) {
            return new Buscado(b.productoId, b.producto, b.veces);
        }
    }
}
