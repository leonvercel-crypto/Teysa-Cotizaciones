import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "teysa_session";

const roleHome: Record<string, string> = {
  VENTAS: "/ventas",
  COMPRAS: "/compras",
  MATERIALES: "/materiales",
};

async function getPayload(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );
    return payload as { id: string; username: string; rol: string };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await getPayload(request);

  if (pathname === "/login" || pathname === "/") {
    if (session) {
      const home = roleHome[session.rol] ?? "/login";
      return NextResponse.redirect(new URL(home, request.url));
    }
    if (pathname === "/") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  const protectedPrefixes = ["/ventas", "/compras", "/materiales"];
  const isProtected = protectedPrefixes.some((p) => pathname.startsWith(p));

  if (!isProtected) {
    return NextResponse.next();
  }

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname.startsWith("/ventas") && session.rol !== "VENTAS") {
    return NextResponse.redirect(new URL(roleHome[session.rol] ?? "/login", request.url));
  }
  if (pathname.startsWith("/compras") && session.rol !== "COMPRAS") {
    return NextResponse.redirect(new URL(roleHome[session.rol] ?? "/login", request.url));
  }
  if (pathname.startsWith("/materiales") && session.rol !== "MATERIALES") {
    return NextResponse.redirect(new URL(roleHome[session.rol] ?? "/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/ventas/:path*", "/compras/:path*", "/materiales/:path*"],
};
