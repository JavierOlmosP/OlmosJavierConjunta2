//Modificar todo para vuelos
const CAMPOS = ['vuelo', 'aerolinea', 'origen', 'destino', 'fechaSalida', 'fechaLlegada', 'estado', 'capacidad', 'precioBase'];

const form = document.getElementById('formulario');
const inputId = document.getElementById('iDvuelo');
const tituloFormulario = document.getElementById('tituloFormulario');
const btnGuardar = document.getElementById('botonGuardar');

let vuelos = [];
let idPorEliminar = null;
let temporizadorAviso = null;

// ---------- Utilidades ----------
function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = String(texto);
  return div.innerHTML;
}

function mostrarAviso(mensaje, tipo = 'exito') {
  aviso.textContent = mensaje;
  aviso.className = tipo === 'error' ? 'aviso aviso--error' : 'aviso';
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => { aviso.hidden = true; }, 3500);
}

function limpiarErrores() {
  CAMPOS.forEach((campo) => {
    document.getElementById(`error-${campo}`).textContent = '';
    document.getElementById(campo).closest('.campo').classList.remove('campo--invalido');
  });
}

function mostrarErrores(errores) {
  limpiarErrores();
  Object.entries(errores).forEach(([campo, mensaje]) => {
    const etiqueta = document.getElementById(`error-${campo}`);
    if (!etiqueta) return;
    etiqueta.textContent = mensaje;
    document.getElementById(campo).closest('.campo').classList.add('campo--invalido');
  });
  const primero = CAMPOS.find((c) => errores[c]);
  if (primero) document.getElementById(primero).focus();
}

// Convierte el arreglo de errores del backend [{campo, mensaje}] a un objeto {campo: mensaje}
function erroresDelServidor(body) {
  const resultado = {};
  (body && body.errores ? body.errores : []).forEach((e) => {
    if (!resultado[e.campo]) resultado[e.campo] = e.mensaje;
  });
  return resultado;
}

// ---------- Listado ----------
function actualizarResumen() {
  document.getElementById('totalTitulos').textContent = vuelos.length;
  document.getElementById('totalEjemplares').textContent =
    vuelos.reduce((suma, v) => suma + Number(v.capacidad), 0);
}

function pintarTabla() {
  const filtro = buscador.value.trim().toLowerCase();
  const visibles = vuelos.filter((v) =>
    [v.vuelo, v.aerolinea, v.origen].some((d) => String(d).toLowerCase().includes(filtro))
  );

  cuerpoTabla.innerHTML = visibles.map((v) => `
    <tr>
      <td>${v.id}</td>
      <td class="titulo-libro">${escaparHTML(v.vuelo)}</td>
      <td>${escaparHTML(v.aerolinea)}</td>
      <td>${escaparHTML(v.origen)}</td>
      <td><span class="etiqueta">${escaparHTML(v.destino)}</span></td>
      <td class="num">${v.fechaSalida}</td>
      <td class="num ${Number(v.capacidad) <= 1 ? 'stock-bajo' : ''}">${v.capacidad}</td>
      <td>
        <div class="acciones-celda">
          <button class="boton boton--secundario boton--chico" data-accion="editar" data-id="${v.id}">Editar</button>
          <button class="boton boton--peligro boton--chico" data-accion="eliminar" data-id="${v.id}">Eliminar</button>
        </div>
      </td>
    </tr>`).join('');

  if (vuelos.length === 0) estadoTabla.textContent = 'No hay vuelos registrados.';
  else if (visibles.length === 0) estadoTabla.textContent = 'Ningún vuelo coincide con la búsqueda.';
  else estadoTabla.textContent = '';
}

async function cargarVuelos() {
  try {
    const { ok, body } = await VuelosAPI.listar();
    if (!ok) throw new Error(body && body.mensaje ? body.mensaje : 'No se pudo cargar el catálogo');
    vuelos  = body.data;
    actualizarResumen();
    pintarTabla();
  } catch (error) {
    vuelos = [];
    cuerpoTabla.innerHTML = '';
    estadoTabla.textContent = error.message;
    mostrarAviso(error.message, 'error');
  }
}

// ---------- Formulario ----------
function modoRegistro() {
  form.reset();
  inputId.value = '';
  limpiarErrores();
  tituloFormulario.textContent = 'Registrar vuelo';
  btnGuardar.textContent = 'Guardar vuelo';
  btnCancelar.hidden = true;
}

async function modoEdicion(id) {
  try {
    const { ok, body } = await VuelosAPI.obtener(id);
    if (!ok) {
      mostrarAviso(body ? body.mensaje : 'No se encontró el vuelo', 'error');
      await cargarVuelos();
      return;
    }
    const vuelo = body.data;
    inputId.value = vuelo.id;
    CAMPOS.forEach((campo) => { document.getElementById(campo).value = vuelo[campo]; });
    limpiarErrores();
    tituloFormulario.textContent = `Editar vuelo #${vuelo.id}`;
    btnGuardar.textContent = 'Actualizar vuelo';
    btnCancelar.hidden = false;
    document.getElementById('titulo').focus();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    mostrarAviso(error.message, 'error');
  }
}

// Campos numéricos: no dejan escribir letras ni símbolos (el ISBN admite además guiones y X)
function soloCaracteres(id, noPermitidos) {
  const campo = document.getElementById(id);
  campo.addEventListener('input', () => { campo.value = campo.value.replace(noPermitidos, ''); });
}
soloCaracteres('anio_publicacion', /\D/g);
soloCaracteres('stock', /\D/g);
soloCaracteres('isbn', /[^0-9Xx-]/g);

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const valores = {};
  CAMPOS.forEach((campo) => { valores[campo] = document.getElementById(campo).value; });

  const id = inputId.value;
  const { errores, vuelo } = validarFormulario(valores, Boolean(id));
  if (Object.keys(errores).length > 0) {
    mostrarErrores(errores);
    return;
  }
  limpiarErrores();

  btnGuardar.disabled = true;
  try {
    const { ok, body } = id
      ? await VuelosAPI.actualizar(id, vuelo)
      : await VuelosAPI.crear(vuelo);

    if (!ok) {
      // 400 / 409: errores de validación devueltos por el backend
      mostrarErrores(erroresDelServidor(body));
      mostrarAviso(body ? body.mensaje : 'No se pudo guardar', 'error');
      return;
    }

    mostrarAviso(body.mensaje);
    modoRegistro();
    await cargarVuelos();
  } catch (error) {
    mostrarAviso(error.message, 'error');
  } finally {
    btnGuardar.disabled = false;
  }
});

btnCancelar.addEventListener('click', modoRegistro);

// ---------- Eliminar ----------
function abrirModal(id) {
  const vuelo = vuelos.find((v) => String(v.id) === String(id));
  idPorEliminar = id;
  modalTexto.textContent = vuelo
    ? `Se eliminará "${vuelo.destino}" de ${vuelo.origen}. Esta acción no se puede deshacer.`
    : 'Esta acción no se puede deshacer.';
  modal.hidden = false;
  btnCancelarEliminar.focus();
}

function cerrarModal() {
  modal.hidden = true;
  idPorEliminar = null;
}

btnConfirmarEliminar.addEventListener('click', async () => {
  const id = idPorEliminar;
  cerrarModal();
  try {
    const { ok, body } = await VuelosAPI.eliminar(id);
    mostrarAviso(body ? body.mensaje : 'Operación realizada', ok ? 'exito' : 'error');
    if (ok && inputId.value === String(id)) modoRegistro();
    await cargarVuelos();
  } catch (error) {
    mostrarAviso(error.message, 'error');
  }
});

btnCancelarEliminar.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => { if (e.target === modal) cerrarModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) cerrarModal(); });

// ---------- Eventos de la tabla y buscador ----------
cuerpoTabla.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;
  const { accion, id } = boton.dataset;
  if (accion === 'editar') modoEdicion(id);
  if (accion === 'eliminar') abrirModal(id);
});

buscador.addEventListener('input', pintarTabla);

// ---------- Tiempo real ----------
// Cada 2 segundos se consulta el catálogo y la tabla solo se vuelve a pintar si alguien cambió algo.
// No se usa una conexión permanente porque los navegadores limitan a 6 las conexiones por sitio
// y varias pestañas abiertas dejarían a las demás "cargando" para siempre.
// Solo se actualiza la tabla: el formulario no se toca, así nadie pierde lo que está escribiendo.
const INTERVALO_TIEMPO_REAL = 2000;
let consultando = false;

async function refrescarCatalogo() {
  if (consultando || document.visibilityState !== 'visible') return;
  consultando = true;
  try {
    const { ok, body } = await VuelosAPI.listar();
    if (ok && JSON.stringify(body.data) !== JSON.stringify(vuelos)) {
      vuelos = body.data;
      actualizarResumen();
      pintarTabla();
    }
  } catch (error) {
    // sin conexión: se reintenta en el siguiente ciclo
  } finally {
    consultando = false;
  }
}
setInterval(refrescarCatalogo, INTERVALO_TIEMPO_REAL);
document.addEventListener('visibilitychange', refrescarCatalogo); // al volver a la pestaña

// ---------- Inicio ----------
cargarVuelos();
