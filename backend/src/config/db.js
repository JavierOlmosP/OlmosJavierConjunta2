const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vuelos_db',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  // Solo para MySQL en Docker local (caching_sha2_password sin TLS). No usar en produccion.
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY === 'true'
});

module.exports = pool;