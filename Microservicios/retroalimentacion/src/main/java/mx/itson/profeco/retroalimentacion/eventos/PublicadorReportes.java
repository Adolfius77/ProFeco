package mx.itson.profeco.retroalimentacion.eventos;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.reactive.messaging.Channel;
import org.eclipse.microprofile.reactive.messaging.Emitter;
import org.jboss.logging.Logger;

/** Publica ReporteValidado como JSON en el exchange profeco.reportes con routing key reporte.validado. */
@ApplicationScoped
public class PublicadorReportes {

    private static final Logger LOG = Logger.getLogger(PublicadorReportes.class);

    @Inject
    @Channel("reporte-validado")
    Emitter<String> emisor;

    @Inject
    ObjectMapper mapper;

    public void publicar(ReporteValidado evento) {
        try {
            emisor.send(mapper.writeValueAsString(evento));
            LOG.infof("ReporteValidado publicado (reporte %d)", evento.reporteId());
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("No se pudo convertir ReporteValidado a JSON", e);
        }
    }
}
