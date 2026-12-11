package mx.itson.profeco.usuarios.api;

import io.quarkus.elytron.security.common.BcryptUtil;
import io.smallrye.jwt.build.Jwt;
import io.smallrye.jwt.build.JwtClaimsBuilder;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.usuarios.dominio.Usuario;

import java.util.Locale;
import java.util.Set;

@Path("/api/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {

    @POST
    @Path("/login")
    public Response login(LoginRequest solicitud) {
        if (solicitud == null || solicitud.correo() == null || solicitud.contrasena() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new MensajeError("Faltan correo o contrasena")).build();
        }
        Usuario usuario = Usuario.buscarPorCorreo(solicitud.correo().trim().toLowerCase(Locale.ROOT));
        if (usuario == null || !BcryptUtil.matches(solicitud.contrasena(), usuario.hashContrasena)) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(new MensajeError("Correo o contrasena incorrectos")).build();
        }

        JwtClaimsBuilder claims = Jwt.issuer("profeco-usuarios")
                .upn(usuario.correo)
                .groups(Set.of(usuario.rol.name()))
                .claim("nombre", usuario.nombre);
        if (usuario.establecimientoId != null) {
            claims = claims.claim("establecimientoId", usuario.establecimientoId);
        }
        String token = claims.sign();

        return Response.ok(new LoginResponse(token, usuario.rol.name(), usuario.nombre, usuario.establecimientoId)).build();
    }
}
