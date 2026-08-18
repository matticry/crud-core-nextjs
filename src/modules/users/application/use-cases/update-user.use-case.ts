import { UserRepository } from "../../domain/user.repository";
import { UpdateUserDto } from "../dto/update-user.dto";
import { UserNotFoundError } from "../../domain/user.errors";
import { UserAlreadyExistsError } from "../../domain/user.errors";

export class UpdateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string, dto: UpdateUserDto) {
    const existing = await this.userRepository.findById(id);
    if (!existing) {
      throw new UserNotFoundError(id);
    }

    const existingByEmail = await this.userRepository.findByEmail(<string>dto.email);
    if (existingByEmail && existingByEmail.id !== id) {
      throw new UserAlreadyExistsError();
    }

    const existingByDni = await this.userRepository.findByDni(<string>dto.dni);
    if (existingByDni && existingByDni.id !== id) {
      throw new UserAlreadyExistsError();
    }

    return this.userRepository.update(id, dto);
  }
}