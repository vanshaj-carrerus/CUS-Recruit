import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/user";

const SALT_ROUNDS = 12;

export async function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export function generateInviteToken() {
  return randomBytes(32).toString("hex");
}

export async function upsertPlatformAdmin(
  email: string,
  password: string,
  name = "Platform Admin",
) {
  await connectToDatabase();

  const normalizedEmail = email.toLowerCase();
  const passwordHash = await hashPassword(password);

  const existing = await UserModel.findOne({
    email: normalizedEmail,
    role: "platform_admin",
  });

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.status = "active";
    existing.name = name;
    existing.emailVerified = true;
    await existing.save();
    return existing;
  }

  return UserModel.create({
    email: normalizedEmail,
    name,
    passwordHash,
    role: "platform_admin",
    status: "active",
    emailVerified: true,
  });
}

export async function ensurePlatformAdmin() {
  const email = process.env.PLATFORM_ADMIN_EMAIL ?? "admin@cusrecruit.com";
  const password = process.env.PLATFORM_ADMIN_PASSWORD ?? "Admin@12345";

  return upsertPlatformAdmin(email, password);
}
