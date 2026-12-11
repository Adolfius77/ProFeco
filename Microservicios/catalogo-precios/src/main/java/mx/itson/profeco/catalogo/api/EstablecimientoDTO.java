package mx.itson.profeco.catalogo.api;

import mx.itson.profeco.catalogo.dominio.Establecimiento;

public record EstablecimientoDTO(Long id, String nombre, String direccion) {

    public static EstablecimientoDTO de(Establecimiento e) {
        return new EstablecimientoDTO(e.id, e.nombre, e.direccion);
    }
}
