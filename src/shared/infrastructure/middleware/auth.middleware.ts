import { JwtService } from "@/shared/infrastructure/auth/jwt.service";
import { apiResponse } from "@/shared/http/api-response";

/**
 * VALIDACIÓN OBLIGATORIA de token JWT.
 * Retorna un objeto con el usuario si el token es válido,
 * o retorna un Response de error (401) si no hay token o es inválido.
 * 
 * IMPORTANTE: Este middleware SIEMPRE debe ser llamado antes de ejecutar
 * cualquier operación CRUD en los endpoints protegidos.
 */
export async function authValidate(req: Request): Promise<{ user: any; response?: never } | Response> {
  try {
    const authorization = req.headers.get("authorization");

    // 1. Verificar que existe el header Authorization
    if (!authorization) {
      return apiResponse.error("Token no proporcionado", 401);
    }

    // 2. Verificar que tenga el prefijo "Bearer "
    if (!authorization.startsWith("Bearer ")) {
      return apiResponse.error("Formato de token inválido", 401);
    }

    // 3. Extraer el token quitar el prefijo "Bearer "
    const token = authorization.substring("Bearer ".length);

    // 4. Verificar y decodificar el token
    const payload = JwtService.verifyToken(token);

    // 5. Si el payload es null/undefined, el token es inválido o expirado
    if (!payload) {
      return apiResponse.error("Token inválido o expirado", 401);
    }

    // 6. Si todo es correcto, retornar el usuario
    // Usamos un type assertion para indicar que esto SIEMPRE tiene user
    return { user: payload as any };
  } catch (err) {
    // 6. Cualquier error inesperado también retorna 401
    return apiResponse.error("Error interno de autenticación", 500);
  }
}