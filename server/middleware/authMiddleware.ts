import type { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthedRequest, JwtUser } from "../src/types.js";

export function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing Authorization header" });
  }

  const token = header.slice("Bearer ".length);
  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ message: "JWT_SECRET not configured" });

  try {
    const payload = jwt.verify(token, secret) as JwtUser;
    req.user = { userId: payload.userId };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

