package mx.itson.profeco.ofertas.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "ofertas")
public class Oferta extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "establecimiento_id", nullable = false)
    public Long establecimientoId;

    @Column(nullable = false)
    public String establecimiento;

    @Column(name = "producto_id", nullable = false)
    public Long productoId;

    @Column(nullable = false)
    public String producto;

    @Column(name = "precio_oferta", nullable = false, precision = 10, scale = 2)
    public BigDecimal precioOferta;

    @Column(name = "vigente_hasta", nullable = false)
    public LocalDate vigenteHasta;

    @Column(name = "creada_en", nullable = false)
    public LocalDateTime creadaEn;

    @Column(name = "publicada_por")
    public String publicadaPor;
}
