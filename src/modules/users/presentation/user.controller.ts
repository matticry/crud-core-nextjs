import { apiResponse } from "@/shared/http/api-response";
import { createUserSchema } from "../application/validators/user.schema";
import { CreateUserUseCase } from "../application/use-cases/create-user.use-case";
import { UpdateUserUseCase } from "../application/use-cases/update-user.use-case";
import { GetUserUseCase } from "../application/use-cases/get-user.use-case";
import { ListUsersUseCase } from "../application/use-cases/list-users.use-case";
import { DeleteUserUseCase } from "../application/use-cases/delete-user.use-case";
import { UpdateUserDto } from "../application/dto/update-user.dto";
import { UserNotFoundError } from "../domain/user.errors";

export class UserController {
  constructor(
      private readonly createUserUseCase: CreateUserUseCase,
      private readonly updateUserUseCase: UpdateUserUseCase,
      private readonly getUserUseCase: GetUserUseCase,
      private readonly listUsersUseCase: ListUsersUseCase,
      private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  async create(req: Request) {
    const body = await req.json();
    const dto = createUserSchema.parse(body);
    const user = await this.createUserUseCase.execute(dto);
    return apiResponse.success(user, 201);
  }

  async update(req: Request, id: string) {
    const body = await req.json();
    const dto: UpdateUserDto = {
      name: body.name,
      lastname: body.lastname,
      dni: body.dni,
      email: body.email,
      password: body.password,
      status: body.status,
    };
    const user = await this.updateUserUseCase.execute(id, dto);
    if (!user) {
      throw new UserNotFoundError(id);
    }
    return apiResponse.success(user, 200);
  }

  async findOne(req: Request, id: string) {
    const user = await this.getUserUseCase.execute(id);
    if (!user) {
      throw new UserNotFoundError(id);
    }
    return apiResponse.success(user, 200);
  }

  async findAll(req: Request) {
    const users = await this.listUsersUseCase.execute();
    return apiResponse.success(users, 200);
  }

  async delete(req: Request, id: string) {
    const user = await this.deleteUserUseCase.execute(id);
    return apiResponse.success(user, 200);
  }
}