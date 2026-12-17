import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const email = "test@scholorflow.local";
const name = "Test User";
const password = "Test123456";

const hashed = await bcrypt.hash(password, 10);
const existing = await prisma.user.findUnique({ where: { email } });

if (existing) {
  await prisma.user.update({ where: { email }, data: { name, password: hashed } });
  // eslint-disable-next-line no-console
  console.log("UPDATED", { email, password });
} else {
  await prisma.user.create({ data: { email, name, password: hashed } });
  // eslint-disable-next-line no-console
  console.log("CREATED", { email, password });
}

await prisma.$disconnect();

