package mx.itson.profeco.retroalimentacion.api;

import java.math.BigDecimal;

public record NuevoReporte(Long establecimientoId, String establecimiento, Long productoId, String producto,
                           BigDecimal precioPublicado, BigDecimal precioCobrado, String comentario) {
}
