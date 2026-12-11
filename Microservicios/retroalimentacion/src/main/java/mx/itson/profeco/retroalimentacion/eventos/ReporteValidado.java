package mx.itson.profeco.retroalimentacion.eventos;

import java.math.BigDecimal;

/** Contrato del evento. Debe ser identico al record de Sanciones. */
public record ReporteValidado(
        String eventoId,
        Long reporteId,
        Long establecimientoId,
        Long productoId,
        BigDecimal precioPublicado,
        BigDecimal precioCobrado,
        String validadoPor,
        String validadoEn) {
}
