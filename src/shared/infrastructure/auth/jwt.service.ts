import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "next-core-jwt-secret-change-in-production";
const JWT_EXPIRES_IN = "5m"; // 5 minutos como solicitado

export interface TokenPayload {
  id: string;
  email: string;
}

export class JwtService {
  static generateToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  static verifyToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
      return decoded;
    } catch {
      return null;
    }
  }
}