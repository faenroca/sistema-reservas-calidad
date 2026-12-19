import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || "admin",
  password: process.env.DB_PASSWORD || "admin_password_123",
  database: process.env.DB_NAME || "reservas_db",
});

export async function initDb(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS medicos (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(120) NOT NULL,
      especialidad VARCHAR(100) NOT NULL,
      cupos_disponibles INT NOT NULL CHECK (cupos_disponibles >= 0)
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS reservas (
      id SERIAL PRIMARY KEY,
      paciente_dni CHAR(8) NOT NULL,
      medico_id INT NOT NULL REFERENCES medicos(id),
      fecha DATE NOT NULL,
      estado VARCHAR(20) NOT NULL DEFAULT 'CONFIRMADA',
      creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}