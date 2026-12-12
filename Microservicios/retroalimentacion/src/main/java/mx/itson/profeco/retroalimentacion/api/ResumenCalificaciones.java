package mx.itson.profeco.retroalimentacion.api;

import java.util.List;

public record ResumenCalificaciones(Long establecimientoId, Double promedio, Integer total,
                                    List<CalificacionDTO> calificaciones) {

    public static ResumenCalificaciones de(Long establecimientoId, List<CalificacionDTO> calificaciones) {
        Double promedio = calificaciones.isEmpty() ? null
                : Math.round(calificaciones.stream().mapToInt(CalificacionDTO::estrellas).average().orElse(0) * 10) / 10.0;
        return new ResumenCalificaciones(establecimientoId, promedio, calificaciones.size(), calificaciones);
    }
}
