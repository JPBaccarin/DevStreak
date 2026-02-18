import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getCandidatureProfileAction } from "@/lib/actions/candidature";

/**
 * Endpoint REST para a extensão Chrome buscar o perfil de candidatura.
 * GET /api/extension/profile
 *
 * Retorna todos os dados que a extensão usa para preencher formulários
 * automaticamente: pretensão salarial, PCD, disponibilidade, etc.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Cookie",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ erro: "Não autenticado." }, { status: 401, headers: corsHeaders });
    }

    const perfil = await getCandidatureProfileAction(session.user.id);

    // Retorna o perfil (ou objeto vazio se ainda não configurado)
    return NextResponse.json(
      {
        perfil: perfil ?? null,
        configurado: perfil !== null,
      },
      { headers: corsHeaders },
    );
  } catch (erro) {
    console.error("[API Extensão Perfil GET] Erro:", erro);
    return NextResponse.json({ erro: "Erro interno do servidor." }, { status: 500, headers: corsHeaders });
  }
}
