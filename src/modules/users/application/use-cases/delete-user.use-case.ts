import { UserRepository } from "../../domain/user.repository";
import { UserNotFoundError } from "../../domain/user.errors";

export class DeleteUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string) {
    const existing = await this.userRepository.findById(id);
    if (!existing) {
      throw new UserNotFoundError(id);
    }
    return this.userRepository.delete(id);
  }
}