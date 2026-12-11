package mx.itson.profeco.sanciones.eventos;

import io.vertx.core.json.JsonObject;

import java.nio.charset.StandardCharsets;

/** Convierte lo que entrega RabbitMQ (texto, bytes o JSON) a un String con el JSON del evento. */
public final class Payloads {

    private Payloads() {
    }

    public static String aTexto(Object payload) {
        if (payload == null) {
            return "";
        }
        if (payload instanceof String texto) {
            return texto;
        }
        if (payload instanceof byte[] bytes) {
            return new String(bytes, StandardCharsets.UTF_8);
        }
        if (payload instanceof JsonObject json) {
            return json.encode();
        }
        return payload.toString();
    }
}
