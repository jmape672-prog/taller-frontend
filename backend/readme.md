# My REST API DB

API REST CRUD de usuarios usando `Node.js`, `TypeScript`, `Express` y `PostgreSQL`.

## 1) Instalar paquetes

En la raíz del proyecto:

```bash
npm install
```

## 2) Configurar `DATABASE_URL` en `.env`

Crea o edita el archivo `.env` en la raíz del proyecto y define la conexión:

```env
DATABASE_URL=postgresql://USUARIO:CLAVE@HOST:PUERTO/NOMBRE_BD?sslmode=require
PORT=3000
```

Ejemplo:

```env
DATABASE_URL=postgresql://postgres:123456@localhost:5432/my_rest_api_db
PORT=3000
```

Notas:

- `DATABASE_URL` es obligatoria.
- El proyecto usa `ssl` en la conexión a PostgreSQL (útil para Neon y servicios cloud).

## 3) Cómo ejecutarlo

Modo desarrollo (recomendado):

```bash
npm run dev
```

Compilar a `dist`:

```bash
npm run build
```

Ejecutar versión compilada:

```bash
npm start
```

Probar conexión a base de datos:

```bash
npm run db:test
```

## 4) Endpoints

Base URL local: `http://localhost:3000`

### `GET /users`

- Descripción: obtiene todos los usuarios.
- Respuesta exitosa: `200 OK`

### `GET /users/:id`

- Descripción: obtiene un usuario por ID.
- Parámetros: `id` (number)
- Respuesta exitosa: `200 OK`
- Errores:
- `400 Bad Request` si el `id` no es numérico.
- `404 Not Found` si el usuario no existe.

### `POST /users`

- Descripción: crea un usuario.
- Body (JSON):

```json
{
  "name": "Juan Perez",
  "phone": "3001234567"
}
```

- Respuesta exitosa: `201 Created`
- Errores:
- `400 Bad Request` si faltan `name` o `phone`.

### `PUT /users/:id`

- Descripción: actualiza completamente un usuario.
- Parámetros: `id` (number)
- Body (JSON):

```json
{
  "name": "Juan Actualizado",
  "phone": "3007654321"
}
```

- Respuesta exitosa: `200 OK`
- Errores:
- `400 Bad Request` si el `id` no es numérico o faltan campos.
- `404 Not Found` si el usuario no existe.

### `PATCH /users/:id`

- Descripción: actualiza parcialmente un usuario.
- Parámetros: `id` (number)
- Body (JSON) con al menos un campo:

```json
{
  "phone": "3110001122"
}
```

- Respuesta exitosa: `200 OK`
- Errores:
- `400 Bad Request` si el `id` no es numérico o no se envía ningún campo.
- `404 Not Found` si el usuario no existe.

### `DELETE /users/:id`

- Descripción: elimina un usuario por ID.
- Parámetros: `id` (number)
- Respuesta exitosa: `204 No Content`
- Errores:
- `400 Bad Request` si el `id` no es numérico.
- `404 Not Found` si el usuario no existe.

## 5) Observaciones de la colecci�n de Postman

- Archivo: `UAN.postman_collection.json`.
- El JSON de la colecci�n ya est� incluido en este proyecto y debe importarse en Postman (Import -> File -> UAN.postman_collection.json).
- La colecci�n usa URL fija: `http://localhost:3000` (no usa variable `baseUrl`).
- Para requests con ID, la colecci�n usa el valor fijo `1` en la ruta.
- Si deseas probar otro usuario, cambia manualmente el `1` en cada endpoint por el ID requerido.

