package mx.itson.profeco.retroalimentacion.api;

import mx.itson.profeco.retroalimentacion.dominio.Calificacion;

public record CalificacionDTO(Long id, Long establecimientoId, String establecimiento, Integer estrellas,
                              String comentario, String autor, String creadaEn) {

    public static CalificacionDTO de(Calificacion c) {
        return new CalificacionDTO(c.id, c.establecimientoId, c.establecimiento, c.estrellas, c.comentario,
                c.autor, c.creadaEn.toString());
    }
}
