import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();

function normalizeInput(s: string) {
  // remove unicode whitespace + zero-width chars often introduced by copy/paste/autofill
  return s
    .replace(/[\s\u200B-\u200D\uFEFF]/g, "")
    .trim();
}

const zTrim = () => z.string().trim();

const zEmail = () =>
  z
    .string()
    .transform((s) => normalizeInput(s).toLowerCase())
    .pipe(z.string().email());

const RegisterSchema = z.object({
  email: zEmail(),
  password: zTrim().min(6),
  name: zTrim().min(1)
});

router.post("/register", async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const { email, password, name } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ message: "Email already registered" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, password: hashed, name } });

  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ message: "JWT_SECRET not configured" });
  const token = jwt.sign({ userId: user.id }, secret, { expiresIn: "7d" });

  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      aiUsage: user.aiUsage,
      totalSolved: user.totalSolved,
      easySolved: user.easySolved,
      mediumSolved: user.mediumSolved,
      hardSolved: user.hardSolved
    }
  });
});

const LoginSchema = z.object({
  email: zEmail(),
  password: zTrim().min(1)
});

router.post("/login", async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ message: "JWT_SECRET not configured" });
  const token = jwt.sign({ userId: user.id }, secret, { expiresIn: "7d" });

  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      aiUsage: user.aiUsage,
      totalSolved: user.totalSolved,
      easySolved: user.easySolved,
      mediumSolved: user.mediumSolved,
      hardSolved: user.hardSolved
    }
  });
});

router.get("/me", authMiddleware, async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      aiUsage: true,
      totalSolved: true,
      easySolved: true,
      mediumSolved: true,
      hardSolved: true
    }
  });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

const UpdateMeSchema = z.object({
  name: zTrim().min(1)
});

router.put("/me", authMiddleware, async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const parsed = UpdateMeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { name: parsed.data.name },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      aiUsage: true,
      totalSolved: true,
      easySolved: true,
      mediumSolved: true,
      hardSolved: true
    }
  });
  res.json(updated);
});

export default router;

