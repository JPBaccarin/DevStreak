import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jobs, activityLog } from "@/lib/db/schema";
import { NextRequest, NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";

/**
 * Endpoint REST para a extensão Chrome gerenciar vagas.
 * GET  - Lista as vagas do usuário autenticado
 * POST - Cria uma nova vaga capturada pela extensão
 */

// Cabeçalhos CORS para permitir requisições da extensão Chrome
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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

    // Busca as vagas do usuário ordenadas por data de criação
    const vagasUsuario = await db
      .select()
      .from(jobs)
      .where(eq(jobs.userId, session.user.id))
      .orderBy(desc(jobs.createdAt))
      .limit(50);

    return NextResponse.json({ vagas: vagasUsuario }, { headers: corsHeaders });
  } catch (erro) {
    console.error("[API Extensão Vagas GET] Erro:", erro);
    return NextResponse.json({ erro: "Erro interno do servidor." }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ erro: "Não autenticado." }, { status: 401, headers: corsHeaders });
    }

    const corpo = await request.json();

    // Validação dos campos obrigatórios
    if (!corpo.titulo) {
      return NextResponse.json({ erro: "O campo 'titulo' é obrigatório." }, { status: 400, headers: corsHeaders });
    }

    // Insere a nova vaga no banco de dados
    const [novaVaga] = await db
      .insert(jobs)
      .values({
        userId: session.user.id,
        title: corpo.titulo,
        company: corpo.empresa || null,
        link: corpo.link || null,
        stage: "saved", // Vagas capturadas pela extensão entram como "salvas"
        description: corpo.descricao || null,
      })
      .returning();

    // Registra a atividade no log
    await db.insert(activityLog).values({
      userId: session.user.id,
      type: "JOB_SAVED_EXTENSION",
      description: `Vaga '${corpo.titulo}' em ${corpo.empresa || "Empresa"} capturada pela extensão`,
      metadata: JSON.stringify({ fonte: corpo.fonte || "extensao", link: corpo.link }),
    });

    return NextResponse.json({ sucesso: true, vaga: novaVaga }, { status: 201, headers: corsHeaders });
  } catch (erro) {
    console.error("[API Extensão Vagas POST] Erro:", erro);
    return NextResponse.json({ erro: "Erro interno do servidor." }, { status: 500, headers: corsHeaders });
  }
}
