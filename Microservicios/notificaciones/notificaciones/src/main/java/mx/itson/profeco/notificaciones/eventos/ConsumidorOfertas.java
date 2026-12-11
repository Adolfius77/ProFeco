package mx.itson.profeco.notificaciones.eventos;

import io.quarkus.websockets.next.OpenConnections;
import io.quarkus.websockets.next.WebSocketConnection;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.reactive.messaging.Incoming;
import org.jboss.logging.Logger;


@ApplicationScoped
public class ConsumidorOfertas {

    private static final Logger LOG = Logger.getLogger(ConsumidorOfertas.class);

    @Inject
    OpenConnections conexiones;

    @Incoming("oferta-creada")
    public void alRecibir(Object payload) {
        String json = Payloads.aTexto(payload);
        int enviados = 0;
        for (WebSocketConnection conexion : conexiones) {
            enviados++;
            conexion.sendText(json).subscribe().with(
                    ok -> { },
                    error -> LOG.warnf("No se pudo enviar a %s", conexion.id()));
        }
        LOG.infof("OfertaCreada recibida y enviada a %d conexiones", enviados);
    }
}
