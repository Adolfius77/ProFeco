package mx.itson.profeco.retroalimentacion.api;

public final class PeticionesOpiniones {

    private PeticionesOpiniones() {
    }

    public record NuevaCalificacion(Long establecimientoId, String establecimiento, Integer estrellas, String comentario) {
    }

    public record NuevaSugerencia(Long establecimientoId, String establecimiento, String descripcion) {
    }
}
