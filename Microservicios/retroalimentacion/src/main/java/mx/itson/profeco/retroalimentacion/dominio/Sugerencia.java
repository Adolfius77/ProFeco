package mx.itson.profeco.retroalimentacion.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "wishlist")
public class Sugerencia extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "establecimiento_id", nullable = false)
    public Long establecimientoId;

    @Column(nullable = false)
    public String establecimiento;

    @Column(nullable = false, length = 300)
    public String descripcion;

    @Column(nullable = false)
    public String autor;

    @Column(name = "creada_en", nullable = false)
    public LocalDateTime creadaEn;
}
