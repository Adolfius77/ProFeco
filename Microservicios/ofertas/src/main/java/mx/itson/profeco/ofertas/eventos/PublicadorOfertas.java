package mx.itson.profeco.ofertas.eventos;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.reactive.messaging.Channel;
import org.eclipse.microprofile.reactive.messaging.Emitter;
import org.jboss.logging.Logger;

/** Publica OfertaCreada como JSON en el exchange profeco.ofertas con routing key oferta.creada. */
@ApplicationScoped
public class PublicadorOfertas {

    private static final Logger LOG = Logger.getLogger(PublicadorOfertas.class);

    @Inject
    @Channel("oferta-creada")
    Emitter<String> emisor;

    @Inject
    ObjectMapper mapper;

    public void publicar(OfertaCreada evento) {
        try {
            emisor.send(mapper.writeValueAsString(evento));
            LOG.infof("OfertaCreada publicada (oferta %d)", evento.ofertaId());
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("No se pudo convertir OfertaCreada a JSON", e);
        }
    }
}
