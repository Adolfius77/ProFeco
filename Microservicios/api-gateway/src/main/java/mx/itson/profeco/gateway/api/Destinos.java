package mx.itson.profeco.gateway.api;

import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class Destinos {

    @ConfigProperty(name = "profeco.destino.usuarios")
    String usuarios;

    @ConfigProperty(name = "profeco.destino.catalogo")
    String catalogo;

    @ConfigProperty(name = "profeco.destino.ofertas")
    String ofertas;

    @ConfigProperty(name = "profeco.destino.retroalimentacion")
    String retroalimentacion;

    @ConfigProperty(name = "profeco.destino.sanciones")
    String sanciones;

    public String para(String ruta) {
        String limpia = ruta.startsWith("/") ? ruta.substring(1) : ruta;
        int corte = limpia.indexOf('/');
        String prefijo = corte < 0 ? limpia : limpia.substring(0, corte);
        return switch (prefijo) {
            case "auth", "preferencias" -> usuarios;
            case "productos", "establecimientos" -> catalogo;
            case "ofertas" -> ofertas;
            case "reportes", "calificaciones", "wishlist" -> retroalimentacion;
            case "sanciones" -> sanciones;
            default -> null;
        };
    }
}
