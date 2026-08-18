import { PrismaUserRepository } from "@/modules/users/infrastructure/prisma-user.repository";
import { CreateUserUseCase } from "@/modules/users/application/use-cases/create-user.use-case";
import { UpdateUserUseCase } from "@/modules/users/application/use-cases/update-user.use-case";
import { GetUserUseCase } from "@/modules/users/application/use-cases/get-user.use-case";
import { ListUsersUseCase } from "@/modules/users/application/use-cases/list-users.use-case";
import { UserController } from "@/modules/users/presentation/user.controller";
import { handleApiError } from "@/shared/http/handle-api-error";

const repository = new PrismaUserRepository();
const createUserUseCase = new CreateUserUseCase(repository);
const updateUserUseCase = new UpdateUserUseCase(repository);
const getUserUseCase = new GetUserUseCase(repository);
const listUsersUseCase = new ListUsersUseCase(repository);
const controller = new UserController(createUserUseCase, updateUserUseCase, getUserUseCase, listUsersUseCase);

export async function GET(req: Request) {
  try {
    return await controller.findAll(req);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    return await controller.create(req);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  try {
    return await controller.update(req);
  } catch (err) {
    return handleApiError(err);
  }
}

// export async function DELETE(req: Request) {
//   try {
//     return await controller.delete(req);
//   } catch (err) {
//     return handleApiError(err);
//   }
// }