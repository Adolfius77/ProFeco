const GW = process.env.GATEWAY ?? 'https://api-gateway:8443';
const WEB = process.env.WEB ?? 'https://web';
const CLAVE = process.env.DEMO_CONTRASENA || 'demo123';

let ok = 0;
let fallas = 0;
const pasa = (m) => { ok++; console.log(`OK     ${m}`); };
const falla = (m) => { fallas++; console.log(`FALLA  ${m}`); };
const revisar = (cond, m, detalle = '') => (cond ? pasa(m) : falla(`${m} ${detalle}`));
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function pedir(metodo, ruta, token, cuerpo) {
  const headers = { Accept: 'application/json' };
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(GW + ruta, { method: metodo, headers, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
  const texto = await r.text();
  let datos = null;
  try { datos = texto ? JSON.parse(texto) : null; } catch { datos = texto; }
  return { estado: r.status, datos };
}

async function login(correo) {
  const r = await pedir('POST', '/api/auth/login', null, { correo, contrasena: CLAVE });
  if (r.estado !== 200) throw new Error(`login ${correo} -> ${r.estado} ${JSON.stringify(r.datos)}`);
  return r.datos;
}

function abrirWs(token) {
  return new Promise((resolver) => {
    const mensajes = [];
    const ws = new WebSocket(`${GW.replace('https', 'wss')}/ws/ofertas/${encodeURIComponent(token)}`);
    const estado = { ws, mensajes, abierto: false, cerrado: false };
    ws.onmessage = (e) => { try { mensajes.push(JSON.parse(e.data)); } catch { mensajes.push(e.data); } };
    ws.onopen = () => { estado.abierto = true; resolver(estado); };
    ws.onclose = () => { estado.cerrado = true; resolver(estado); };
    ws.onerror = () => { estado.cerrado = true; resolver(estado); };
    setTimeout(() => resolver(estado), 8000);
  });
}

async function main() {
  console.log('Esperando a que Usuarios responda por el gateway...');
  let consumidor;
  for (let i = 0; i < 60; i++) {
    try { consumidor = await login('consumidor@demo.mx'); break; } catch (e) {
      if (i % 6 === 0) console.log(`  aun no (${e.message.slice(0, 120)})`);
      await esperar(5000);
    }
  }
  if (!consumidor) { falla('Login del consumidor nunca respondio'); return; }
  pasa(`Login consumidor (rol ${consumidor.rol})`);
  const tienda = await login('tienda@demo.mx');
  revisar(tienda.rol === 'ESTABLECIMIENTO' && tienda.establecimientoId === 1, 'Login tienda con establecimientoId 1');
  const profeco = await login('profeco@demo.mx');
  revisar(profeco.rol === 'PROFECO', 'Login profeco');
  const malo = await pedir('POST', '/api/auth/login', null, { correo: 'consumidor@demo.mx', contrasena: 'equivocada' });
  revisar(malo.estado === 401, 'Contrasena equivocada da 401', `(dio ${malo.estado})`);

  const correoNuevo = `nuevo.${Date.now()}@demo.mx`;
  const registro = await pedir('POST', '/api/auth/registro', null, { nombre: 'Cliente Nuevo', correo: correoNuevo, contrasena: 'segura123' });
  revisar(registro.estado === 201 && registro.datos?.rol === 'CONSUMIDOR' && Boolean(registro.datos?.token), 'Registro crea cuenta de consumidor (201)', JSON.stringify(registro));
  const entrada = await pedir('POST', '/api/auth/login', null, { correo: correoNuevo, contrasena: 'segura123' });
  revisar(entrada.estado === 200 && entrada.datos?.nombre === 'Cliente Nuevo', 'La cuenta nueva puede iniciar sesion', `(dio ${entrada.estado})`);
  const repetida = await pedir('POST', '/api/auth/registro', null, { nombre: 'Otra', correo: correoNuevo.toUpperCase(), contrasena: 'segura123' });
  revisar(repetida.estado === 409, 'Registro con correo repetido da 409', `(dio ${repetida.estado})`);
  const corta = await pedir('POST', '/api/auth/registro', null, { nombre: 'Otra', correo: `corta.${Date.now()}@demo.mx`, contrasena: '123' });
  revisar(corta.estado === 400, 'Registro con contrasena corta da 400', `(dio ${corta.estado})`);

  try {
    const r = await fetch(WEB + '/');
    const html = await r.text();
    revisar(r.status === 200 && html.includes('id="root"'), 'La web responde por HTTPS 443');
  } catch (e) { falla(`La web no responde (${e.message})`); }

  const sinToken = await pedir('GET', '/api/ofertas');
  revisar(sinToken.estado === 401, 'Sin token da 401', `(dio ${sinToken.estado})`);
  const catalogoPublico = await pedir('GET', '/api/productos?q=arroz');
  revisar(catalogoPublico.estado === 200, 'El catalogo es publico, responde sin token', `(dio ${catalogoPublico.estado})`);

  const productos = await pedir('GET', '/api/productos?q=arroz', consumidor.token);
  revisar(productos.estado === 200 && productos.datos.length >= 1, 'R1 buscar arroz', JSON.stringify(productos));
  const arroz = productos.datos?.[0];
  if (arroz) {
    const precios = await pedir('GET', `/api/productos/${arroz.id}/precios`, consumidor.token);
    revisar(precios.estado === 200 && precios.datos.length === 2, 'R1 precio del arroz en 2 tiendas', JSON.stringify(precios));
  }
  const tiendas = await pedir('GET', '/api/establecimientos', consumidor.token);
  revisar(tiendas.estado === 200 && tiendas.datos.length === 2, 'Lista de establecimientos', JSON.stringify(tiendas));

  const ofertaConsumidor = await pedir('POST', '/api/ofertas', consumidor.token, {});
  revisar(ofertaConsumidor.estado === 403, 'Consumidor no puede publicar oferta (403)', `(dio ${ofertaConsumidor.estado})`);

  const wsMalo = await abrirWs('token-falso');
  await esperar(1500);
  revisar(wsMalo.cerrado, 'WSS con token falso se cierra');

  let ws = null;
  for (let i = 0; i < 6 && !ws?.abierto; i++) {
    ws = await abrirWs(consumidor.token);
    if (!ws.abierto) await esperar(3000);
  }
  revisar(ws?.abierto, 'R2 consumidor abre WSS /ws/ofertas');
  await esperar(4000);

  const manana = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const nueva = await pedir('POST', '/api/ofertas', tienda.token, {
    productoId: arroz?.id ?? 1, producto: 'Arroz blanco 1 kg', precioOferta: 24.9, vigenteHasta: manana,
  });
  revisar(nueva.estado === 201, 'R2 tienda publica oferta (201)', JSON.stringify(nueva));
  let recibida = false;
  for (let i = 0; i < 30 && !recibida; i++) {
    recibida = ws?.mensajes.some((m) => m && m.ofertaId === nueva.datos?.id);
    if (!recibida) await esperar(500);
  }
  revisar(recibida, 'R2 la oferta llego por WSS sin recargar', `(mensajes ${JSON.stringify(ws?.mensajes ?? [])})`);
  ws?.ws.close();
  const vigentes = await pedir('GET', '/api/ofertas', consumidor.token);
  revisar(vigentes.estado === 200 && vigentes.datos.some((o) => o.id === nueva.datos?.id), 'R2 la oferta aparece en GET /api/ofertas', `(dio ${vigentes.estado} ${JSON.stringify(vigentes.datos).slice(0, 300)})`);

  const antes = await pedir('GET', '/api/sanciones/establecimientos/2', profeco.token);
  revisar(antes.estado === 200, 'R3 ProFeCo consulta sanciones', JSON.stringify(antes));
  const conteoAntes = antes.datos?.reportesValidados ?? 0;
  const amonestacionesAntes = antes.datos?.amonestaciones?.length ?? 0;

  const reporte = () => pedir('POST', '/api/reportes', consumidor.token, {
    establecimientoId: 2, establecimiento: 'Abarrotes La Esquina', productoId: arroz?.id ?? 1,
    producto: 'Arroz blanco 1 kg', precioPublicado: 28.9, precioCobrado: 34.5, comentario: 'Prueba automatica',
  });
  const r1 = await reporte();
  const r2 = await reporte();
  revisar(r1.estado === 201 && r2.estado === 201 && r1.datos.estado === 'PENDIENTE', 'R3 consumidor crea 2 reportes PENDIENTE', JSON.stringify(r1));

  const intento = await pedir('PUT', `/api/reportes/${r1.datos?.id}/validar`, consumidor.token);
  revisar(intento.estado === 403, 'R3 consumidor intenta validar y recibe 403', `(dio ${intento.estado})`);

  const pendientes = await pedir('GET', '/api/reportes?estado=PENDIENTE', profeco.token);
  revisar(pendientes.estado === 200 && pendientes.datos.some((r) => r.id === r1.datos?.id), 'R3 el reporte aparece en la bandeja de ProFeCo');
  const pendientesConsumidor = await pedir('GET', '/api/reportes?estado=PENDIENTE', consumidor.token);
  revisar(pendientesConsumidor.estado === 403, 'R3 consumidor no ve la bandeja (403)', `(dio ${pendientesConsumidor.estado})`);

  const v1 = await pedir('PUT', `/api/reportes/${r1.datos?.id}/validar`, profeco.token);
  const v2 = await pedir('PUT', `/api/reportes/${r2.datos?.id}/validar`, profeco.token);
  revisar(v1.estado === 200 && v2.estado === 200 && v1.datos.estado === 'VALIDADO', 'R3 ProFeCo valida los 2 reportes', JSON.stringify(v1));
  const repetido = await pedir('PUT', `/api/reportes/${r1.datos?.id}/validar`, profeco.token);
  revisar(repetido.estado === 409, 'R3 validar dos veces da 409', `(dio ${repetido.estado})`);

  let despues = null;
  for (let i = 0; i < 20; i++) {
    despues = await pedir('GET', '/api/sanciones/establecimientos/2', profeco.token);
    if ((despues.datos?.reportesValidados ?? 0) >= conteoAntes + 2) break;
    await esperar(500);
  }
  revisar((despues?.datos?.reportesValidados ?? 0) === conteoAntes + 2, 'R3 Sanciones conto los 2 reportes por RabbitMQ', JSON.stringify(despues?.datos));
  revisar((despues?.datos?.amonestaciones?.length ?? 0) > amonestacionesAntes, 'R3 se registro la amonestacion al llegar al umbral', JSON.stringify(despues?.datos));

  const sancionesConsumidor = await pedir('GET', '/api/sanciones/establecimientos', consumidor.token);
  revisar(sancionesConsumidor.estado === 403, 'Consumidor no ve sanciones (403)', `(dio ${sancionesConsumidor.estado})`);

  if (arroz) {
    const precioNuevo = await pedir('PUT', `/api/productos/${arroz.id}/precio`, tienda.token, { precio: 26.75 });
    revisar(precioNuevo.estado === 200 && Number(precioNuevo.datos?.precio) === 26.75 && precioNuevo.datos?.establecimientoId === 1,
      'Tienda actualiza el precio del arroz', JSON.stringify(precioNuevo));
    const precios2 = await pedir('GET', `/api/productos/${arroz.id}/precios`);
    revisar(precios2.datos?.some((p) => p.establecimientoId === 1 && Number(p.precio) === 26.75), 'El precio nuevo se ve en la comparacion', JSON.stringify(precios2.datos));
    const precioConsumidor = await pedir('PUT', `/api/productos/${arroz.id}/precio`, consumidor.token, { precio: 1 });
    revisar(precioConsumidor.estado === 403, 'Consumidor no puede cambiar precios (403)', `(dio ${precioConsumidor.estado})`);
  }

  const calificacion = await pedir('POST', '/api/calificaciones', consumidor.token, {
    establecimientoId: 1, establecimiento: 'Súper del Valle', estrellas: 4, comentario: 'Buena atencion, prueba automatica',
  });
  revisar(calificacion.estado === 201 && calificacion.datos?.estrellas === 4, 'Consumidor califica una tienda (201)', JSON.stringify(calificacion));
  const resumenCal = await pedir('GET', '/api/calificaciones?establecimientoId=1', consumidor.token);
  revisar(resumenCal.estado === 200 && resumenCal.datos?.total >= 1 && resumenCal.datos?.promedio !== null, 'Se consulta el promedio de la tienda', JSON.stringify(resumenCal.datos).slice(0, 200));
  const malaCal = await pedir('POST', '/api/calificaciones', consumidor.token, { establecimientoId: 1, establecimiento: 'Súper del Valle', estrellas: 9 });
  revisar(malaCal.estado === 400, 'Calificacion fuera de 1 a 5 da 400', `(dio ${malaCal.estado})`);

  const sugerencia = await pedir('POST', '/api/wishlist', consumidor.token, {
    establecimientoId: 1, establecimiento: 'Súper del Valle', descripcion: 'Que vendan leche deslactosada',
  });
  revisar(sugerencia.estado === 201, 'Consumidor agrega una wishlist (201)', JSON.stringify(sugerencia));
  const mias = await pedir('GET', '/api/wishlist/mias', consumidor.token);
  revisar(mias.estado === 200 && mias.datos?.some((x) => x.id === sugerencia.datos?.id), 'Consumidor ve sus sugerencias');

  const calTienda = await pedir('GET', '/api/calificaciones/mi-establecimiento', tienda.token);
  revisar(calTienda.estado === 200 && calTienda.datos?.calificaciones?.some((c) => c.id === calificacion.datos?.id), 'Tienda ve sus calificaciones y comentarios');
  const wishTienda = await pedir('GET', '/api/wishlist/mi-establecimiento', tienda.token);
  revisar(wishTienda.estado === 200 && wishTienda.datos?.some((x) => x.id === sugerencia.datos?.id), 'Tienda ve la wishlist de sus clientes');
  const tienda2 = await login('tienda2@demo.mx');
  const repTienda = await pedir('GET', '/api/reportes/mi-establecimiento', tienda2.token);
  revisar(repTienda.estado === 200 && repTienda.datos?.some((r) => r.id === r1.datos?.id), 'Tienda ve las inconsistencias reportadas contra ella');
  const calConsumidor = await pedir('GET', '/api/calificaciones/mi-establecimiento', consumidor.token);
  revisar(calConsumidor.estado === 403, 'Consumidor no ve el reporte de la tienda (403)', `(dio ${calConsumidor.estado})`);

  const fav = await pedir('PUT', '/api/preferencias/favoritos/1', consumidor.token, { establecimiento: 'Súper del Valle' });
  revisar(fav.estado === 200 && fav.datos?.favoritos?.some((f) => f.establecimientoId === 1), 'Consumidor guarda una tienda favorita', JSON.stringify(fav));
  const enLista = await pedir('POST', '/api/preferencias/lista', consumidor.token, { productoId: arroz?.id ?? 1, producto: 'Arroz blanco 1 kg', cantidad: 2 });
  const articulo = enLista.datos?.lista?.find((x) => x.productoId === (arroz?.id ?? 1));
  revisar(enLista.estado === 201 && articulo?.cantidad >= 2, 'Consumidor agrega a su lista de super', JSON.stringify(enLista));
  const marcado = await pedir('PUT', `/api/preferencias/lista/${articulo?.id}`, consumidor.token, { comprado: true });
  revisar(marcado.estado === 200 && marcado.datos?.lista?.find((x) => x.id === articulo?.id)?.comprado === true, 'Consumidor marca un producto como comprado');
  await pedir('POST', '/api/preferencias/busquedas', consumidor.token, { productoId: arroz?.id ?? 1, producto: 'Arroz blanco 1 kg' });
  const busq = await pedir('POST', '/api/preferencias/busquedas', consumidor.token, { productoId: arroz?.id ?? 1, producto: 'Arroz blanco 1 kg' });
  const prefs = await pedir('GET', '/api/preferencias', consumidor.token);
  revisar(busq.estado === 204 && prefs.datos?.masBuscados?.[0]?.veces >= 2, 'Se registran los productos mas buscados', JSON.stringify(prefs.datos?.masBuscados));
  const sinFav = await pedir('DELETE', '/api/preferencias/favoritos/1', consumidor.token);
  revisar(sinFav.estado === 200 && !sinFav.datos?.favoritos?.some((f) => f.establecimientoId === 1), 'Consumidor quita una favorita');
  const prefsTienda = await pedir('GET', '/api/preferencias', tienda.token);
  revisar(prefsTienda.estado === 403, 'Una tienda no tiene preferencias de consumidor (403)', `(dio ${prefsTienda.estado})`);
}

main()
  .catch((e) => falla(`Error inesperado ${e.stack ?? e}`))
  .finally(() => {
    console.log(`\nRESULTADO ${ok} OK, ${fallas} FALLAS`);
    process.exit(fallas === 0 ? 0 : 1);
  });
