package mx.itson.profeco.gateway.ws;

import io.quarkus.runtime.StartupEvent;
import io.quarkus.websockets.next.OpenConnections;
import io.quarkus.websockets.next.WebSocketConnection;
import jakarta.annotation.PreDestroy;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.WebSocket;
import java.util.Set;
import java.util.concurrent.CompletionStage;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@ApplicationScoped
public class ConexionNotificaciones {

    private static final Logger LOG = Logger.getLogger(ConexionNotificaciones.class);

    @ConfigProperty(name = "profeco.destino.notificaciones-ws")
    String base;

    @Inject
    OpenConnections conexiones;

    private final Set<String> autorizadas = ConcurrentHashMap.newKeySet();
    private final ScheduledExecutorService reintentos = Executors.newSingleThreadScheduledExecutor();
    private final HttpClient http = HttpClient.newHttpClient();
    private volatile WebSocket actual;
    private volatile boolean conectando;

    void alIniciar(@Observes StartupEvent evento) {
        asegurarConexion();
    }

    public void autorizar(String idConexion) {
        autorizadas.add(idConexion);
        asegurarConexion();
    }

    public void olvidar(String idConexion) {
        autorizadas.remove(idConexion);
    }

    public synchronized void asegurarConexion() {
        if (actual != null || conectando) {
            return;
        }
        conectando = true;
        URI uri = URI.create(base + "/ws/ofertas");
        http.newWebSocketBuilder()
                .buildAsync(uri, new Oyente())
                .whenComplete((ws, error) -> {
                    conectando = false;
                    if (error != null) {
                        LOG.warnf("Notificaciones aun no responde en %s, reintento en 3 s", uri);
                        programarReintento();
                    } else {
                        actual = ws;
                        LOG.infof("Conectado a Notificaciones en %s", uri);
                    }
                });
    }

    private void programarReintento() {
        reintentos.schedule(this::asegurarConexion, 3, TimeUnit.SECONDS);
    }

    private void conexionPerdida() {
        actual = null;
        LOG.warn("Se perdio la conexion con Notificaciones, reintentando");
        programarReintento();
    }

    private void reenviar(String texto) {
        int enviados = 0;
        for (WebSocketConnection conexion : conexiones) {
            if (autorizadas.contains(conexion.id())) {
                enviados++;
                conexion.sendText(texto).subscribe().with(
                        ok -> { },
                        error -> LOG.debugf("No se pudo enviar a %s", conexion.id()));
            }
        }
        LOG.infof("Oferta reenviada a %d navegadores", enviados);
    }

    @PreDestroy
    void cerrar() {
        reintentos.shutdownNow();
    }

    private class Oyente implements WebSocket.Listener {

        private final StringBuilder parcial = new StringBuilder();

        @Override
        public CompletionStage<?> onText(WebSocket ws, CharSequence datos, boolean ultimo) {
            parcial.append(datos);
            if (ultimo) {
                reenviar(parcial.toString());
                parcial.setLength(0);
            }
            ws.request(1);
            return null;
        }

        @Override
        public CompletionStage<?> onClose(WebSocket ws, int codigo, String motivo) {
            conexionPerdida();
            return null;
        }

        @Override
        public void onError(WebSocket ws, Throwable error) {
            conexionPerdida();
        }
    }
}
