package mx.itson.profeco.usuarios.dominio;

import io.quarkus.elytron.security.common.BcryptUtil;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;


@ApplicationScoped
public class DatosDemo {

    private static final Logger LOG = Logger.getLogger(DatosDemo.class);

    @ConfigProperty(name = "profeco.demo.contrasena")
    String contrasena;

    @Transactional
    void cargar(@Observes StartupEvent evento) {
        if (Usuario.count() > 0) {
            return;
        }
        crear("consumidor@demo.mx", "Ana Consumidora", Rol.CONSUMIDOR, null);
        crear("tienda@demo.mx", "Súper del Valle", Rol.ESTABLECIMIENTO, 1L);
        crear("tienda2@demo.mx", "Abarrotes La Esquina", Rol.ESTABLECIMIENTO, 2L);
        crear("profeco@demo.mx", "Inspector ProFeCo", Rol.PROFECO, null);
        LOG.info("Cuentas de demo creadas");
    }

    private void crear(String correo, String nombre, Rol rol, Long establecimientoId) {
        Usuario usuario = new Usuario();
        usuario.correo = correo;
        usuario.nombre = nombre;
        usuario.rol = rol;
        usuario.establecimientoId = establecimientoId;
        usuario.hashContrasena = BcryptUtil.bcryptHash(contrasena);
        usuario.persist();
    }
}
