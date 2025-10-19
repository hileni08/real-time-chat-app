import type { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface UserTokenPayload extends JwtPayload {
      userId: string;
      email: string;
      isAdmin?: boolean;
    }

    interface Request {
      user?: UserTokenPayload;
    }
  }
}

export {};
