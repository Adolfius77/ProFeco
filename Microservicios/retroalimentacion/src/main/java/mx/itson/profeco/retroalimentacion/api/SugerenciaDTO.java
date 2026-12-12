package mx.itson.profeco.retroalimentacion.api;

import mx.itson.profeco.retroalimentacion.dominio.Sugerencia;

public record SugerenciaDTO(Long id, Long establecimientoId, String establecimiento, String descripcion,
                            String autor, String creadaEn) {

    public static SugerenciaDTO de(Sugerencia s) {
        return new SugerenciaDTO(s.id, s.establecimientoId, s.establecimiento, s.descripcion, s.autor,
                s.creadaEn.toString());
    }
}
