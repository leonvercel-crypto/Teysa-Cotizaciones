import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { Rol } from "@/generated/prisma/client";

const COOKIE_NAME = "teysa_session";

export type SessionUser = {
  id: string;
  username: string;
  rol: Rol;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET no está configurada");
  }
  return new TextEncoder().encode(secret);
}

export async function login(
  username: string,
  password: string
): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    return { ok: false, error: "Usuario o contraseña incorrectos" };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return { ok: false, error: "Usuario o contraseña incorrectos" };
  }

  const session: SessionUser = {
    id: user.id,
    username: user.username,
    rol: user.rol,
  };

  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { ok: true, user: session };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      id: payload.id as string,
      username: payload.username as string,
      rol: payload.rol as Rol,
    };
  } catch {
    return null;
  }
}

export function dashboardForRole(rol: Rol): string {
  switch (rol) {
    case "VENTAS":
      return "/ventas";
    case "COMPRAS":
      return "/compras";
    case "MATERIALES":
      return "/materiales";
    default:
      return "/login";
  }
}

export async function requireRole(roles: Rol[]): Promise<SessionUser> {
  const session = await getSession();
  if (!session || !roles.includes(session.rol)) {
    throw new Error("No autorizado");
  }
  return session;
}
