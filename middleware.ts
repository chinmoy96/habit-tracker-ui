import { auth } from "@/auth";
import { NextResponse } from "next/server";

export const middleware = auth((req) => {
  // If user is not authenticated, redirect to signin
  if (!req.auth) {
    const signinUrl = new URL("/signin", req.nextUrl.origin);
    return NextResponse.redirect(signinUrl);
  }
  
  return NextResponse.next();
});

// Configure which routes require authentication
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - signin (sign in page)
     * - signup (sign up page)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|signin|signup).*)",
    "/"
  ],
};
