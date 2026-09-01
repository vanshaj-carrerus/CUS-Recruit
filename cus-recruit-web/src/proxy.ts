import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

const PUBLIC_PATHS = [
  "/",
  "/privacy",
  "/login",
  "/forgot-password",
  "/verify-email",
  "/admin/login",
  "/accept-invite",
  "/careers",
];

function isPublicPath(pathname: string) {
  if (PUBLIC_PATHS.some((path) => pathname === path)) return true;
  if (pathname.startsWith("/careers/")) return true;
  if (pathname.startsWith("/interview/")) return true;
  if (pathname.startsWith("/api/jobs/apply")) return true;
  if (pathname.startsWith("/api/upload-url")) return true;
  if (pathname.startsWith("/api/zoom/interview/")) return true;
  if (pathname.startsWith("/api/auth/accept-invite")) return true;
  if (pathname.startsWith("/api/auth/set-password")) return true;
  if (pathname.startsWith("/api/auth/send-verification")) return true;
  if (pathname.startsWith("/api/auth/verify-code")) return true;
  if (pathname.startsWith("/api/admin/login")) return true;
  if (pathname.startsWith("/api/auth/login")) return true;
  return false;
}

function isCompanySession(
  session: Awaited<ReturnType<typeof verifySessionToken>>,
) {
  return Boolean(
    session &&
      (session.role === "tenant_admin" || session.role === "employee") &&
      session.tenantId,
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (pathname === "/login") {
    if (session?.role === "platform_admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (isCompanySession(session)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next({ request });
  }

  if (pathname === "/admin/login") {
    if (session?.role === "platform_admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next({ request });
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next({ request });
  }

  if (pathname.startsWith("/admin")) {
    if (!session || session.role !== "platform_admin") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  
    return NextResponse.next({ request });
  }

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    if (session.role === "platform_admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    if (!session.tenantId) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next({ request });
  }

  if (pathname.startsWith("/api/admin")) {
    if (!session || session.role !== "platform_admin") {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    return NextResponse.next({ request });
  }

  if (pathname.startsWith("/api/")) {
    if (
      pathname.startsWith("/api/auth/me") ||
      pathname.startsWith("/api/auth/login") ||
      pathname.startsWith("/api/auth/accept-invite") ||
      pathname.startsWith("/api/auth/set-password") ||
      pathname.startsWith("/api/auth/send-verification") ||
      pathname.startsWith("/api/auth/verify-code")
    ) {
      return NextResponse.next({ request });
    }

    if (pathname.startsWith("/api/jobs/apply")) {
      return NextResponse.next({ request });
    }

    if (pathname.startsWith("/api/zoom/interview/")) {
      return NextResponse.next({ request });
    }

    if (!session) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    if (
      session.role !== "tenant_admin" &&
      session.role !== "employee" &&
      session.role !== "platform_admin"
    ) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    return NextResponse.next({ request });
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads).*)"],
};
