package mx.itson.profeco.retroalimentacion.api;

import mx.itson.profeco.retroalimentacion.dominio.Reporte;

import java.math.BigDecimal;

public record ReporteDTO(Long id, Long establecimientoId, String establecimiento, Long productoId, String producto,
                         BigDecimal precioPublicado, BigDecimal precioCobrado, String comentario,
                         String reportadoPor, String estado, String creadoEn, String validadoPor, String validadoEn) {

    public static ReporteDTO de(Reporte r) {
        return new ReporteDTO(r.id, r.establecimientoId, r.establecimiento, r.productoId, r.producto,
                r.precioPublicado, r.precioCobrado, r.comentario, r.reportadoPor, r.estado.name(),
                r.creadoEn.toString(), r.validadoPor, r.validadoEn == null ? null : r.validadoEn.toString());
    }
}
