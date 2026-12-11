package mx.itson.profeco.ofertas.api;

import io.quarkus.panache.common.Sort;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.ofertas.dominio.Oferta;
import mx.itson.profeco.ofertas.eventos.OfertaCreada;
import mx.itson.profeco.ofertas.eventos.PublicadorOfertas;

import java.math.BigDecimal;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Recorrido 2.
 * POST /api/ofertas   rol ESTABLECIMIENTO (lo exige el gateway). Guarda y publica OfertaCreada.
 * GET  /api/ofertas   cualquier rol. Ofertas vigentes, la mas reciente primero.
 */
@Path("/api/ofertas")
@Produces(MediaType.APPLICATION_JSON)
public class OfertaResource {

    @Inject
    PublicadorOfertas publicador;

    @GET
    public List<OfertaDTO> vigentes() {
        List<Oferta> ofertas = Oferta.list("vigenteHasta >= ?1", Sort.descending("creadaEn"), LocalDate.now());
        return ofertas.stream().map(OfertaDTO::de).toList();
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response crear(NuevaOferta nueva,
                          @HeaderParam("X-Establecimiento-Id") Long establecimientoId,
                          @HeaderParam("X-Usuario-Nombre") String nombreCodificado,
                          @HeaderParam("X-Usuario") String usuario) {
        String error = validar(nueva, establecimientoId);
        if (error != null) {
            return Response.status(Response.Status.BAD_REQUEST).entity(new MensajeError(error)).build();
        }
        Oferta oferta = new Oferta();
        oferta.establecimientoId = establecimientoId;
        oferta.establecimiento = nombreCodificado == null
                ? "Establecimiento " + establecimientoId
                : URLDecoder.decode(nombreCodificado, StandardCharsets.UTF_8);
        oferta.productoId = nueva.productoId();
        oferta.producto = nueva.producto().trim();
        oferta.precioOferta = nueva.precioOferta();
        oferta.vigenteHasta = nueva.vigenteHasta();
        oferta.creadaEn = LocalDateTime.now();
        oferta.publicadaPor = usuario;
        oferta.persist();

        publicador.publicar(new OfertaCreada(
                UUID.randomUUID().toString(),
                oferta.id,
                oferta.establecimientoId,
                oferta.establecimiento,
                oferta.productoId,
                oferta.producto,
                oferta.precioOferta,
                oferta.vigenteHasta.toString(),
                oferta.creadaEn.toString()));

        return Response.status(Response.Status.CREATED).entity(OfertaDTO.de(oferta)).build();
    }

    private static String validar(NuevaOferta nueva, Long establecimientoId) {
        if (establecimientoId == null) {
            return "La cuenta no tiene establecimiento asignado";
        }
        if (nueva == null || nueva.productoId() == null || nueva.producto() == null || nueva.producto().isBlank()) {
            return "Falta el producto";
        }
        if (nueva.precioOferta() == null || nueva.precioOferta().compareTo(BigDecimal.ZERO) <= 0) {
            return "El precio de oferta debe ser mayor a cero";
        }
        if (nueva.vigenteHasta() == null || nueva.vigenteHasta().isBefore(LocalDate.now())) {
            return "La vigencia debe ser hoy o una fecha futura";
        }
        return null;
    }
}
