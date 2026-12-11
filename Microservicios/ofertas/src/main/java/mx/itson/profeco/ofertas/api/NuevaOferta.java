package mx.itson.profeco.ofertas.api;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Lo que manda la web del establecimiento. La tienda sale del JWT, no del cuerpo. */
public record NuevaOferta(Long productoId, String producto, BigDecimal precioOferta, LocalDate vigenteHasta) {
}
