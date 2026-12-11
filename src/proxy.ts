import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, tokenForAccount } from "@/infrastructure/auth/demo-accounts";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = tokenForAccount(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/backend")) {
    const headers = new Headers(request.headers);
    if (token) {
      headers.set("x-user-token", token);
    } else {
      headers.delete("x-user-token");
    }
    return NextResponse.next({ request: { headers } });
  }

  if (!token && pathname !== "/connexion") {
    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
