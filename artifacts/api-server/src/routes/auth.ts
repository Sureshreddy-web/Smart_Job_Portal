import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken } from "../lib/auth";

const router: IRouter = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(150),
  password: z.string().min(6).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/auth/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: true, message: "Invalid input", fields: parsed.error.flatten().fieldErrors });
  }
  const { name, email, password } = parsed.data;
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return res.status(409).json({ error: true, message: "Email already registered" });
  }
  const hash = await bcrypt.hash(password, 10);
  const inserted = await db.insert(users).values({ name, email, password: hash, role: "USER" }).returning();
  const u = inserted[0]!;
  const token = signToken({ id: u.id, email: u.email, name: u.name, role: u.role });
  res.json({ token, userId: u.id, name: u.name, email: u.email, role: u.role });
});

router.post("/auth/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: true, message: "Invalid input" });
  }
  const { email, password } = parsed.data;
  const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (found.length === 0) {
    return res.status(401).json({ error: true, message: "Invalid email or password" });
  }
  const u = found[0]!;
  const ok = await bcrypt.compare(password, u.password);
  if (!ok) {
    return res.status(401).json({ error: true, message: "Invalid email or password" });
  }
  const token = signToken({ id: u.id, email: u.email, name: u.name, role: u.role });
  res.json({ token, userId: u.id, name: u.name, email: u.email, role: u.role });
});

export default router;
