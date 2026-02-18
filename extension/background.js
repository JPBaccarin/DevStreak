/**
 * Background Service Worker - DevStreak Extension
 * Gerencia comunicação entre popup, content scripts e a API do DevStreak.
 * Responsável por notificações e sincronização de dados.
 */

// URL base da API do DevStreak (ajuste para produção)
const API_BASE_URL = "http://localhost:3000";

/**
 * Listener para mensagens vindas do popup ou content scripts.
 */
chrome.runtime.onMessage.addListener((mensagem, remetente, responder) => {
  if (mensagem.tipo === "VERIFICAR_AUTH") {
    verificarAutenticacao().then(responder);
    return true;
  }

  if (mensagem.tipo === "SALVAR_VAGA") {
    salvarVaga(mensagem.dados).then(responder);
    return true;
  }

  if (mensagem.tipo === "BUSCAR_VAGAS") {
    buscarVagas().then(responder);
    return true;
  }

  if (mensagem.tipo === "BUSCAR_PERFIL") {
    buscarPerfil().then(responder);
    return true;
  }

  if (mensagem.tipo === "VAGA_DETECTADA") {
    mostrarNotificacaoVagaDetectada(mensagem.dados);
    return false;
  }
});

/**
 * Verifica se o usuário está autenticado no DevStreak.
 */
async function verificarAutenticacao() {
  try {
    const resposta = await fetch(`${API_BASE_URL}/api/extension/auth`, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

    if (!resposta.ok) {
      return { autenticado: false };
    }

    const dados = await resposta.json();
    return dados;
  } catch (erro) {
    console.error("[DevStreak BG] Erro ao verificar autenticação:", erro);
    return { autenticado: false, erro: "Servidor indisponível." };
  }
}

/**
 * Salva uma vaga capturada na API do DevStreak.
 */
async function salvarVaga(dadosVaga) {
  try {
    const resposta = await fetch(`${API_BASE_URL}/api/extension/jobs`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dadosVaga),
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      // Mostra notificação de sucesso
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon48.png",
        title: "✅ Vaga Salva!",
        message: `"${dadosVaga.titulo}" foi adicionada ao seu DevStreak.`,
      });
    }

    return dados;
  } catch (erro) {
    console.error("[DevStreak BG] Erro ao salvar vaga:", erro);
    return { erro: "Falha ao conectar com o DevStreak." };
  }
}

/**
 * Busca as vagas do usuário na API.
 */
async function buscarVagas() {
  try {
    const resposta = await fetch(`${API_BASE_URL}/api/extension/jobs`, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

    if (!resposta.ok) {
      return { vagas: [], erro: "Não autenticado." };
    }

    return await resposta.json();
  } catch (erro) {
    console.error("[DevStreak BG] Erro ao buscar vagas:", erro);
    return { vagas: [], erro: "Servidor indisponível." };
  }
}

/**
 * Busca o perfil de candidatura do usuário na API.
 * Sincroniza no storage local para uso offline pelo content script.
 */
async function buscarPerfil() {
  try {
    const resposta = await fetch(`${API_BASE_URL}/api/extension/profile`, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

    if (!resposta.ok) {
      return { perfil: null, configurado: false };
    }

    const dados = await resposta.json();

    // Sincroniza no storage local para o content script usar offline
    if (dados.perfil) {
      chrome.storage.local.set({ perfilCandidatura: dados.perfil });
    }

    return dados;
  } catch (erro) {
    console.error("[DevStreak BG] Erro ao buscar perfil:", erro);
    return { perfil: null, configurado: false };
  }
}

/**
 * Exibe notificação quando uma vaga é detectada na página.
 */
function mostrarNotificacaoVagaDetectada(dados) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon48.png",
    title: "🎯 Vaga Detectada!",
    message: `${dados.titulo || "Vaga"} em ${dados.empresa || "Empresa"} - Clique no ícone para salvar.`,
  });
}

/**
 * Instalação da extensão - configura estado inicial e sincroniza perfil.
 */
chrome.runtime.onInstalled.addListener(async () => {
  console.log("[DevStreak] Extensão instalada com sucesso!");
  chrome.storage.local.set({ configuracoes: { apiUrl: API_BASE_URL } });

  // Tenta sincronizar o perfil de candidatura imediatamente
  await buscarPerfil();
});
