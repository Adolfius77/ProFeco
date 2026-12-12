package mx.itson.profeco.retroalimentacion.eventos;

import java.math.BigDecimal;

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
