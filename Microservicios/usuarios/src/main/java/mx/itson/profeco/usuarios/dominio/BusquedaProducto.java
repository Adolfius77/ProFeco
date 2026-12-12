package mx.itson.profeco.usuarios.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "busquedas_producto")
public class BusquedaProducto extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public String usuario;

    @Column(name = "producto_id", nullable = false)
    public Long productoId;

    @Column(nullable = false)
    public String producto;

    @Column(nullable = false)
    public Integer veces;

    @Column(name = "ultima_vez", nullable = false)
    public LocalDateTime ultimaVez;
}
