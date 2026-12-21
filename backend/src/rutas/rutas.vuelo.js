// Rutas de la API REST para la entidad Vuelo
const { Router } = require('express');
const {
  listarVuelos,
  obtenerVuelo,
  crearVuelo,
  actualizarVuelo,
  eliminarVuelo
} = require('../controladores/vuelos.controlador');

const router = Router();

router.get('/', listarVuelos);        // Consultar todos
router.get('/:id', obtenerVuelo);     // Consultar uno por id
router.post('/', crearVuelo);         // Registrar
router.put('/:id', actualizarVuelo);  // Actualizar
router.delete('/:id', eliminarVuelo); // Eliminar

module.exports = router;