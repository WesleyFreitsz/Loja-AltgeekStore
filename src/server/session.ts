import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { closeSession, findUserByToken } from "./auth";

const COOKIE = "session";

export async function startSession(session: { token: string; expiresAt: Date }): Promise<void> {
  (await cookies()).set(COOKIE, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: session.expiresAt,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await closeSession(token);
  store.delete(COOKIE);
}

export const getUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? findUserByToken(token) : null;
});

export async function requireUser(returnTo: string) {
  return (await getUser()) ?? redirect(`/login?voltar=${encodeURIComponent(returnTo)}`);
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") notFound();
  return user;
}
