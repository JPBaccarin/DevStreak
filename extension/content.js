/**
 * Content Script - DevStreak Extension
 * ─────────────────────────────────────────────────────────────────────────────
 * 1. Extrai dados de vagas de múltiplas plataformas (LinkedIn, Gupy, Indeed…)
 * 2. Preenche automaticamente formulários do LinkedIn Easy Apply usando o
 *    Perfil de Candidatura configurado no DevStreak.
 *
 * Simula comportamento humano com delays aleatórios para evitar bloqueios.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// Evita execução duplicada em SPAs
if (window.__devstreakInjetado) {
  // já ativo
} else {
  window.__devstreakInjetado = true;
  inicializar();
}

// ─── Estado global ────────────────────────────────────────────────────────────
let perfilCandidatura = null;
let observadorModal = null;

// ─── Inicialização ────────────────────────────────────────────────────────────

async function inicializar() {
  // Carrega o perfil de candidatura do storage local (sincronizado pelo background)
  const dados = await obterStorage("perfilCandidatura");
  if (dados) perfilCandidatura = dados;

  // Detecta a vaga atual na página
  detectarVaga();

  // Observa abertura do modal Easy Apply no LinkedIn
  if (window.location.href.includes("linkedin.com")) {
    iniciarObservadorEasyApply();
  }

  // Observa mudanças de URL (SPA)
  let urlAnterior = window.location.href;
  new MutationObserver(() => {
    if (window.location.href !== urlAnterior) {
      urlAnterior = window.location.href;
      setTimeout(detectarVaga, 1500);
      if (window.location.href.includes("linkedin.com")) {
        iniciarObservadorEasyApply();
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}

// ─── Detecção de Vagas ────────────────────────────────────────────────────────

function detectarVaga() {
  const url = window.location.href;
  let dadosVaga = null;

  if (url.includes("linkedin.com/jobs")) dadosVaga = extrairLinkedIn();
  else if (url.includes(".gupy.io")) dadosVaga = extrairGupy();
  else if (url.includes("indeed.com")) dadosVaga = extrairIndeed();
  else if (url.includes("catho.com.br")) dadosVaga = extrairCatho();
  else if (url.includes("infojobs.com.br")) dadosVaga = extrairInfoJobs();
  else if (url.includes("vagas.com.br")) dadosVaga = extrairVagasCom();

  if (dadosVaga?.titulo) {
    chrome.runtime.sendMessage({ tipo: "VAGA_DETECTADA", dados: dadosVaga });
    chrome.storage.local.set({ vagaAtual: dadosVaga });
  }
}

// ─── Extratores por plataforma ────────────────────────────────────────────────

function extrairLinkedIn() {
  return {
    titulo: limpar(
      qs(".job-details-jobs-unified-top-card__job-title") ||
        qs(".jobs-unified-top-card__job-title") ||
        qs("h1.t-24") ||
        qs("h1"),
    ),
    empresa: limpar(
      qs(".job-details-jobs-unified-top-card__company-name") ||
        qs(".jobs-unified-top-card__company-name") ||
        qs(".topcard__org-name-link"),
    ),
    descricao: limpar(qs(".jobs-description__content"))?.slice(0, 500),
    link: window.location.href,
    fonte: "linkedin",
  };
}

function extrairGupy() {
  return {
    titulo: limpar(qs("[data-testid='job-name']") || qs("h1")),
    empresa: limpar(qs("[data-testid='company-name']") || qs(".company-name")),
    descricao: limpar(qs("[data-testid='job-description']"))?.slice(0, 500),
    link: window.location.href,
    fonte: "gupy",
  };
}

function extrairIndeed() {
  return {
    titulo: limpar(qs("[data-testid='jobsearch-JobInfoHeader-title']") || qs("h1")),
    empresa: limpar(qs("[data-testid='inlineHeader-companyName']")),
    descricao: limpar(qs("#jobDescriptionText"))?.slice(0, 500),
    link: window.location.href,
    fonte: "indeed",
  };
}

function extrairCatho() {
  return {
    titulo: limpar(qs("h1[class*='title']") || qs("h1")),
    empresa: limpar(qs("[class*='company-name']") || qs("[class*='empresa']")),
    link: window.location.href,
    fonte: "catho",
  };
}

function extrairInfoJobs() {
  return {
    titulo: limpar(qs("h1")),
    empresa: limpar(qs("[class*='company']")),
    link: window.location.href,
    fonte: "infojobs",
  };
}

function extrairVagasCom() {
  return {
    titulo: limpar(qs("h1.job-shortdescription__title") || qs("h1")),
    empresa: limpar(qs(".job-shortdescription__company") || qs("[class*='company']")),
    link: window.location.href,
    fonte: "vagas.com.br",
  };
}

// ─── Easy Apply - Observador do Modal ────────────────────────────────────────

/**
 * Observa o DOM para detectar quando o modal do Easy Apply é aberto.
 */
function iniciarObservadorEasyApply() {
  if (observadorModal) observadorModal.disconnect();

  observadorModal = new MutationObserver((mutacoes) => {
    for (const mutacao of mutacoes) {
      for (const no of mutacao.addedNodes) {
        if (no.nodeType !== 1) continue;

        // Detecta o modal do Easy Apply pelo atributo ou classe
        const ehModalEasyApply =
          no.matches?.("[data-test-modal-id='easy-apply-modal']") ||
          no.querySelector?.("[data-test-modal-id='easy-apply-modal']") ||
          no.matches?.(".jobs-easy-apply-modal") ||
          no.querySelector?.(".jobs-easy-apply-modal");

        if (ehModalEasyApply) {
          const modal = no.matches?.(".jobs-easy-apply-modal") ? no : no.querySelector(".jobs-easy-apply-modal") || no;

          console.log("[DevStreak] 🎯 Modal Easy Apply detectado!");
          // Aguarda o modal renderizar completamente
          setTimeout(() => preencherFormularioEasyApply(modal), 800);
        }
      }
    }
  });

  observadorModal.observe(document.body, { childList: true, subtree: true });
}

// ─── Easy Apply - Preenchimento de Formulário ─────────────────────────────────

/**
 * Preenche todos os campos do formulário Easy Apply com os dados do perfil.
 * Simula digitação humana com delays aleatórios.
 */
async function preencherFormularioEasyApply(container) {
  if (!perfilCandidatura) {
    // Tenta buscar o perfil do background
    const resposta = await enviarMensagem({ tipo: "BUSCAR_PERFIL" });
    if (resposta?.perfil) {
      perfilCandidatura = resposta.perfil;
      chrome.storage.local.set({ perfilCandidatura: resposta.perfil });
    } else {
      console.log("[DevStreak] ⚠️ Perfil de candidatura não configurado.");
      return;
    }
  }

  const perfil = perfilCandidatura;
  const delay = (perfil.autoApplyDelay ?? 3) * 1000;

  // Observa mudanças de página dentro do modal (Easy Apply tem múltiplas etapas)
  // Usamos um intervalo além do observer para garantir que não trave
  let tentativasSemAvanco = 0;

  const intervaloCheck = setInterval(async () => {
    // Verifica se o modal ainda existe
    if (!document.body.contains(container)) {
      clearInterval(intervaloCheck);
      return;
    }

    // Tenta preencher e avançar
    await preencherPaginaAtual(container, perfil, delay);

    // Verifica sucesso (texto de confirmação)
    const sucesso =
      container.innerText.toLowerCase().includes("application sent") ||
      container.innerText.toLowerCase().includes("candidatura enviada") ||
      container.innerText.toLowerCase().includes("foi enviada");

    if (sucesso) {
      console.log("[DevStreak] ✨ Sucesso detectado! Fechando modal.");
      const btnFechar = Array.from(container.querySelectorAll("button")).find(
        (b) =>
          (b.innerText || "").toLowerCase().includes("done") ||
          (b.innerText || "").toLowerCase().includes("concluir") ||
          (b.getAttribute("aria-label") || "").includes("Dismiss") ||
          (b.getAttribute("aria-label") || "").includes("Fechar"),
      );
      if (btnFechar) btnFechar.click();
      else {
        // Tenta o X se não achar botão de done
        const btnX = container.querySelector("button[aria-label*='Dismiss']");
        if (btnX) btnX.click();
      }
    }
  }, 2000);

  // Preenche a primeira página imediatamente
  await preencherPaginaAtual(container, perfil, delay);
}

/**
 * Preenche os campos visíveis na página atual do formulário.
 */
async function preencherPaginaAtual(container, perfil, delay) {
  const campos = container.querySelectorAll("input, textarea, select");

  for (const campo of campos) {
    const label = obterLabelDoCampo(campo);
    if (!label) continue;

    const labelLower = label.toLowerCase();
    let valor = null;

    // ── Mapeamento de campos por palavra-chave ──────────────────────────────

    // Telefone
    if (bate(labelLower, ["telefone", "phone", "celular", "whatsapp", "mobile"])) {
      valor = perfil.phone;
    }
    // Cidade
    else if (bate(labelLower, ["cidade", "city", "localidade", "location"])) {
      valor = perfil.city;
    }
    // Estado
    else if (bate(labelLower, ["estado", "state", "uf"])) {
      valor = perfil.state;
    }
    // País
    else if (bate(labelLower, ["país", "pais", "country"])) {
      valor = perfil.country || "Brasil";
    }
    // LinkedIn
    else if (bate(labelLower, ["linkedin", "perfil linkedin", "linkedin url"])) {
      valor = perfil.linkedinUrl;
    }
    // Portfólio / GitHub / Website
    else if (bate(labelLower, ["portfólio", "portfolio", "github", "website", "site", "repositório"])) {
      valor = perfil.portfolioUrl;
    }
    // Pretensão salarial
    else if (
      bate(labelLower, [
        "pretensão",
        "pretensao",
        "salário",
        "salario",
        "salary",
        "remuneração",
        "remuneracao",
        "expectativa salarial",
      ])
    ) {
      valor = perfil.salaryExpectation;
    }
    // Disponibilidade
    else if (
      bate(labelLower, [
        "disponibilidade",
        "disponível",
        "disponivel",
        "início",
        "inicio",
        "availability",
        "notice period",
      ])
    ) {
      valor = perfil.availabilityDate || "Imediata";
    }
    // Horas semanais
    else if (bate(labelLower, ["horas", "hours", "carga horária", "carga horaria"])) {
      valor = perfil.workHours || "40";
    }
    // Anos de experiência
    else if (
      bate(labelLower, ["anos de experiência", "anos de experiencia", "years of experience", "tempo de experiência"])
    ) {
      valor = perfil.yearsOfExperience;
    }
    // Empresa atual
    else if (bate(labelLower, ["empresa atual", "current company", "empregador atual"])) {
      valor = perfil.currentCompany;
    }
    // Cargo atual
    else if (bate(labelLower, ["cargo atual", "current role", "current title", "posição atual"])) {
      valor = perfil.currentRole;
    }
    // Carta de apresentação
    else if (
      bate(labelLower, [
        "carta",
        "cover letter",
        "apresentação",
        "apresentacao",
        "sobre você",
        "sobre voce",
        "motivação",
      ])
    ) {
      valor = perfil.defaultCoverLetter;
    }
    // PCD / Deficiência
    else if (bate(labelLower, ["deficiência", "deficiencia", "pcd", "disability", "pessoa com deficiência"])) {
      // Campos de checkbox/radio para PCD
      if (campo.type === "checkbox" || campo.type === "radio") {
        await preencherPCD(campo, perfil, labelLower);
        continue;
      }
      valor = perfil.hasdisability ? perfil.disabilityType || "Sim" : "Não";
    }
    // Gênero
    else if (bate(labelLower, ["gênero", "genero", "gender", "sexo"])) {
      if (campo.tagName === "SELECT") {
        await preencherSelect(campo, perfil.gender, delay);
        continue;
      }
      valor = perfil.gender;
    }
    // Etnia / Raça
    else if (bate(labelLower, ["raça", "raca", "etnia", "ethnicity", "cor", "race"])) {
      if (campo.tagName === "SELECT") {
        await preencherSelect(campo, perfil.ethnicity, delay);
        continue;
      }
      valor = perfil.ethnicity;
    }
    // Escolaridade
    else if (bate(labelLower, ["escolaridade", "formação", "formacao", "education", "grau de instrução"])) {
      if (campo.tagName === "SELECT") {
        await preencherSelect(campo, perfil.educationLevel, delay);
        continue;
      }
      valor = perfil.educationLevel;
    }
    // Modalidade de trabalho
    else if (bate(labelLower, ["modalidade", "remoto", "presencial", "híbrido", "hibrido", "work mode", "work type"])) {
      if (campo.tagName === "SELECT") {
        await preencherSelect(campo, perfil.workModality, delay);
        continue;
      }
      valor = perfil.workModality;
    }
    // Respostas customizadas
    else if (perfil.customAnswers) {
      valor = buscarRespostaCustom(labelLower, perfil.customAnswers);
    }

    // Preenche o campo se encontrou valor
    if (valor && campo.tagName !== "SELECT") {
      await aguardar(delay / 2 + Math.random() * delay);
      await preencherCampo(campo, valor);
    }
  }

  // Se a automação estiver ligada, tenta avançar para o próximo passo
  if (perfil.autoApplyEnabled) {
    await aguardar(delay + 500);
    clicarProximo(container);
  }
}

/**
 * Procura e clica nos botões de progressão do LinkedIn (Próximo, Revisar, Enviar).
 */
function clicarProximo(container) {
  const botoes = Array.from(container.querySelectorAll("button"));

  // Prioriza botão de submit/review se houver
  const prioridadeTexto = ["enviar candidatura", "submit application", "revisar", "review"];

  for (const p of prioridadeTexto) {
    const btn = botoes.find((b) => (b.innerText || "").toLowerCase().includes(p) && !b.disabled);
    if (btn) {
      console.log(`[DevStreak] 🚀 Clicando em botão prioritário: ${p}`);
      btn.click();
      return true;
    }
  }

  const textosAlvo = [
    "próximo",
    "proximo",
    "next",
    "continuar",
    "continue",
    "salvar",
    "save",
    "avançar",
    "enviar",
    "submit",
  ];

  for (const botao of botoes) {
    const texto = (botao.innerText || botao.textContent || "").toLowerCase().trim();

    // Ignora botões "voltar" ou "cancelar"
    if (["voltar", "back", "cancelar", "cancel", "dismiss"].some((neg) => texto.includes(neg))) continue;

    const ehBotaoProgresso = textosAlvo.some((t) => texto === t || texto.includes(t));

    if (ehBotaoProgresso && !botao.disabled && botao.offsetParent !== null) {
      console.log(`[DevStreak] 🚀 Clicando em: ${texto}`);
      botao.click();
      return true;
    }
  }

  // Caso especial: Botão "Concluir" ou "Done" após sucesso
  const btnConcluir = botoes.find((b) => {
    const t = (b.innerText || "").toLowerCase();
    return t === "concluir" || t === "done" || t.includes("fechar");
  });

  if (btnConcluir && !btnConcluir.disabled) {
    console.log("[DevStreak] 🎉 Finalizando modal de sucesso.");
    btnConcluir.click();
    return true;
  }

  return false;
}

/**
 * Preenche um campo de texto simulando digitação humana.
 */
async function preencherCampo(campo, valor) {
  if (!valor || campo.disabled || campo.readOnly) return;

  // Foca o campo
  campo.focus();
  await aguardar(100 + Math.random() * 200);

  // Limpa o valor atual
  campo.value = "";
  campo.dispatchEvent(new Event("input", { bubbles: true }));
  await aguardar(50);

  // Digita caractere por caractere para simular humano
  for (const char of String(valor)) {
    campo.value += char;
    campo.dispatchEvent(new Event("input", { bubbles: true }));
    await aguardar(30 + Math.random() * 70);
  }

  // Dispara eventos de mudança
  campo.dispatchEvent(new Event("change", { bubbles: true }));
  campo.dispatchEvent(new Event("blur", { bubbles: true }));
}

/**
 * Preenche um campo SELECT procurando a opção mais próxima.
 */
async function preencherSelect(select, valor, delay) {
  if (!valor || select.disabled) return;

  await aguardar(delay / 3);

  const valorLower = valor.toLowerCase();
  let opcaoEncontrada = null;

  for (const opcao of select.options) {
    if (opcao.value.toLowerCase().includes(valorLower) || opcao.text.toLowerCase().includes(valorLower)) {
      opcaoEncontrada = opcao;
      break;
    }
  }

  if (opcaoEncontrada) {
    select.value = opcaoEncontrada.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

/**
 * Preenche campos de PCD (checkbox/radio).
 */
async function preencherPCD(campo, perfil, labelLower) {
  const deveMarcar = perfil.hasdisability;

  if (campo.type === "checkbox") {
    if (campo.checked !== deveMarcar) {
      await aguardar(200 + Math.random() * 300);
      campo.click();
    }
  } else if (campo.type === "radio") {
    // Para radio buttons, verifica se o valor corresponde a Sim/Não
    const valorCampo = (campo.value || campo.labels?.[0]?.textContent || "").toLowerCase();
    const deveClicar = deveMarcar
      ? bate(valorCampo, ["sim", "yes", "true", "1"])
      : bate(valorCampo, ["não", "nao", "no", "false", "0"]);

    if (deveClicar && !campo.checked) {
      await aguardar(200 + Math.random() * 300);
      campo.click();
    }
  }
}

/**
 * Busca uma resposta customizada baseada em palavras-chave da pergunta.
 */
function buscarRespostaCustom(labelLower, customAnswersJson) {
  try {
    const respostas = JSON.parse(customAnswersJson);
    for (const { pergunta, resposta } of respostas) {
      if (pergunta && labelLower.includes(pergunta.toLowerCase())) {
        return resposta;
      }
    }
  } catch {
    // JSON inválido
  }
  return null;
}

// ─── Utilitários ──────────────────────────────────────────────────────────────

/**
 * Obtém o texto do label associado a um campo de formulário.
 */
function obterLabelDoCampo(campo) {
  // Tenta pelo atributo aria-label
  if (campo.getAttribute("aria-label")) return campo.getAttribute("aria-label");

  // Tenta pelo atributo placeholder
  if (campo.placeholder) return campo.placeholder;

  // Tenta por atributos específicos do LinkedIn
  const labelLinkedIn =
    campo.closest(".jobs-easy-apply-form-section__grouping")?.querySelector(".jobs-easy-apply-form-element__label") ||
    campo.closest(".fb-dash-form-element")?.querySelector(".fb-dash-form-element__label") ||
    campo.closest("dl")?.querySelector("dt");
  if (labelLinkedIn) return labelLinkedIn.textContent?.trim();

  // Tenta pelo elemento <label> associado
  if (campo.id) {
    const label = document.querySelector(`label[for="${campo.id}"]`);
    if (label) return label.textContent?.trim();
  }

  // Tenta pelo label pai
  const labelPai = campo.closest("label");
  if (labelPai) return labelPai.textContent?.trim();

  // Tenta pelo elemento anterior (comum em spans de pergunta)
  const anterior = campo.previousElementSibling;
  if (anterior && (anterior.tagName === "LABEL" || anterior.tagName === "SPAN" || anterior.tagName === "P")) {
    return anterior.textContent?.trim();
  }

  // Tenta buscar o texto no fieldset (comum em grupos de radio/checkbox)
  const fieldset = campo.closest("fieldset");
  if (fieldset) {
    const legenda = fieldset.querySelector("legend");
    if (legenda) return legenda.textContent?.trim();
  }

  // Tenta por aria-labelledby
  const labelledBy = campo.getAttribute("aria-labelledby");
  if (labelledBy) {
    const el = document.getElementById(labelledBy);
    if (el) return el.textContent?.trim();
  }

  // Tenta buscar o texto mais próximo acima do input
  const container = campo.parentElement;
  if (container) {
    const textoSuperior = container.querySelector(".artdeco-text-input--label, .artdeco-dropdown--label");
    if (textoSuperior) return textoSuperior.textContent?.trim();
  }

  return null;
}

/**
 * Verifica se o texto contém alguma das palavras-chave.
 */
function bate(texto, palavrasChave) {
  return palavrasChave.some((p) => texto.includes(p));
}

/**
 * Aguarda um número de milissegundos.
 */
function aguardar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Seleciona o texto de um elemento DOM.
 */
function qs(seletor) {
  return document.querySelector(seletor);
}

/**
 * Limpa espaços extras do texto.
 */
function limpar(el) {
  return el?.textContent?.replace(/\s+/g, " ").trim() || "";
}

/**
 * Obtém um valor do chrome.storage.local.
 */
function obterStorage(chave) {
  return new Promise((resolve) => {
    chrome.storage.local.get([chave], (resultado) => resolve(resultado[chave] ?? null));
  });
}

/**
 * Envia mensagem para o background script.
 */
function enviarMensagem(mensagem) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(mensagem, (resposta) => {
      if (chrome.runtime.lastError) resolve(null);
      else resolve(resposta);
    });
  });
}
// ─── Mensagens da Extensão (Popup) ──────────────────────────────────────────

chrome.runtime.onMessage.addListener((mensagem, remetente, responder) => {
  if (mensagem.tipo === "INICIAR_BUSCA") {
    orquestrarBuscaLinkedIn();
  } else if (mensagem.tipo === "PARAR_BUSCA") {
    pararBuscaLinkedIn();
  }
});

let buscaAtiva = false;
let indiceVagaAtual = 0;

/**
 * Inicia o processo de percorrer a lista de vagas.
 */
async function orquestrarBuscaLinkedIn() {
  if (buscaAtiva) return;

  // Garante que o perfil está carregado
  if (!perfilCandidatura) {
    const dados = await obterStorage("perfilCandidatura");
    if (dados) perfilCandidatura = dados;
    else {
      console.error("[DevStreak] ❌ Perfil não carregado. Configure no Dashboard.");
      return;
    }
  }

  buscaAtiva = true;
  indiceVagaAtual = 0;
  console.log("[DevStreak] 🤖 Orquestrador iniciado. Idioma: Português detectado.");

  while (buscaAtiva) {
    // Seletores super abrangentes para a lista de vagas
    const itens = document.querySelectorAll(
      ".jobs-search-results__list-item, .jobs-search-results-list__list-item, [data-occludable-job-id], .job-card-container",
    );

    if (indiceVagaAtual >= itens.length) {
      console.log("[DevStreak] 📜 Fim da lista visível, tentando carregar mais...");
      const containerLista = document.querySelector(
        ".jobs-search-results-list, .jobs-search-results-display__list, .jobs-search-results-container, .scaffold-layout__list, .jobs-search-results-list__container",
      );

      if (containerLista) {
        containerLista.scrollTop += 1000;
        await aguardar(3000);

        const novosItens = document.querySelectorAll(
          ".jobs-search-results__list-item, .jobs-search-results-list__list-item, [data-occludable-job-id]",
        );

        if (novosItens.length === itens.length) {
          console.log("[DevStreak] 🏁 Fim das vagas.");
          buscaAtiva = false;
          break;
        }
        continue;
      } else {
        buscaAtiva = false;
        break;
      }
    }

    const item = itens[indiceVagaAtual];
    if (!item) {
      indiceVagaAtual++;
      continue;
    }

    try {
      // Rola até a vaga para garantir que o LinkedIn renderize os detalhes
      item.scrollIntoView({ behavior: "smooth", block: "center" });
      await aguardar(1000);

      // Tenta clicar no título ou na própria carta para carregar detalhes
      const linkVaga = item.querySelector(
        "a.job-card-container__link, a.job-card-list__title, .job-card-list__title, [data-control-id], .job-card-container__clickable",
      );

      if (linkVaga) {
        linkVaga.click();
      } else {
        item.click();
      }

      await aguardar(3000); // Aguarda carregar o painel da direita

      const btnEasyApply = findEasyApplyButton();

      if (btnEasyApply) {
        const textoBtn = btnEasyApply.innerText.toLowerCase();
        if (
          !btnEasyApply.disabled &&
          !textoBtn.includes("aplicada") &&
          !textoBtn.includes("applied") &&
          !textoBtn.includes("continuar") // Evita continuar candidaturas antigas por enquanto
        ) {
          console.log("[DevStreak] 🎯 Botão 'Candidatura Simplificada' encontrado! Clicando...");
          btnEasyApply.click();

          // O MutationObserver main vai detectar a abertura do modal
          // Mas aqui aguardamos explicitamente o processamento
          await aguardarFechamentoModal();
          console.log("[DevStreak] ✅ Processo de candidatura finalizado para esta vaga.");
        } else {
          console.log("[DevStreak] ⚠️ Botão encontrado, mas vaga já aplicada ou em estado inválido.");
        }
      } else {
        console.log("[DevStreak] ⏭️ Botão de candidatura simplificada não encontrado nesta vaga.");
      }
    } catch (erro) {
      console.error("[DevStreak] ❌ Erro no orquestrador:", erro);
    }

    // Pequena pausa antes da próxima
    await aguardar(2000);
    indiceVagaAtual++;
  }
}

/**
 * Procura o botão de Candidatura Simplificada no painel de detalhes.
 * Refinado para encontrar o botão correto mesmo com variações de DOM.
 */
function findEasyApplyButton() {
  // Array de seletores ordenados por especificidade/probabilidade
  const seletores = [
    ".jobs-apply-button--top-card button.jobs-apply-button--easy-apply",
    ".jobs-apply-button--top-card button", // Genérico do topo
    "[data-job-id] .jobs-apply-button button",
    "button.jobs-apply-button",
    ".jobs-s-apply button",
    "button[aria-label*='asy Apply']",
    "button[aria-label*='simplificada']",
  ];

  for (const s of seletores) {
    const btn = document.querySelector(s);
    if (btn && isEasyApplyButton(btn)) return btn;
  }

  // Busca varredura em todos os botões primários se os seletores falharem
  const botoes = Array.from(document.querySelectorAll("button.artdeco-button--primary"));
  return botoes.find(isEasyApplyButton);
}

/**
 * Verifica se um botão é realmente de Candidatura Simplificada pelo texto/aria-label.
 */
function isEasyApplyButton(btn) {
  if (!btn) return false;
  // Verifica se está visível
  if (btn.offsetParent === null) return false;

  const texto = (btn.innerText || btn.textContent || "").toLowerCase();
  const label = (btn.getAttribute("aria-label") || "").toLowerCase();

  const keywords = ["simplificada", "easy apply", "candidatar-se agora", "apply now"];
  const isApply = keywords.some((k) => texto.includes(k) || label.includes(k));

  // Evita botões que levam para site externo (geralmente não tem 'simplificada' mas bom garantir)
  // Botões easy apply geralmente tem o ícone do in ou texto específico
  return isApply;
}

/**
 * Interrompe a busca.
 */
function pararBuscaLinkedIn() {
  buscaAtiva = false;
  console.log("[DevStreak] 🛑 Busca automática interrompida.");
}

/**
 * Aguarda até que o modal do Easy Apply suma da tela.
 */
/**
 * Aguarda até que o modal do Easy Apply apareça e depois suma da tela.
 */
async function aguardarFechamentoModal() {
  console.log("[DevStreak] ⏳ Aguardando abertura do modal...");

  // 1. Aguarda o modal aparecer (máximo 10s)
  let modalApareceu = false;
  for (let i = 0; i < 20; i++) {
    const modal = document.querySelector(
      "[data-test-modal-id='easy-apply-modal'], .jobs-easy-apply-modal, .artdeco-modal",
    );
    if (modal) {
      modalApareceu = true;
      console.log("[DevStreak] ✅ Modal apareceu.");
      break;
    }
    await aguardar(500);
  }

  if (!modalApareceu) {
    console.log("[DevStreak] ⚠️ Modal não apareceu após 10s. Continuando...");
    return;
  }

  // 2. Aguarda o modal sumir
  return new Promise((resolve) => {
    console.log("[DevStreak] ⏳ Monitorando modal... (Se travar por 30s, eu continuo)");

    // Check mais frequente (500ms)
    const intervalo = setInterval(() => {
      const modal = document.querySelector(
        "[data-test-modal-id='easy-apply-modal'], .jobs-easy-apply-modal, [data-test-modal-id='upsert-conversions-modal']",
      );
      if (!modal) {
        clearInterval(intervalo);
        console.log("[DevStreak] ✨ Modal não encontrado. Seguindo!");
        resolve();
      }
    }, 1000);

    // Failsafe reduzido para 1 minuto (se for candidatura simplificada real, é rápido)
    // Se demorar mais, provavelmente o usuário precisa intervir, mas não quero travar a fila por 10min.
    setTimeout(() => {
      clearInterval(intervalo);
      resolve();
    }, 60 * 1000);
  });
}
