// src/config/database.ts
import { Pool } from "pg";
import dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config();

// Configuración del pool de conexiones
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Necesario para Neon
  },
});

// Función para probar la conexión
export const testConnection = async (): Promise<void> => {
  try {
    const client = await pool.connect();
    console.log("Conexión exitosa");
    client.release();
  } catch (error) {
    console.error("Error al conectar:", error);
    process.exit(1);
  }
};

// Función para inicializar las tablas
export const initializeTables = async (): Promise<void> => {
  try {
    const client = await pool.connect();

    // Crear tabla users si no existe
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("Tablas inicializadas correctamente");
    client.release();
  } catch (error) {
    console.error("Error al inicializar las tablas:", error);
    throw error;
  }
};

export default pool;
