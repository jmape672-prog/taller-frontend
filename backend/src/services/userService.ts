// src/services/userService.ts
import pool from "../config/database";
import { User, CreateUserRequest, UpdateUserRequest } from "../models/user";

export class UserService {
  // Obtener todos los usuarios
  static async getAllUsers(): Promise<User[]> {
    const client = await pool.connect();
    try {
      const result = await client.query("SELECT * FROM users ORDER BY id");
      console.log(result.rows);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Obtener un usuario por ID
  static async getUserById(id: number): Promise<User | null> {
    const client = await pool.connect();
    try {
      const result = await client.query("SELECT * FROM users WHERE id = $1", [
        id,
      ]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Crear un nuevo usuario
  static async createUser(userData: CreateUserRequest): Promise<User> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        "INSERT INTO users (name, phone) VALUES ($1, $2) RETURNING *",
        [userData.name, userData.phone]
      );
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  // Actualizar un usuario completamente
  static async updateUser(
    id: number,
    userData: CreateUserRequest
  ): Promise<User | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        "UPDATE users SET name = $1, phone = $2 WHERE id = $3 RETURNING *",
        [userData.name, userData.phone, id]
      );
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Actualizar un usuario parcialmente
  static async patchUser(
    id: number,
    userData: UpdateUserRequest
  ): Promise<User | null> {
    const client = await pool.connect();
    try {
      // Construir la consulta dinámicamente según los campos proporcionados
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (userData.name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        values.push(userData.name);
        paramIndex++;
      }

      if (userData.phone !== undefined) {
        updates.push(`phone = $${paramIndex}`);
        values.push(userData.phone);
        paramIndex++;
      }

      if (updates.length === 0) {
        return null; // No hay campos para actualizar
      }

      values.push(id);

      const query = `UPDATE users SET ${updates.join(
        ", "
      )} WHERE id = $${paramIndex} RETURNING *`;
      const result = await client.query(query, values);

      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Eliminar un usuario
  static async deleteUser(id: number): Promise<boolean> {
    const client = await pool.connect();
    try {
      const result = await client.query("DELETE FROM users WHERE id = $1", [
        id,
      ]);
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }
}
