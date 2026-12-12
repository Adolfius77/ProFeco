package mx.itson.profeco.usuarios.api;

public final class PeticionesPreferencias {

    private PeticionesPreferencias() {
    }

    public record NuevoFavorito(String establecimiento) {
    }

    public record NuevoArticulo(Long productoId, String producto, Integer cantidad) {
    }

    public record CambioArticulo(Integer cantidad, Boolean comprado) {
    }

    public record NuevaBusqueda(Long productoId, String producto) {
    }
}
