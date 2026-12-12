package mx.itson.profeco.usuarios.api;

import io.quarkus.elytron.security.common.BcryptUtil;
import io.smallrye.jwt.build.Jwt;
import io.smallrye.jwt.build.JwtClaimsBuilder;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import mx.itson.profeco.usuarios.dominio.Rol;
import mx.itson.profeco.usuarios.dominio.Usuario;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

@Path("/api/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {

    private static final Pattern CORREO = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    @POST
    @Path("/login")
    public Response login(LoginRequest solicitud) {
        if (solicitud == null || solicitud.correo() == null || solicitud.contrasena() == null) {
            return error(Response.Status.BAD_REQUEST, "Faltan correo o contrasena");
        }
        Usuario usuario = Usuario.buscarPorCorreo(normalizar(solicitud.correo()));
        if (usuario == null || !BcryptUtil.matches(solicitud.contrasena(), usuario.hashContrasena)) {
            return error(Response.Status.UNAUTHORIZED, "Correo o contrasena incorrectos");
        }
        return Response.ok(respuestaPara(usuario)).build();
    }

    @POST
    @Path("/registro")
    @Transactional
    public Response registrar(RegistroRequest solicitud) {
        String problema = validar(solicitud);
        if (problema != null) {
            return error(Response.Status.BAD_REQUEST, problema);
        }
        String correo = normalizar(solicitud.correo());
        if (Usuario.buscarPorCorreo(correo) != null) {
            return error(Response.Status.CONFLICT, "Ya existe una cuenta con ese correo");
        }
        Usuario usuario = new Usuario();
        usuario.nombre = solicitud.nombre().trim();
        usuario.correo = correo;
        usuario.rol = Rol.CONSUMIDOR;
        usuario.hashContrasena = BcryptUtil.bcryptHash(solicitud.contrasena());
        usuario.persist();
        return Response.status(Response.Status.CREATED).entity(respuestaPara(usuario)).build();
    }

    private static String validar(RegistroRequest s) {
        if (s == null || s.nombre() == null || s.correo() == null || s.contrasena() == null) {
            return "Faltan nombre, correo o contrasena";
        }
        String nombre = s.nombre().trim();
        if (nombre.length() < 2 || nombre.length() > 80) {
            return "El nombre debe tener entre 2 y 80 caracteres";
        }
        String correo = s.correo().trim();
        if (correo.length() > 120 || !CORREO.matcher(correo).matches()) {
            return "El correo no es valido";
        }
        if (s.contrasena().length() < 8) {
            return "La contrasena debe tener al menos 8 caracteres";
        }
        if (s.contrasena().getBytes(StandardCharsets.UTF_8).length > 72) {
            return "La contrasena es demasiado larga";
        }
        return null;
    }

    private static String normalizar(String correo) {
        return correo.trim().toLowerCase(Locale.ROOT);
    }

    private static Response error(Response.Status estado, String mensaje) {
        return Response.status(estado).entity(new MensajeError(mensaje)).build();
    }

    private static LoginResponse respuestaPara(Usuario usuario) {
        JwtClaimsBuilder claims = Jwt.issuer("profeco-usuarios")
                .upn(usuario.correo)
                .groups(Set.of(usuario.rol.name()))
                .claim("nombre", usuario.nombre);
        if (usuario.establecimientoId != null) {
            claims = claims.claim("establecimientoId", usuario.establecimientoId);
        }
        return new LoginResponse(claims.sign(), usuario.rol.name(), usuario.nombre, usuario.establecimientoId);
    }
}
