import { User } from "@prisma/client";
import { JWT, getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

interface JWTWithUser extends JWT {
  user: User;
}

export { default } from "next-auth/middleware";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3001";

export const config = {
  matcher: ["/profile", "/mint", "/dashboard/:path*"],
};

export async function middleware(request: NextRequest) {
  const token = (await getToken({ req: request })) as JWTWithUser | null;
  if (!token) {
    return NextResponse.redirect(baseUrl);
  }
  const user = token.user;
  if (request.nextUrl.pathname.startsWith("/dashboard") && user.role !== "ADMIN") {
    return NextResponse.redirect(baseUrl);
  }
}
