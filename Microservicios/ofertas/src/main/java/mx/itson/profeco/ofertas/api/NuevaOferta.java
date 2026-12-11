package mx.itson.profeco.ofertas.api;

import java.math.BigDecimal;
import java.time.LocalDate;

public record NuevaOferta(Long productoId, String producto, BigDecimal precioOferta, LocalDate vigenteHasta) {
}
