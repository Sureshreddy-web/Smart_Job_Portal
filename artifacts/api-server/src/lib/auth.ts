import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";

const SECRET = process.env["SESSION_SECRET"] || "dev-secret-change-me";
const EXPIRES_IN = "1d";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
  }
}

export function signToken(payload: AuthUser): string {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: true, message: "Unauthorized" });
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, SECRET) as AuthUser & { iat: number; exp: number };
    const found = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);
    if (found.length === 0) {
      return res.status(401).json({ error: true, message: "Unauthorized" });
    }
    const u = found[0]!;
    req.user = { id: u.id, email: u.email, name: u.name, role: u.role };
    next();
  } catch {
    return res.status(401).json({ error: true, message: "Invalid or expired token" });
  }
}
