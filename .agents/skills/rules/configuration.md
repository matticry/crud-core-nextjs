---
name: nextjs-backend-repository-pattern
description: >
  Skill obligatoria para trabajar en este proyecto Next.js usado exclusivamente
  como backend/API (sin frontend). Consultar SIEMPRE antes de crear, modificar
  o revisar cualquier archivo dentro de src/. Aplica en toda tarea relacionada
  a CRUD, endpoints, servicios, validaciones, modelos, repositorios o manejo
  de errores. Este es el ÚNICO archivo de reglas del proyecto — no hay otros
  documentos de referencia.
---

# Backend Next.js — Arquitectura por Capas + Repository Pattern

## 0. Contexto

Proyecto **sin frontend**. Next.js (App Router) se usa solo para exponer
endpoints HTTP en `app/api/**/route.ts`. El consumidor es un frontend externo.

```
src/
├── app/api/                    # Route handlers (entry points, sin lógica)
├── modules/<entidad>/          # Un módulo = una entidad de negocio
│   ├── domain/                 # Tipos, interfaz de repositorio, excepciones
│   ├── application/            # DTOs, Zod schemas, use cases
│   ├── infrastructure/         # Implementación real del repositorio (Prisma)
│   └── presentation/           # Controller
├── shared/
│   ├── infrastructure/database/prisma.client.ts   # Cliente Prisma (YA EXISTE)
│   ├── errors/app-error.ts                         # Clase base AppError (YA EXISTE)
│   ├── http/api-response.ts                        # apiResponse (YA EXISTE)
│   └── http/handle-api-error.ts                    # Traductor error->HTTP (YA EXISTE)
└── middleware.ts                # CORS (YA EXISTE, no tocar salvo necesidad real)
```

**Regla de oro:** antes de crear un archivo, preguntar "¿es una ruta, un caso
de uso, un repositorio o algo compartido?" y ubicarlo en su carpeta. Nunca
lógica de negocio dentro de `app/api`. Nunca duplicar lo que ya existe en
`shared/` — se edita ahí, no se copia localmente.

---

## 1. Flujo obligatorio de una request

```
app/api/.../route.ts  →  Controller  →  Use Case  →  Repository Interface (domain/)
                                                            ↓
                                          Repository Implementation (infrastructure/)
                                                            ↓
                                          prisma.client.ts (shared/)
```

Nunca se salta una capa. Un `route.ts` **jamás** llama a Prisma directamente
ni contiene lógica de negocio (`if` de reglas, validaciones complejas).

### Path parameters — SIEMPRE usar el mecanismo nativo de Next.js

El `id` de un recurso viene de la ruta (`/api/users/{id}`), nunca de query
string (`?id=...`). Se lee con el segundo argumento del handler, **nunca**
parseando `url.pathname` manualmente (frágil: se rompe si cambia la
profundidad de la ruta).

```ts
// app/api/users/[id]/route.ts
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // Next.js 15+: params es una Promise
  // ...
}
```

`GET` (uno) / `PUT` / `DELETE` van en `app/api/users/[id]/route.ts`.
`GET` (lista) / `POST` van en `app/api/users/route.ts`.

---

## 2. Estructura de un módulo (ejemplo: `users`)

```
src/modules/users/
├── domain/
│   ├── user.entity.ts
│   ├── user.repository.ts        # interfaz
│   └── user.errors.ts
├── application/
│   ├── dto/{create,update}-user.dto.ts
│   ├── validators/user.schema.ts # Zod
│   └── use-cases/{create,update,get,list,delete}-user.use-case.ts
├── infrastructure/
│   └── prisma-user.repository.ts
└── presentation/
    └── user.controller.ts
```

| Carpeta            | Responsabilidad                                              | Prohibido aquí                        |
|---------------------|----------------------------------------------------------------|------------------------------------------|
| `domain/`           | Tipos, contratos (interfaces), excepciones                    | Imports de Prisma, Next.js, Zod          |
| `application/`      | Use cases (orquestan reglas), DTOs, validación de formato      | Queries directas a la DB                 |
| `infrastructure/`   | Implementación real del repositorio (Prisma)                   | Lógica de negocio                        |
| `presentation/`     | Controller: parsea request, llama al use case, responde         | Reglas de negocio, queries directas      |
| `app/api/`          | Instancia dependencias, llama al controller                    | Cualquier lógica                         |

---

## 3. Patrón Repository

Interfaz en `domain/`, implementación en `infrastructure/`. Los use cases
dependen **solo de la interfaz** (Dependency Inversion) — nunca tipar un
constructor con `PrismaUserRepository` directamente.

```ts
// domain/user.repository.ts
export interface UserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByDni(dni: string): Promise<User | null>;
  create(data: CreateUserDto): Promise<User>;
  update(id: string, data: UpdateUserDto): Promise<User>;
  delete(id: string): Promise<void>;
}
```

```ts
// infrastructure/prisma-user.repository.ts
import { prisma } from "@/shared/infrastructure/database/prisma.client";
import { UserRepository } from "../domain/user.repository";

export class PrismaUserRepository implements UserRepository {
  // Búsqueda por campo único (id, email, dni con @unique en el schema) -> findUnique
  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }
  // Búsqueda por campo NO único -> findFirst
  // (usar solo si el campo no tiene @unique en schema.prisma)
}
```

**Regla `findUnique` vs `findFirst`:** usar `findUnique` siempre que el campo
tenga `@unique` o sea `@id` en `schema.prisma` (es más rápido y expresa la
intención correcta). `findFirst` solo para campos sin restricción de unicidad.
Si `findUnique` lanza el error `needs at least one of ... arguments`, la causa
casi siempre es que el valor llega `undefined` al método — revisar de dónde
viene el argumento (ruta, body) antes de cambiar el método usado.

```ts
// application/use-cases/create-user.use-case.ts
export class CreateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: CreateUserDto) {
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) throw new UserAlreadyExistsError(dto.email);
    return this.userRepository.create(dto);
  }
}
```

---

## 4. Excepciones — nunca genéricas

**Prohibido** `throw new Error("...")` en cualquier capa de negocio. Siempre
clases custom heredando de `AppError` (`shared/errors/app-error.ts`).

```ts
// domain/user.errors.ts
import { AppError } from "@/shared/errors/app-error";

export class UserNotFoundError extends AppError {
  constructor(id: string) { super(`User with id "${id}" not found`, 404); }
}
export class UserAlreadyExistsError extends AppError {
  constructor(field: "email" | "dni", value: string) {
    super(`User with ${field} "${value}" already exists`, 409);
  }
}
export class InvalidUserDataError extends AppError {
  constructor(message: string) { super(message, 422); }
}
```

- Cada excepción define su propio código HTTP en el `super(...)` — el
  controller nunca decide códigos HTTP a mano.
- Nombrar en inglés, terminando en `Error`.
- Nunca capturar y relanzar un error genérico; dejar que suba y lo traduzca
  `handleApiError`.
- Errores de librerías externas (Prisma, etc.) se capturan únicamente en el
  `catch` del route handler y se pasan a `handleApiError` — nunca se expone
  el error crudo al cliente.

---

## 5. Controller y Route Handler

Controller responde siempre con `apiResponse` (`shared/http/api-response.ts`),
nunca con `NextResponse.json(...)` armado a mano.

```ts
// presentation/user.controller.ts
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async create(req: Request) {
    const dto = createUserSchema.parse(await req.json());
    const user = await this.createUserUseCase.execute(dto);
    return apiResponse.success(user, 201);
  }

  async update(req: Request, id: string) {
    const dto = updateUserSchema.parse(await req.json());
    const user = await this.updateUserUseCase.execute(id, dto);
    return apiResponse.success(user);
  }
}
```

Route handler solo instancia dependencias, llama al controller, delega el
`catch` a `handleApiError` — nunca agrega un `try/catch` con mensaje propio.

```ts
// app/api/users/[id]/route.ts
const repository = new PrismaUserRepository();
const controller = new UserController(
  new CreateUserUseCase(repository),
  new UpdateUserUseCase(repository),
);

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return await controller.update(req, id);
  } catch (err) {
    return handleApiError(err);
  }
}
```

`handleApiError` ya traduce: `AppError` → su `statusCode` propio, `ZodError`
→ `422`, cualquier otro error no controlado → `500` genérico sin filtrar
detalles internos.

---

## 6. Validación con Zod

- Schemas en `application/validators/<entidad>.schema.ts`.
- DTOs inferidos: `type CreateUserDto = z.infer<typeof createUserSchema>`.
- Formato (string, email, largo) → en el schema.
- Reglas de negocio (email duplicado, permisos) → en el use case, lanzando
  excepción custom de `domain/*.errors.ts`.
- Para `update`, usar `.partial()` sobre el schema de create, salvo que el
  negocio exija campos obligatorios específicos:

```ts
export const createUserSchema = z.object({
  name: z.string().min(2),
  lastname: z.string().min(2),
  dni: z.string().min(5).max(20),
  email: z.string().email(),
  password: z.string().min(6),
  status: z.boolean().optional(),
});
export const updateUserSchema = createUserSchema.partial();
export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
```

---

## 7. SOLID

- **S:** un use case = una acción (`create-user.use-case.ts` solo crea).
- **O:** el repositorio se extiende agregando métodos, no rompiendo los existentes.
- **L:** cualquier implementación de `UserRepository` (Prisma, in-memory para
  tests) debe sustituir a otra sin romper el use case.
- **I:** si crece demasiado, separar en interfaces chicas (`UserReadRepository`
  / `UserWriteRepository`).
- **D:** use cases y controllers dependen de la interfaz, nunca de
  `PrismaUserRepository` en su tipado.

---

## 8. Naming conventions

| Elemento    | Convención                          | Ejemplo                    |
|-------------|--------------------------------------|------------------------------|
| Archivos    | `kebab-case.ts`                      | `create-user.use-case.ts`    |
| Clases      | `PascalCase`                         | `CreateUserUseCase`          |
| Interfaces  | `PascalCase` sin prefijo `I`         | `UserRepository`             |
| Excepciones | `PascalCase` + sufijo `Error`        | `UserNotFoundError`          |
| Variables   | `camelCase`                          | `existingUser`               |
| Rutas       | Path param, no query string          | `app/api/users/[id]/route.ts`|

---

## 9. Reutilizar siempre (nunca recrear)

| Necesito...                    | Ya existe en...                                     |
|----------------------------------|--------------------------------------------------------|
| Responder un endpoint            | `@/shared/http/api-response` → `apiResponse`            |
| Manejar error en el route handler| `@/shared/http/handle-api-error` → `handleApiError`     |
| Clase base de excepción          | `@/shared/errors/app-error` → `AppError`                |
| Cliente de base de datos         | `@/shared/infrastructure/database/prisma.client`        |
| CORS                             | `src/middleware.ts`                                     |

---

## 10. Referencia rápida de rutas HTTP

| Método | URL                  | ID en          | Body      |
|--------|----------------------|-----------------|-----------|
| POST   | `/api/users`          | —               | Required  |
| GET    | `/api/users`          | —               | —         |
| GET    | `/api/users/[id]`     | Ruta (`params`) | —         |
| PUT    | `/api/users/[id]`     | Ruta (`params`) | Required  |
| DELETE | `/api/users/[id]`     | Ruta (`params`) | —         |

---

## 11. Checklist antes de dar por terminado un CRUD

- [ ] Estructura `domain/application/infrastructure/presentation` respetada
- [ ] Interfaz del repositorio en `domain/`
- [ ] Implementación Prisma solo en `infrastructure/`, usando `prisma.client.ts` compartido
- [ ] `findUnique` para campos `@unique`/`@id`, `findFirst` solo para el resto
- [ ] Cada operación CRUD tiene su propio use case
- [ ] Errores son clases custom (`extends AppError`), nunca `Error` genérico
- [ ] Controller responde con `apiResponse.success/error`, nunca `NextResponse.json` a mano
- [ ] Route handler solo instancia dependencias y delega el catch a `handleApiError`
- [ ] El `id` viene de `params` (path), nunca de query string ni de parsear `url.pathname` a mano
- [ ] Zod schema para el input, DTO inferido de él
- [ ] Use case testeable con repositorio in-memory (sin Prisma real)