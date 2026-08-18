import { AppError } from "@/shared/errors/app-error";

export class UserNotFoundError extends AppError {
  constructor(id: string) {
    super(`User with id "${id}" not found`, 404);
  }
}

export class UserAlreadyExistsError extends AppError {
  constructor(email?: string, dni?: string) {
    const identifier = email ? `email "${email}"` : `dni "${dni}"`;
    super(`User with ${identifier} already exists`, 409);
  }
}
export class InvalidUserDataError extends AppError {
  constructor(message: string) {
    super(message, 422);
  }
}