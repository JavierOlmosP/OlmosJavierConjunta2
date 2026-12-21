require('dotenv').config();
const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    await pool.query('SELECT 1');
    console.log('Conexión a MySQL establecida');
  } catch (error) {
    console.error('No se pudo conectar a MySQL:', error.message);
    console.error('Revise el archivo .env y que el servicio de MySQL esté encendido.');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`API Vuelos escuchando en http://localhost:${PORT}`);
    console.log(`Endpoints: http://localhost:${PORT}/api/vuelos`);
  });
}

iniciar();
