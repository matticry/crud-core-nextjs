import { UserRepository } from "../../domain/user.repository";
import {UserNotFoundError} from "@/modules/users/domain/user.errors";

export class GetUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new UserNotFoundError(id);
    }
    return user;
  }
}