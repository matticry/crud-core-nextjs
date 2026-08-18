# Reglas de arquitectura de este proyecto

Este proyecto es un backend puro construido con Next.js (App Router usado
solo como capa de rutas API). Sigue patrón Repository, Clean Code y SOLID.

Ver la skill completa en este mismo repositorio (o pedir al agente que la
recuerde) antes de crear cualquier archivo nuevo dentro de src/modules.

Flujo obligatorio:
Route (app/api) -> Controller -> Use Case -> Repository Interface -> Repository Implementation -> Prisma

No se permite lógica de negocio dentro de app/api/**/route.ts.
No se permite acceso directo a Prisma fuera de src/modules/*/infrastructure.
