// Controlador de la entidad Vuelo: lógica de cada endpoint CRUD
const pool = require('../config/db');
const { validarLibro, normalizarLibro, validarId, STOCK_MINIMO_REGISTRO } = require('../validators/libro.validator');

const CAMPOS = 'id, vuelo, aerolinea, origen, destino, fechaSalida, fechaLlegada, estado, capacidad, precioBase';

// Respuestas reutilizables
const idInvalido = (res) =>
  res.status(400).json({ ok: false, mensaje: 'El id debe ser un número entero positivo' });

const noEncontrado = (res, id) =>
  res.status(404).json({ ok: false, mensaje: `No existe un vuelo con id ${id}` });

const datosInvalidos = (res, errores) =>
  res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores });

const idDuplicado = (res) =>
  res.status(409).json({
    ok: false,
    mensaje: 'Ya existe un vuelo registrado con ese id',
    errores: [{ campo: 'id', mensaje: 'El id ya está registrado' }]
  });

// GET /api/vuelos  -> 200 con la lista de vuelos
async function listarVuelos(req, res, next) {
  try {
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM vuelos ORDER BY id`);
    res.status(200).json({ ok: true, total: filas.length, data: filas });
  } catch (error) {
    next(error);
  }
}

// GET /api/vuelos/:id  -> 200 con el vuelo | 400 id inválido | 404 no existe
async function obtenerVuelo(req, res, next) {
  const { id } = req.params;
  if (!validarId(id)) return idInvalido(res);

  try {
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM vuelos WHERE id = ?`, [id]);
    if (filas.length === 0) return noEncontrado(res, id);
    res.status(200).json({ ok: true, data: filas[0] });
  } catch (error) {
    next(error);
  }
}

// POST /api/vuelos  -> 201 creado | 400 datos inválidos | 409 id duplicado
async function crearVuelo(req, res, next) {
  const errores = validarVuelo(req.body, { stockMinimo: STOCK_MINIMO_REGISTRO });
  if (errores.length > 0) return datosInvalidos(res, errores);

  const vuelo = normalizarVuelo(req.body);
  try {
    const [resultado] = await pool.query(
      'INSERT INTO vuelos (vuelo, aerolinea, origen, destino, fechaSalida, fechaLlegada, estado, capacidad, precioBase) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [vuelo.vuelo, vuelo.aerolinea, vuelo.origen, vuelo.destino, vuelo.fechaSalida, vuelo.fechaLlegada, vuelo.estado, vuelo.capacidad, vuelo.precioBase]
    );
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM vuelos WHERE id = ?`, [resultado.insertId]);
    res.status(201).json({ ok: true, mensaje: 'Vuelo registrado correctamente', data: filas[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return idDuplicado(res);
    next(error);
  }
}

// PUT /api/vuelos/:id  -> 200 actualizado | 400 datos/id inválidos | 404 no existe | 409 id duplicado
async function actualizarVuelo(req, res, next) {
  const { id } = req.params;
  if (!validarId(id)) return idInvalido(res);

  const errores = validarVuelo(req.body);
  if (errores.length > 0) return datosInvalidos(res, errores);

  const vuelo = normalizarVuelo(req.body);
  try {
    const [existe] = await pool.query('SELECT id FROM vuelos WHERE id = ?', [id]);
    if (existe.length === 0) return noEncontrado(res, id);

    await pool.query(
      'UPDATE vuelos SET vuelo = ?, aerolinea = ?, origen = ?, destino = ?, fechaSalida = ?, fechaLlegada = ?, estado = ?, capacidad = ?, precioBase = ? WHERE id = ?',
      [vuelo.vuelo, vuelo.aerolinea, vuelo.origen, vuelo.destino, vuelo.fechaSalida, vuelo.fechaLlegada, vuelo.estado, vuelo.capacidad, vuelo.precioBase, id]
    );
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM vuelos WHERE id = ?`, [id]);
    res.status(200).json({ ok: true, mensaje: 'Vuelo actualizado correctamente', data: filas[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return idDuplicado(res);
    next(error);
  }
}

// DELETE /api/vuelos/:id  -> 200 eliminado | 400 id inválido | 404 no existe
async function eliminarVuelo(req, res, next) {
  const { id } = req.params;
  if (!validarId(id)) return idInvalido(res);

  try {
    const [resultado] = await pool.query('DELETE FROM vuelos WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) return noEncontrado(res, id);
    res.status(200).json({ ok: true, mensaje: `Vuelo con id ${id} eliminado correctamente` });
  } catch (error) {
    next(error);
  }
}

module.exports = { listarVuelos, obtenerVuelo, crearVuelo, actualizarVuelo, eliminarVuelo };
