import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/**
 * Proxy de autenticação para Next.js 16.
 * Valida a sessão no servidor antes de permitir o acesso às rotas protegidas.
 */
export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Redirecionamento otimista se não houver sessão
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/jobs/:path*", "/freelance/:path*", "/resume/:path*"],
};
