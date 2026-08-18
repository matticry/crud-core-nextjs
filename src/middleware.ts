import { NextRequest, NextResponse } from "next/server";

const ALLOWED_ORIGIN = process.env.FRONTEND_URL ?? "http://localhost:3001";

export function middleware(request: NextRequest) {
  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders(),
    });
  }

  const response = NextResponse.next();
  const headers = corsHeaders();
  headers.forEach((value, key) => response.headers.set(key, value));
  return response;
}

function corsHeaders(): Headers {
  const headers = new Headers();
  headers.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  headers.set("Access-Control-Allow-Credentials", "true");
  return headers;
}

export const config = {
  matcher: "/api/:path*",
};
