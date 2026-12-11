package mx.itson.profeco.sanciones.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "amonestaciones")
public class Amonestacion extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "establecimiento_id", nullable = false)
    public Long establecimientoId;

    @Column(nullable = false)
    public String motivo;

    @Column(name = "reportes_acumulados", nullable = false)
    public int reportesAcumulados;

    @Column(name = "registrada_en", nullable = false)
    public LocalDateTime registradaEn;
}
