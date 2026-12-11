package mx.itson.profeco.catalogo.api;

import mx.itson.profeco.catalogo.dominio.Producto;

public record ProductoDTO(Long id, String nombre, String presentacion, String marca) {

    public static ProductoDTO de(Producto p) {
        return new ProductoDTO(p.id, p.nombre, p.presentacion, p.marca);
    }
}
