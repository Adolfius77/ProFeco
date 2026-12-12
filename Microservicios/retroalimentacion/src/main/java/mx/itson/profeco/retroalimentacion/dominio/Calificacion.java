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
@Table(name = "calificaciones")
public class Calificacion extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "establecimiento_id", nullable = false)
    public Long establecimientoId;

    @Column(nullable = false)
    public String establecimiento;

    @Column(nullable = false)
    public Integer estrellas;

    @Column(length = 500)
    public String comentario;

    @Column(nullable = false)
    public String autor;

    @Column(name = "creada_en", nullable = false)
    public LocalDateTime creadaEn;
}
