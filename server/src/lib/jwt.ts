import { sign, verify, type JwtPayload, type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "./env";

export type TokenPayload = {
  userId: string;
  email: string;
  isAdmin?: boolean;
};

export function signToken(payload: TokenPayload, expiresIn: string = "7d"): string {
  const secret: Secret = env.jwtSecret as unknown as Secret;
  const options: SignOptions = { expiresIn } as SignOptions;
  return sign(payload as object, secret, options);
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const secret: Secret = env.jwtSecret as unknown as Secret;
    const decoded = verify(token, secret) as JwtPayload | string;
    if (typeof decoded === "string") return null;
    const maybe = decoded as Partial<TokenPayload>;
    if (typeof maybe.userId === "string" && typeof maybe.email === "string") {
      return { userId: maybe.userId, email: maybe.email, isAdmin: maybe.isAdmin };
    }
    return null;
  } catch {
    return null;
  }
}
