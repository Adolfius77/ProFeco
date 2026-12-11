package mx.itson.profeco.ofertas.api;

import mx.itson.profeco.ofertas.dominio.Oferta;

import java.math.BigDecimal;

public record OfertaDTO(Long id, Long establecimientoId, String establecimiento, Long productoId, String producto,
                        BigDecimal precioOferta, String vigenteHasta, String creadaEn) {

    public static OfertaDTO de(Oferta o) {
        return new OfertaDTO(o.id, o.establecimientoId, o.establecimiento, o.productoId, o.producto,
                o.precioOferta, o.vigenteHasta.toString(), o.creadaEn.toString());
    }
}
