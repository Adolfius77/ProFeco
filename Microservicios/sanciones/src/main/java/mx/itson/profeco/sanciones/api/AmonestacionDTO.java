package mx.itson.profeco.sanciones.api;

import mx.itson.profeco.sanciones.dominio.Amonestacion;

public record AmonestacionDTO(Long id, String motivo, int reportesAcumulados, String registradaEn) {

    public static AmonestacionDTO de(Amonestacion a) {
        return new AmonestacionDTO(a.id, a.motivo, a.reportesAcumulados, a.registradaEn.toString());
    }
}
