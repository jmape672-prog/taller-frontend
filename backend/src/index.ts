// src/index.ts
import express from "express";
import cors from "cors";
import { Request, Response } from "express";
import { testConnection, initializeTables } from "./config/database";
import { UserService } from "./services/userService";
import { CreateUserRequest, UpdateUserRequest } from "./models/user";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsear JSON en las peticiones
const corsOptions: cors.CorsOptions = {
  origin: ["http://localhost:5173", "http://localhost:3000"],
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
};

app.use(cors(corsOptions));
app.use(express.json());

// --- ENDPOINTS CRUD ---

// 1. GET /users - Obtener todos los usuarios
app.get("/users", async (req: Request, res: Response) => {
  try {
    const users = await UserService.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

// 2. GET /users/:id - Obtener un usuario por ID
app.get("/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      res.status(400).json({ message: "ID debe ser un número válido." });
      return;
    }

    const user = await UserService.getUserById(userId);

    if (!user) {
      res.status(404).json({ message: "Usuario no encontrado." });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Error al obtener usuario:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

// 3. POST /users - Crear un nuevo usuario
app.post("/users", async (req: Request, res: Response) => {
  try {
    const { name, phone }: CreateUserRequest = req.body;

    if (!name || !phone) {
      res.status(400).json({ message: "Nombre y teléfono son requeridos." });
      return;
    }

    const newUser = await UserService.createUser({ name, phone });
    res.status(201).json(newUser);
  } catch (error) {
    console.error("Error al crear usuario:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

// 4. PUT /users/:id - Actualizar un usuario completamente por ID
app.put("/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, phone }: CreateUserRequest = req.body;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      res.status(400).json({ message: "ID debe ser un número válido." });
      return;
    }

    if (!name || !phone) {
      res.status(400).json({
        message: "Nombre y teléfono son requeridos para la actualización completa.",
      });
      return;
    }

    const updatedUser = await UserService.updateUser(userId, { name, phone });

    if (!updatedUser) {
      res.status(404).json({ message: "Usuario no encontrado." });
      return;
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

// 4.1. PATCH /users/:id - Actualizar parcialmente un usuario por ID
app.patch("/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, phone }: UpdateUserRequest = req.body;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      res.status(400).json({ message: "ID debe ser un número válido." });
      return;
    }

    if (name === undefined && phone === undefined) {
      res.status(400).json({
        message:
          "Al menos un campo (name o phone) debe ser proporcionado para la actualización parcial.",
      });
      return;
    }

    const updatedUser = await UserService.patchUser(userId, { name, phone });

    if (!updatedUser) {
      res.status(404).json({ message: "Usuario no encontrado." });
      return;
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error al actualizar parcialmente usuario:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

// 5. DELETE /users/:id - Eliminar un usuario por ID
app.delete("/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      res.status(400).json({ message: "ID debe ser un número válido." });
      return;
    }

    const deleted = await UserService.deleteUser(userId);

    if (!deleted) {
      res.status(404).json({ message: "Usuario no encontrado." });
      return;
    }

    res.status(204).send();
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

// Inicializar la aplicación
const initializeApp = async () => {
  try {
    await testConnection();
    await initializeTables();

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
      console.log("Base de datos conectada correctamente");
    });
  } catch (error) {
    console.error("Error al inicializar la aplicación:", error);
    process.exit(1);
  }
};

initializeApp();