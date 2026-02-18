import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

/**
 * Endpoint de autenticação para a extensão Chrome.
 * Verifica se o usuário está autenticado e retorna os dados da sessão.
 * A extensão usa este endpoint para validar o token de sessão.
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json(
        { autenticado: false, mensagem: "Sessão inválida ou expirada." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      autenticado: true,
      usuario: {
        id: session.user.id,
        nome: session.user.name,
        email: session.user.email,
      },
    });
  } catch (erro) {
    console.error("[API Extensão Auth] Erro:", erro);
    return NextResponse.json(
      { autenticado: false, mensagem: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
