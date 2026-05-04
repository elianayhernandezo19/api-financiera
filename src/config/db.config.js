import pg from 'pg'
import dotenv from 'dotenv'
import dns from 'node:dns'

// En Windows, getaddrinfo a veces falla intermitentemente cuando un host
// tiene solo IPv4. Forzar ipv4first hace que Node consulte A antes de AAAA
// y evita ENOTFOUND falsos positivos en redes domesticas / corporativas.
dns.setDefaultResultOrder('ipv4first')

dotenv.config({ override: true })

const { Pool } = pg

// Si DB_SSL=require (caso AWS RDS / Supabase) habilitamos TLS sin verificar el CA
// para no tener que descargar el bundle rds-combined-ca-bundle.pem en clase.
// Para produccion real: { rejectUnauthorized: true, ca: fs.readFileSync(...) }
const sslConfig =
  (process.env.DB_SSL || '').toLowerCase() === 'require'
    ? { rejectUnauthorized: false }
    : false

export const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     Number(process.env.DB_PORT) || 5432,
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'etl_financiero',
  ssl:      sslConfig,
})

pool.on('error', (err) => {
  console.error('[DB] Error inesperado en el pool de conexiones:', err.message)
})

export const db = pool
