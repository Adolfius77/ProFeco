package mx.itson.profeco.catalogo.dominio;

import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.transaction.Transactional;
import org.jboss.logging.Logger;

import java.math.BigDecimal;
import java.time.LocalDateTime;


@ApplicationScoped
public class DatosDemo {

    private static final Logger LOG = Logger.getLogger(DatosDemo.class);

    @Transactional
    void cargar(@Observes StartupEvent evento) {
        if (Establecimiento.count() > 0) {
            return;
        }
        Establecimiento valle = establecimiento("Súper del Valle", "Blvd. Rodolfo Elías Calles 1200, Cd. Obregón");
        Establecimiento esquina = establecimiento("Abarrotes La Esquina", "Calle Sinaloa 245, Cd. Obregón");

        precios(producto("Arroz blanco", "1 kg", "Granero"), valle, "32.50", esquina, "28.90");
        precios(producto("Frijol negro", "1 kg", "Granero"), valle, "41.00", esquina, "44.50");
        precios(producto("Aceite vegetal", "1 L", "Dorado"), valle, "47.90", esquina, "45.00");
        precios(producto("Leche entera", "1 L", "Campestre"), valle, "27.50", esquina, "29.00");
        precios(producto("Huevo blanco", "12 piezas", "Granja Sol"), valle, "52.00", esquina, "49.50");
        precios(producto("Azúcar estándar", "1 kg", "Dulcera"), valle, "33.00", esquina, "35.90");
        LOG.info("Catalogo de demo cargado");
    }

    private Establecimiento establecimiento(String nombre, String direccion) {
        Establecimiento e = new Establecimiento();
        e.nombre = nombre;
        e.direccion = direccion;
        e.persist();
        return e;
    }

    private Producto producto(String nombre, String presentacion, String marca) {
        Producto p = new Producto();
        p.nombre = nombre;
        p.presentacion = presentacion;
        p.marca = marca;
        p.persist();
        return p;
    }

    private void precios(Producto producto, Establecimiento a, String montoA, Establecimiento b, String montoB) {
        precio(producto, a, montoA);
        precio(producto, b, montoB);
    }

    private void precio(Producto producto, Establecimiento establecimiento, String monto) {
        Precio p = new Precio();
        p.producto = producto;
        p.establecimiento = establecimiento;
        p.monto = new BigDecimal(monto);
        p.actualizadoEn = LocalDateTime.now();
        p.persist();
    }
}
