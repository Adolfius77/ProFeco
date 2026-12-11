package mx.itson.profeco.catalogo.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;


@Entity
@Table(name = "precios")
public class Precio extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "producto_id")
    public Producto producto;

    @ManyToOne(optional = false)
    @JoinColumn(name = "establecimiento_id")
    public Establecimiento establecimiento;

    @Column(nullable = false, precision = 10, scale = 2)
    public BigDecimal monto;

    @Column(name = "actualizado_en")
    public LocalDateTime actualizadoEn;
}
