package mx.itson.profeco.catalogo.api;

import mx.itson.profeco.catalogo.dominio.Precio;

import java.math.BigDecimal;

public record PrecioDTO(Long establecimientoId, String establecimiento, BigDecimal precio, String actualizadoEn) {

    public static PrecioDTO de(Precio p) {
        return new PrecioDTO(p.establecimiento.id, p.establecimiento.nombre, p.monto,
                p.actualizadoEn == null ? null : p.actualizadoEn.toString());
    }
}
