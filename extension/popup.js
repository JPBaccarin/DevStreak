/**
 * Popup Script - DevStreak Extension
 * Controla a interface do popup: autenticação, detecção de vagas e salvamento.
 */

// URL base da API do DevStreak
const API_BASE = "http://localhost:3000";

// Mapeamento de status para português
const STATUS_LABELS = {
  saved: "Salva",
  applied: "Aplicada",
  interviewing: "Entrevista",
  offer: "Oferta",
  rejected: "Rejeitada",
};

// Mapeamento de fontes para nomes amigáveis
const FONTE_LABELS = {
  linkedin: "LinkedIn",
  gupy: "Gupy",
  indeed: "Indeed",
  catho: "Catho",
  infojobs: "InfoJobs",
  "vagas.com.br": "Vagas.com.br",
  extensao: "Manual",
};

/**
 * Inicializa o popup ao carregar.
 */
document.addEventListener("DOMContentLoaded", async () => {
  mostrarTela("tela-carregando");

  // Verifica autenticação via background script
  const authResposta = await enviarMensagem({ tipo: "VERIFICAR_AUTH" });

  if (!authResposta || !authResposta.autenticado) {
    mostrarTela("tela-login");
    configurarBotaoLogin();
    return;
  }

  // Usuário autenticado - exibe tela principal
  mostrarTela("tela-principal");
  document.getElementById("nome-usuario").textContent = authResposta.usuario?.nome || "Usuário";

  // Busca o perfil para mostrar o badge
  chrome.runtime.sendMessage({ tipo: "BUSCAR_PERFIL" }, (resposta) => {
    if (resposta?.configurado) {
      document.getElementById("badge-perfil")?.classList.remove("oculto");
    }
  });

  // Verifica se há vaga detectada na aba atual
  await verificarVagaDetectada();

  // Carrega vagas recentes
  await carregarVagasRecentes();

  // Configura botões
  configurarBotoes();
});

/**
 * Verifica se o content script detectou uma vaga na aba atual.
 */
async function verificarVagaDetectada() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["vagaAtual"], (resultado) => {
      const vaga = resultado.vagaAtual;

      if (vaga && vaga.titulo) {
        // Exibe seção de vaga detectada
        document.getElementById("secao-vaga-detectada").classList.remove("oculto");
        document.getElementById("secao-sem-vaga").classList.add("oculto");

        // Preenche os campos com os dados detectados
        document.getElementById("input-titulo").value = vaga.titulo || "";
        document.getElementById("input-empresa").value = vaga.empresa || "";
        document.getElementById("input-link").value = vaga.link || "";

        // Atualiza badge da fonte
        const fonteBadge = document.getElementById("fonte-badge");
        fonteBadge.textContent = FONTE_LABELS[vaga.fonte] || vaga.fonte || "Web";
      } else {
        // Sem vaga detectada - exibe formulário manual
        document.getElementById("secao-vaga-detectada").classList.add("oculto");
        document.getElementById("secao-sem-vaga").classList.remove("oculto");

        // Tenta preencher o link com a URL atual
        chrome.tabs.query({ active: true, currentWindow: true }, (abas) => {
          if (abas[0]?.url) {
            document.getElementById("input-link-manual").value = abas[0].url;
          }
        });
      }

      resolve();
    });
  });
}

/**
 * Carrega e exibe as vagas recentes do usuário.
 */
async function carregarVagasRecentes() {
  const container = document.getElementById("lista-vagas-recentes");

  const resposta = await enviarMensagem({ tipo: "BUSCAR_VAGAS" });

  if (!resposta || !resposta.vagas || resposta.vagas.length === 0) {
    container.innerHTML = '<p class="sem-vagas">Nenhuma vaga cadastrada ainda.</p>';
    return;
  }

  // Exibe as 5 vagas mais recentes
  const vagasRecentes = resposta.vagas.slice(0, 5);
  container.innerHTML = vagasRecentes.map((vaga) => criarItemVaga(vaga)).join("");
}

/**
 * Cria o HTML de um item de vaga na lista.
 */
function criarItemVaga(vaga) {
  const statusClass = `status-${vaga.stage || "saved"}`;
  const statusLabel = STATUS_LABELS[vaga.stage] || "Salva";
  const empresa = vaga.company || "Empresa";
  const titulo = vaga.title || "Vaga";

  return `
    <div class="vaga-item" onclick="abrirDevStreak()">
      <div class="vaga-item-icone">💼</div>
      <div class="vaga-item-info">
        <div class="vaga-item-titulo">${escapeHtml(titulo)}</div>
        <div class="vaga-item-empresa">${escapeHtml(empresa)}</div>
      </div>
      <span class="vaga-item-status ${statusClass}">${statusLabel}</span>
    </div>
  `;
}

/**
 * Configura os event listeners dos botões.
 */
function configurarBotoes() {
  // Botão salvar vaga detectada
  document.getElementById("btn-salvar-vaga")?.addEventListener("click", async () => {
    const titulo = document.getElementById("input-titulo").value.trim();
    const empresa = document.getElementById("input-empresa").value.trim();
    const link = document.getElementById("input-link").value.trim();

    if (!titulo) {
      mostrarToast("Informe o título da vaga.", "erro");
      return;
    }

    await salvarVaga({ titulo, empresa, link, fonte: "extensao" });
  });

  // Botão salvar vaga manual
  document.getElementById("btn-salvar-manual")?.addEventListener("click", async () => {
    const titulo = document.getElementById("input-titulo-manual").value.trim();
    const empresa = document.getElementById("input-empresa-manual").value.trim();
    const link = document.getElementById("input-link-manual").value.trim();

    if (!titulo) {
      mostrarToast("Informe o título da vaga.", "erro");
      return;
    }

    await salvarVaga({ titulo, empresa, link, fonte: "manual" });
  });

  // Botão abrir app completo
  document.getElementById("btn-abrir-app")?.addEventListener("click", abrirDevStreak);

  // Botão Busca Automática
  const btnBusca = document.getElementById("btn-busca-automatica");
  if (btnBusca) {
    btnBusca.addEventListener("click", async () => {
      // Verifica se estamos no LinkedIn Jobs
      const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = aba?.url || "";

      if (!url.includes("linkedin.com/jobs")) {
        document.getElementById("status-busca").classList.remove("oculto");
        mostrarToast("Acesse o LinkedIn Jobs para iniciar.", "erro");
        return;
      }

      document.getElementById("status-busca").classList.add("oculto");

      // Alterna estado do botão
      const estaRodando = btnBusca.classList.toggle("btn-ativo");

      if (estaRodando) {
        btnBusca.innerHTML = "⏹️ Parar Busca Automática";
        chrome.tabs.sendMessage(aba.id, { tipo: "INICIAR_BUSCA" });
        mostrarToast("Busca automática iniciada!", "sucesso");
      } else {
        btnBusca.innerHTML = "🔍 Iniciar Busca Automática";
        chrome.tabs.sendMessage(aba.id, { tipo: "PARAR_BUSCA" });
        mostrarToast("Busca interrompida.");
      }
    });

    // Ao abrir o popup, verifica se a busca já está rodando (via storage se necessário)
    chrome.tabs.query({ active: true, currentWindow: true }, ([aba]) => {
      if (!aba?.url?.includes("linkedin.com/jobs")) {
        document.getElementById("status-busca")?.classList.remove("oculto");
      }
    });
  }
}

/**
 * Configura o botão de login.
 */
function configurarBotaoLogin() {
  document.getElementById("btn-abrir-devstreak")?.addEventListener("click", () => {
    chrome.tabs.create({ url: `${API_BASE}/login` });
  });
}

/**
 * Salva uma vaga via background script.
 */
async function salvarVaga(dados) {
  const btn = document.getElementById("btn-salvar-vaga") || document.getElementById("btn-salvar-manual");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Salvando...";
  }

  const resposta = await enviarMensagem({ tipo: "SALVAR_VAGA", dados });

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = btn.id === "btn-salvar-vaga" ? "💾 Salvar no DevStreak" : "➕ Adicionar Vaga";
  }

  if (resposta?.sucesso) {
    mostrarToast("✅ Vaga salva com sucesso!", "sucesso");
    // Limpa a vaga detectada do storage
    chrome.storage.local.remove(["vagaAtual"]);
    // Recarrega a lista de vagas
    await carregarVagasRecentes();
  } else {
    mostrarToast(resposta?.erro || "Erro ao salvar vaga.", "erro");
  }
}

/**
 * Abre o DevStreak em uma nova aba.
 */
function abrirDevStreak() {
  chrome.tabs.create({ url: `${API_BASE}/jobs` });
}

/**
 * Exibe uma tela específica e oculta as demais.
 */
function mostrarTela(idTela) {
  document.querySelectorAll(".tela").forEach((tela) => {
    tela.classList.remove("ativa");
  });
  const tela = document.getElementById(idTela);
  if (tela) tela.classList.add("ativa");
}

/**
 * Exibe um toast de feedback temporário.
 */
function mostrarToast(mensagem, tipo = "info") {
  const toast = document.getElementById("toast");
  const toastMensagem = document.getElementById("toast-mensagem");

  toast.className = `toast ${tipo}`;
  toastMensagem.textContent = mensagem;
  toast.classList.remove("oculto");

  setTimeout(() => {
    toast.classList.add("oculto");
  }, 3000);
}

/**
 * Envia uma mensagem para o background script e aguarda resposta.
 */
function enviarMensagem(mensagem) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(mensagem, (resposta) => {
      if (chrome.runtime.lastError) {
        console.error("[DevStreak Popup] Erro:", chrome.runtime.lastError);
        resolve(null);
      } else {
        resolve(resposta);
      }
    });
  });
}

/**
 * Escapa caracteres HTML para prevenir XSS.
 */
function escapeHtml(texto) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(texto || ""));
  return div.innerHTML;
}
