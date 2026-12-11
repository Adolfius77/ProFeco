package mx.itson.profeco.notificaciones.eventos;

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
