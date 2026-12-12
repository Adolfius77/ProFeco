package mx.itson.profeco.sanciones.dominio;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import mx.itson.profeco.sanciones.eventos.ReporteValidado;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import java.time.LocalDateTime;

@ApplicationScoped
public class ServicioSanciones {

    private static final Logger LOG = Logger.getLogger(ServicioSanciones.class);

    @ConfigProperty(name = "profeco.sanciones.umbral")
    int umbral;

    public int umbral() {
        return Math.max(1, umbral);
    }

    @Transactional
    public void procesar(ReporteValidado evento) {
        if (evento.eventoId() == null || evento.eventoId().isBlank()) {
            LOG.warnf("Evento del reporte %d sin eventoId, se ignora", evento.reporteId());
            return;
        }
        if (ReporteProcesado.count("eventoId", evento.eventoId()) > 0) {
            LOG.infof("Evento %s del reporte %d ya estaba contado, se ignora", evento.eventoId(), evento.reporteId());
            return;
        }
        ReporteProcesado procesado = new ReporteProcesado();
        procesado.eventoId = evento.eventoId();
        procesado.reporteId = evento.reporteId();
        procesado.procesadoEn = LocalDateTime.now();
        procesado.persist();

        ConteoEstablecimiento conteo = ConteoEstablecimiento.dePorEstablecimiento(evento.establecimientoId());
        if (conteo == null) {
            conteo = new ConteoEstablecimiento();
            conteo.establecimientoId = evento.establecimientoId();
            conteo.reportesValidados = 0;
            conteo.persist();
        }
        conteo.reportesValidados++;
        LOG.infof("Establecimiento %d lleva %d reportes validados", conteo.establecimientoId, conteo.reportesValidados);

        if (conteo.reportesValidados % umbral() == 0) {
            Amonestacion amonestacion = new Amonestacion();
            amonestacion.establecimientoId = conteo.establecimientoId;
            amonestacion.reportesAcumulados = conteo.reportesValidados;
            amonestacion.motivo = "Acumuló " + conteo.reportesValidados
                    + " reportes validados de cobro distinto al precio publicado";
            amonestacion.registradaEn = LocalDateTime.now();
            amonestacion.persist();
            LOG.infof("Amonestacion registrada para el establecimiento %d", conteo.establecimientoId);
        }
    }
}
