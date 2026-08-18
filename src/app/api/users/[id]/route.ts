import { PrismaUserRepository } from "@/modules/users/infrastructure/prisma-user.repository";
import { CreateUserUseCase } from "@/modules/users/application/use-cases/create-user.use-case";
import { UpdateUserUseCase } from "@/modules/users/application/use-cases/update-user.use-case";
import { GetUserUseCase } from "@/modules/users/application/use-cases/get-user.use-case";
import { DeleteUserUseCase } from "@/modules/users/application/use-cases/delete-user.use-case";
import { ListUsersUseCase } from "@/modules/users/application/use-cases/list-users.use-case";
import { UserController } from "@/modules/users/presentation/user.controller";
import { handleApiError } from "@/shared/http/handle-api-error";
import { authValidate } from "@/shared/infrastructure/middleware/auth.middleware";
import { NextResponse } from "next/server";

const repository = new PrismaUserRepository();
const createUserUseCase = new CreateUserUseCase(repository);
const updateUserUseCase = new UpdateUserUseCase(repository);
const getUserUseCase = new GetUserUseCase(repository);
const deleteUserUseCase = new DeleteUserUseCase(repository);
const listUsersUseCase = new ListUsersUseCase(repository);
const controller = new UserController(
    createUserUseCase,
    updateUserUseCase,
    getUserUseCase,
    listUsersUseCase,
    deleteUserUseCase
);

/**
 * Helper para verificar si la respuesta es un error de autenticación.
 * Retorna true si el response es un NextResponse con status 401.
 * Usa verificación doble para evitar errors de tipo en tiempo de ejecución.
 */
function isAuthError(response: any): boolean {
  try {
    return response && typeof response === 'object' && 
           'status' in response && 
           response.status === 401 && 
           typeof response.json === 'function';
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    return await controller.create(req);
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * PUT /api/users/[id]
 * PRIMERO: Validar autenticación obligatoria.
 * SIM: Si hay error de auth, retornarlo inmediatamente y NO ejecutar controller.
 */
export async function PUT(req: Request) {
  const validation = await authValidate(req);
  
  // Verificar si validation es un NextResponse (error de autenticación)
  if (isAuthError(validation)) {
    return validation; // Retorna 401 inmediatamente, sin ejecutar controller
  }
  
  // Si pasó la validación, continuar con la operación
  try {
    return await controller.update(req, (validation as { user: any }).user.id);
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * GET /api/users/[id]
 * PRIMERO: Validar autenticación obligatoria.
 * SI: Si hay error de auth, retornarlo inmediatamente.
 */
export async function GET(req: Request) {
  const validation = await authValidate(req);
  
  if (isAuthError(validation)) {
    return validation;
  }
  
  try {
    return await controller.findOne(req, (validation as { user: any }).user.id);
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * DELETE /api/users/[id]
 * PRIMERO: Validar autenticación obligatoria.
 * SI: Si hay error de auth, retornarlo inmediatamente.
 */
export async function DELETE(req: Request) {
  const validation = await authValidate(req);
  
  if (isAuthError(validation)) {
    return validation;
  }
  
  try {
    return await controller.delete(req, (validation as { user: any }).user.id);
  } catch (err) {
    return handleApiError(err);
  }
}