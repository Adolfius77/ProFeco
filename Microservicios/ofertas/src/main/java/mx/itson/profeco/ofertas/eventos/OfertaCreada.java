package mx.itson.profeco.ofertas.eventos;

import java.math.BigDecimal;

/**
 * Contrato del evento. Debe ser identico al record de Notificaciones.
 * Las fechas van como texto ISO-8601 para no pelear con la serializacion.
 */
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
