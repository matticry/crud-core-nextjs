import { JwtService } from "@/shared/infrastructure/auth/jwt.service";
import { handleApiError } from "@/shared/http/handle-api-error";
import { AuthController } from "@/modules/users/presentation/auth/auth.controller";

const authController = new AuthController();

export async function POST(req: Request) {
  try {
    return await authController.login(req);
  } catch (err) {
    return handleApiError(err);
  }
}