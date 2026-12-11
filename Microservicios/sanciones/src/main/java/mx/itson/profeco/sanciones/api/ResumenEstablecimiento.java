package mx.itson.profeco.sanciones.api;

import java.util.List;

public record ResumenEstablecimiento(Long establecimientoId, int reportesValidados, int umbral,
                                     List<AmonestacionDTO> amonestaciones) {
}
