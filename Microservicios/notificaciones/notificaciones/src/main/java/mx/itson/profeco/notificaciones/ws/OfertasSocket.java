package mx.itson.profeco.notificaciones.ws;

import io.quarkus.websockets.next.OnClose;
import io.quarkus.websockets.next.OnOpen;
import io.quarkus.websockets.next.WebSocket;
import io.quarkus.websockets.next.WebSocketConnection;
import org.jboss.logging.Logger;

@WebSocket(path = "/ws/ofertas")
public class OfertasSocket {

    private static final Logger LOG = Logger.getLogger(OfertasSocket.class);

    @OnOpen
    public void alAbrir(WebSocketConnection conexion) {
        LOG.infof("Conexion interna abierta %s", conexion.id());
    }

    @OnClose
    public void alCerrar(WebSocketConnection conexion) {
        LOG.infof("Conexion interna cerrada %s", conexion.id());
    }
}
