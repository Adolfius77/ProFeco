package mx.itson.profeco.sanciones.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/** Guarda cada reporteId ya contado para no sumarlo dos veces si RabbitMQ entrega el mensaje repetido. */
@Entity
@Table(name = "reportes_procesados")
public class ReporteProcesado extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "reporte_id", nullable = false, unique = true)
    public Long reporteId;

    @Column(name = "procesado_en", nullable = false)
    public LocalDateTime procesadoEn;
}
