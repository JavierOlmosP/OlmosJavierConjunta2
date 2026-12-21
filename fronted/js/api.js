const ORIGEN_EXTERNO = ['5500', '5501'].includes(window.location.port) || window.location.protocol === 'file:';
const API_URL = ORIGEN_EXTERNO
  ? 'http://localhost:3000/api/vuelos'
  : '/api/vuelos';

async function peticion(url, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opciones
    });
  } catch (error) {
    throw new Error('No se pudo conectar con el servidor. ¿Está encendida la API?');
  }

  let body = null;
  try {
    body = await respuesta.json();
  } catch (error) {
    body = null;
  }
  return { status: respuesta.status, ok: respuesta.ok, body };
}

const VuelosAPI = {
  listar: () => peticion(API_URL),
  obtener: (idVuelo) => peticion(`${API_URL}/${idVuelo}`),
  crear: (vuelo) => peticion(API_URL, { method: 'POST', body: JSON.stringify(vuelo) }),
  actualizar: (idVuelo, vuelo) => peticion(`${API_URL}/${idVuelo}`, { method: 'PUT', body: JSON.stringify(vuelo) }),
  eliminar: (idVuelo) => peticion(`${API_URL}/${idVuelo}`, { method: 'DELETE' })
};