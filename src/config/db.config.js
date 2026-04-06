import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

// Si estamos en un entorno gestionado (por ejemplo Render), es habitual
// recibir la conexión completa en la variable `DATABASE_URL`.
// pg admite `connectionString` y un objeto `ssl`.
const connectionString = process.env.DATABASE_URL || null

const poolConfig = connectionString
  ? {
      connectionString,
      // En entornos cloud algunas CA son auto-firmadas; esto evita errores
      // al conectar con SSL. Es seguro en este contexto gestionado, y si
      // prefieres validarlo, cambia a `{ rejectUnauthorized: true }`.
      ssl: { rejectUnauthorized: false },
    }
  : {
      host:     process.env.DB_HOST     || 'localhost',
      port:     Number(process.env.DB_PORT) || 5432,
      user:     process.env.DB_USER     || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME     || 'etl_financiero',
    }

export const pool = new Pool(poolConfig)

pool.on('error', (err) => {
  console.error('[DB] Error inesperado en el pool de conexiones:', err.message)
})

// Alias semántico: los módulos pueden importar `db` en lugar de `pool`
export const db = pool
