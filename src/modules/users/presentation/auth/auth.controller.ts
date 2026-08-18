import { apiResponse } from "@/shared/http/api-response";
import { JwtService } from "@/shared/infrastructure/auth/jwt.service";
import { PrismaUserRepository } from "@/modules/users/infrastructure/prisma-user.repository";

export class AuthController {
  private readonly userRepository: PrismaUserRepository;

  constructor() {
    this.userRepository = new PrismaUserRepository();
  }

  async login(req: Request) {
    try {
      const { email, password } = await req.json();

      if (!email || !password) {
        return apiResponse.error("Email and password required", 400);
      }

      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        return apiResponse.error("Invalid credentials", 401);
      }

      // Comparar contraseña (en producción usar bcrypt)
      const passwordValid = password === user.password;
      if (!passwordValid) {
        return apiResponse.error("Invalid credentials", 401);
      }

      // Generar token JWT que expira en 5 minutos
      const token = JwtService.generateToken({
        id: user.id,
        email: user.email,
      });

      return apiResponse.success({ token }, 200);
    } catch (err) {
      throw err;
    }
  }
}