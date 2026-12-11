package mx.itson.profeco.retroalimentacion.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "reportes")
public class Reporte extends PanacheEntityBase {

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

    @Column(name = "precio_publicado", nullable = false, precision = 10, scale = 2)
    public BigDecimal precioPublicado;

    @Column(name = "precio_cobrado", nullable = false, precision = 10, scale = 2)
    public BigDecimal precioCobrado;

    @Column(length = 500)
    public String comentario;

    @Column(name = "reportado_por", nullable = false)
    public String reportadoPor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    public EstadoReporte estado;

    @Column(name = "creado_en", nullable = false)
    public LocalDateTime creadoEn;

    @Column(name = "validado_por")
    public String validadoPor;

    @Column(name = "validado_en")
    public LocalDateTime validadoEn;
}
