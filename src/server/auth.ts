import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "./db";
import { AppError, isUniqueViolation } from "./errors";

const scryptAsync = promisify<string, Buffer, number, { N: number; r: number; p: number }, Buffer>(scrypt);
const SCRYPT = { N: 2 ** 14, r: 8, p: 5 };
const KEY_LENGTH = 32;

const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_EMAIL = 5;
const MAX_ATTEMPTS_PER_IP = 20;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH, SCRYPT);
  return `${salt.toString("base64")}$${key.toString("base64")}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split("$").map((part) => Buffer.from(part, "base64"));
  return timingSafeEqual(key, await scryptAsync(password, salt, KEY_LENGTH, SCRYPT));
}

const unknownUserHash = `${Buffer.alloc(16).toString("base64")}$${Buffer.alloc(KEY_LENGTH).toString("base64")}`;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

async function openSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await prisma.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });
  await prisma.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  return { token, expiresAt };
}

export async function closeSession(token: string): Promise<void> {
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}

export async function findUserByToken(token: string) {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { user: { select: { id: true, name: true, email: true, role: true } } },
  });
  return session?.user ?? null;
}

export async function signUp(input: { name: string; email: string; password: string }) {
  const { name, email } = input;
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(input.password) },
    });
    return await openSession(user.id);
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError("Este e-mail já tem conta. Entre com ele.");
    throw error;
  }
}

async function registerAttempt(key: string, limit: number): Promise<void> {
  const since = new Date(Date.now() - ATTEMPT_WINDOW_MS);
  await prisma.loginAttempt.deleteMany({ where: { key, createdAt: { lt: since } } });
  await prisma.loginAttempt.create({ data: { key } });
  if ((await prisma.loginAttempt.count({ where: { key } })) > limit) {
    throw new AppError("Muitas tentativas seguidas. Espere 15 minutos e tente de novo.");
  }
}

export async function logIn(input: { email: string; password: string }, ip: string) {
  const emailKey = `email:${input.email}`;
  await registerAttempt(`ip:${ip}`, MAX_ATTEMPTS_PER_IP);
  await registerAttempt(emailKey, MAX_ATTEMPTS_PER_EMAIL);
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const matches = await verifyPassword(input.password, user?.passwordHash ?? unknownUserHash);
  if (!user || !matches) throw new AppError("E-mail ou senha não conferem.");
  await prisma.loginAttempt.deleteMany({ where: { key: emailKey } });
  return openSession(user.id);
}
