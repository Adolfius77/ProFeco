package mx.itson.profeco.usuarios.api;

public record LoginResponse(String token, String rol, String nombre, Long establecimientoId) {
}
