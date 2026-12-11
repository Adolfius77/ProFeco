package mx.itson.profeco.ofertas.eventos;

import java.math.BigDecimal;


public record OfertaCreada(
        String eventoId,
        Long ofertaId,
        Long establecimientoId,
        String establecimiento,
        Long productoId,
        String producto,
        BigDecimal precioOferta,
        String vigenteHasta,
        String creadaEn) {
}
