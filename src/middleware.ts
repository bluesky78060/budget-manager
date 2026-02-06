import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { canAccessRoute, isProtectedRoute, isPublicRoute } from "@/lib/permissions";

/**
 * Authentication middleware for protecting routes
 * Uses next-auth to verify user authentication and role-based access
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get the session using next-auth
  const session = await auth();
  const isAuthenticated = !!session?.user;
  const userRole = session?.user?.role;

  // Allow public routes without authentication
  if (isPublicRoute(pathname)) {
    // If user is already authenticated and trying to access login/register, redirect to dashboard
    if (isAuthenticated && (pathname === "/login" || pathname === "/register")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Protect all other routes - require authentication
  if (isProtectedRoute(pathname)) {
    if (!isAuthenticated) {
      // Store the attempted URL to redirect back after login
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check role-based access control
    if (userRole && !canAccessRoute(userRole, pathname)) {
      // User is authenticated but doesn't have permission
      // Redirect to dashboard with error message
      const dashboardUrl = new URL("/dashboard", request.url);
      dashboardUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(dashboardUrl);
    }
  }

  // Allow access
  return NextResponse.next();
}

/**
 * Matcher configuration for the middleware
 * Applies to all routes except static files, images, and Next.js internals
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*|public).*)",
  ],
};
