
export const swaggerDocs = {
  openapi: "3.0.0",
  info: {
    title: "Backload API",
    version: "1.0.0",
    description: "API de Backload - Backend Next.js con Repository Pattern",
    contact: {
      name: "Backload API",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Desarrollo local",
    },
  ],
  paths: {
    "/api/users": {
      get: {
        summary: "Listar todos los usuarios",
        tags: ["Users"],
        responses: {
          "200": {
            description: "Lista de usuarios retornada exitosamente",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/User",
                  },
                },
              },
            },
          },
          "400": { description: "Solicitud inválida" },
          "401": { description: "No autorizado" },
          "500": { description: "Error interno del servidor" },
        },
      },
      post: {
        summary: "Crear un nuevo usuario",
        tags: ["Users"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "lastname", "dni", "email", "password"],
                properties: {
                  name: { type: "string", minLength: 2, description: "Nombre del usuario" },
                  lastname: { type: "string", minLength: 2, description: "Apellido del usuario" },
                  dni: { type: "string", minLength: 5, maxLength: 20, description: "DNI del usuario" },
                  email: { type: "string", format: "email", description: "Email del usuario" },
                  password: { type: "string", minLength: 6, description: "Contraseña del usuario" },
                  status: { type: "boolean", description: "Estado del usuario" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Usuario creado exitosamente",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/User",
                },
              },
            },
          },
          "409": { description: "El usuario con ese email o DNI ya existe" },
          "422": { description: "Datos de usuario inválidos" },
        },
      },
    },
    "/api/users/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID del usuario",
          schema: { type: "string" },
        },
      ],
      get: {
        summary: "Obtener un usuario por ID",
        tags: ["Users"],
        responses: {
          "200": {
            description: "Usuario encontrado",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/User",
                },
              },
            },
          },
          "404": { description: "Usuario no encontrado" },
        },
      },
      put: {
        summary: "Actualizar un usuario",
        tags: ["Users"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", minLength: 2, description: "Nombre del usuario" },
                  lastname: { type: "string", minLength: 2, description: "Apellido del usuario" },
                  dni: { type: "string", minLength: 5, maxLength: 20, description: "DNI del usuario" },
                  email: { type: "string", format: "email", description: "Email del usuario" },
                  password: { type: "string", minLength: 6, description: "Contraseña del usuario" },
                  status: { type: "boolean", description: "Estado del usuario" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Usuario actualizado exitosamente",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/User",
                },
              },
            },
          },
          "404": { description: "Usuario no encontrado" },
          "409": { description: "El usuario con ese email o DNI ya existe" },
        },
      },
      delete: {
        summary: "Eliminar un usuario",
        tags: ["Users"],
        responses: {
          "200": {
            description: "Usuario eliminado exitosamente",
          },
          "404": { description: "Usuario no encontrado" },
        },
      },
    },
  },
  components: {
    schemas: {
      User: {
        type: "object",
        required: ["id", "name", "lastname", "dni", "email", "password", "status"],
        properties: {
          id: { type: "string", format: "uuid", description: "ID único del usuario" },
          name: { type: "string", minLength: 2, description: "Nombre del usuario" },
          lastname: { type: "string", minLength: 2, description: "Apellido del usuario" },
          dni: { type: "string", minLength: 5, maxLength: 20, description: "DNI del usuario" },
          email: { type: "string", format: "email", description: "Email del usuario" },
          password: { type: "string", minLength: 6, description: "Contraseña del usuario" },
          status: { type: "boolean", description: "Estado del usuario (activo/inactivo)" },
        },
      },
    },
  },
};