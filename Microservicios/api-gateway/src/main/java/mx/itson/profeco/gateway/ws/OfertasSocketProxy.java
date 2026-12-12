package mx.itson.profeco.gateway.ws;

import io.quarkus.websockets.next.CloseReason;
import io.quarkus.websockets.next.OnClose;
import io.quarkus.websockets.next.OnOpen;
import io.quarkus.websockets.next.WebSocket;
import io.quarkus.websockets.next.WebSocketConnection;
import io.smallrye.jwt.auth.principal.JWTParser;
import io.smallrye.jwt.auth.principal.ParseException;
import jakarta.inject.Inject;
import org.eclipse.microprofile.jwt.JsonWebToken;
import org.jboss.logging.Logger;

@WebSocket(path = "/ws/ofertas/{token}")
public class OfertasSocketProxy {

    private static final Logger LOG = Logger.getLogger(OfertasSocketProxy.class);

    private static final CloseReason TOKEN_INVALIDO = new CloseReason(4401, "token invalido o vencido");
    private static final CloseReason SIN_PERMISO = new CloseReason(4403, "solo consumidores");

    @Inject
    JWTParser parser;

    @Inject
    ConexionNotificaciones notificaciones;

    @OnOpen
    public void alAbrir(WebSocketConnection conexion) {
        String token = conexion.pathParam("token");
        try {
            JsonWebToken jwt = parser.parse(token);
            if (jwt.getGroups() == null || !jwt.getGroups().contains("CONSUMIDOR")) {
                LOG.infof("WSS rechazado para %s, no es CONSUMIDOR", jwt.getName());
                conexion.closeAndAwait(SIN_PERMISO);
                return;
            }
            notificaciones.autorizar(conexion.id());
            LOG.infof("WSS abierto para %s", jwt.getName());
        } catch (ParseException e) {
            LOG.info("WSS rechazado, token invalido o vencido");
            conexion.closeAndAwait(TOKEN_INVALIDO);
        }
    }

    @OnClose
    public void alCerrar(WebSocketConnection conexion) {
        notificaciones.olvidar(conexion.id());
    }
}
