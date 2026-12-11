package mx.itson.profeco.sanciones.eventos;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.smallrye.reactive.messaging.annotations.Blocking;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import mx.itson.profeco.sanciones.dominio.ServicioSanciones;
import org.eclipse.microprofile.reactive.messaging.Incoming;

/** Consume la cola sanciones.reporte-validado. Escribe en la base, por eso corre como bloqueante. */
@ApplicationScoped
public class ConsumidorReportes {

    @Inject
    ObjectMapper mapper;

    @Inject
    ServicioSanciones servicio;

    @Incoming("reporte-validado")
    @Blocking
    public void alRecibir(Object payload) throws JsonProcessingException {
        ReporteValidado evento = mapper.readValue(Payloads.aTexto(payload), ReporteValidado.class);
        servicio.procesar(evento);
    }
}
