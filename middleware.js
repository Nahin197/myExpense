import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "spendwise_secure_jwt_secret_key_change_in_production_32_bytes_min"
);

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("spendwise_session")?.value;

  let isAuthenticated = false;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      if (payload?.sub) {
        isAuthenticated = true;
      }
    } catch (err) {
      isAuthenticated = false;
    }
  }

  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register");
  const isApiRoute = pathname.startsWith("/api");

  // Redirect logged-in users away from login/register pages
  if (isAuthenticated && isAuthPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protect dashboard routes (redirect unauthenticated users to login)
  if (!isAuthenticated && !isAuthPage && !isApiRoute) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
