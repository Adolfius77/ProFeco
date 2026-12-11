package mx.itson.profeco.usuarios.dominio;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "usuarios")
public class Usuario extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false, unique = true)
    public String correo;

    @Column(name = "hash_contrasena", nullable = false)
    public String hashContrasena;

    @Column(nullable = false)
    public String nombre;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    public Rol rol;

    @Column(name = "establecimiento_id")
    public Long establecimientoId;

    public static Usuario buscarPorCorreo(String correo) {
        return find("correo", correo).firstResult();
    }
}
