import { UserRepository } from "../../domain/user.repository";
import { CreateUserDto } from "../dto/create-user.dto";
import { UserAlreadyExistsError } from "../../domain/user.errors";

export class CreateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: CreateUserDto) {
    const existingByEmail = await this.userRepository.findByEmail(dto.email);
    if (existingByEmail) {
      throw new UserAlreadyExistsError(dto.email);
    }
    const existingByDni = await this.userRepository.findByDni(dto.dni);
    if (existingByDni) {
      throw new UserAlreadyExistsError();
    }
    return this.userRepository.create({
      name: dto.name,
      lastname: dto.lastname,
      dni: dto.dni,
      email: dto.email,
      password: dto.password,
      status: true,
    });
  }
}