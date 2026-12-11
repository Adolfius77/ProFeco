package mx.itson.profeco.sanciones.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "conteos")
public class ConteoEstablecimiento extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "establecimiento_id", nullable = false, unique = true)
    public Long establecimientoId;

    @Column(name = "reportes_validados", nullable = false)
    public int reportesValidados;

    public static ConteoEstablecimiento dePorEstablecimiento(Long establecimientoId) {
        return find("establecimientoId", establecimientoId).firstResult();
    }
}
