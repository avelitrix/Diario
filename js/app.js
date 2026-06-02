/* Avelitrix — protótipo local.
   Preparado para futura integração com Supabase: ver objeto AvelitrixStore. */

const screens = {
  home: document.getElementById("homeScreen"),
  context: document.getElementById("contextScreen"),
  module: document.getElementById("moduleScreen"),
  rota: document.getElementById("rotaScreen"),
  radar: document.getElementById("radarScreen"),
  protocolos: document.getElementById("protocolosScreen"),
};

const state = {
  selectedModule: null,
  selectedKind: null,
  selectedDate: null,
  rotaStep: 1,
  editingRecordId: null,
};

const modules = {
  rota: { label: "Rota do Ponto" },
  radar: { label: "Radar do Ponto" },
  protocolos: { label: "07 Protocolos do Cometa Azul" },
};

const rotaSteps = [
  {
    n: 1,
    name: "bola_recebida",
    label: "Bola recebida",
    progress: "bola recebida",
  },
  { n: 2, name: "intencao", label: "Intenção", progress: "intenção" },
  { n: 3, name: "jogada", label: "Jogada", progress: "jogada" },
  {
    n: 4,
    name: "resposta_adversario",
    label: "Adversário",
    progress: "resposta do adversário",
  },
  {
    n: 5,
    name: "decisao_seguinte",
    label: "Leitura",
    progress: "decisão seguinte",
  },
  {
    n: 6,
    name: "proxima_bola",
    label: "Próxima",
    progress: "próxima bola desejada",
  },
];

const radarFields = [
  { name: "golpe", label: "Golpe" },
  { name: "resultado_erro", label: "Erro" },
  { name: "bola_recebida", label: "Bola" },
  { name: "estado_atleta", label: "Estado" },
  { name: "intencao", label: "Intenção" },
  { name: "causa_provavel", label: "Causa provável" },
  { name: "gatilho_mental", label: "Gatilho" },
  { name: "ajuste", label: "Ajuste" },
];

const radarFieldLabels = {
  golpe: "Golpe",
  resultado_erro: "Erro",
  bola_recebida: "Bola",
  estado_atleta: "Estado",
  intencao: "Intenção",
  causa_provavel: "Causa provável",
  gatilho_mental: "Gatilho",
  ajuste: "Ajuste",
};

const radarPresets = [
  {
    title: "FH no fundo",
    fields: {
      golpe: ["fh"],
      resultado_erro: ["fora_fundo"],
      bola_recebida: ["funda"],
      estado_atleta: ["equilibrado", "atrasado"],
      intencao: ["construir"],
      causa_provavel: ["movimentacao"],
      gatilho_mental: ["ponto_importante"],
      ajuste: ["construir_antes"],
    },
  },
  {
    title: "FH na rede",
    fields: {
      golpe: ["fh"],
      resultado_erro: ["rede"],
      bola_recebida: ["baixa"],
      estado_atleta: ["pressionado"],
      intencao: ["acelerar"],
      causa_provavel: ["pressa"],
      gatilho_mental: ["depois_erro_facil"],
      ajuste: ["profundidade_centro"],
    },
  },
  {
    title: "BH no fundo",
    fields: {
      golpe: ["bh"],
      resultado_erro: ["fora_fundo"],
      bola_recebida: ["funda"],
      estado_atleta: ["atrasado"],
      intencao: ["construir"],
      causa_provavel: ["movimentacao"],
      gatilho_mental: ["inicio_lento"],
      ajuste: ["ajuste_pernas"],
    },
  },
  {
    title: "BH na rede",
    fields: {
      golpe: ["bh"],
      resultado_erro: ["rede"],
      bola_recebida: ["baixa"],
      estado_atleta: ["pressionado"],
      intencao: ["acelerar"],
      causa_provavel: ["execucao"],
      gatilho_mental: ["ponto_importante"],
      ajuste: ["alvo_maior"],
    },
  },
  {
    title: "Devolução na rede",
    fields: {
      golpe: ["devolucao"],
      resultado_erro: ["rede"],
      bola_recebida: ["rapida"],
      estado_atleta: ["atrasado"],
      intencao: ["construir"],
      causa_provavel: ["pressa"],
      gatilho_mental: ["ponto_importante"],
      ajuste: ["alvo_maior"],
    },
  },
  {
    title: "Voleio no corredor",
    fields: {
      golpe: ["voleio"],
      resultado_erro: ["fora_lateral"],
      bola_recebida: ["curta"],
      estado_atleta: ["confortavel"],
      intencao: ["finalizar"],
      causa_provavel: ["alvo"],
      gatilho_mental: ["ponto_importante"],
      ajuste: ["alvo_maior"],
    },
  },
];

const protocolos = [
  {
    id: "recomeca",
    nome: "RECOMEÇA",
    frase: "Eu volto para o ponto seguinte sem carregar o erro anterior.",
    img: "assets/protocolos/recomeca.webp",
    quando: "Exemplo: usei depois de errar uma bola fácil no game apertado.",
    ajudou: "Exemplo: ajudou a não transformar um erro em dois.",
  },
  {
    id: "4-6-ponto",
    nome: "4-6-PONTO",
    frase: "Eu organizo a mente entre um ponto e outro.",
    img: "assets/protocolos/4-6-ponto.webp",
    quando: "Exemplo: usei antes de sacar ou devolver em ponto importante.",
    ajudou: "Exemplo: ajudou a baixar a pressa e escolher melhor.",
  },
  {
    id: "decona",
    nome: "DECONA",
    frase: "Descreva. Corrija. Não ataque.",
    img: "assets/protocolos/decona.webp",
    quando: "Exemplo: usei quando percebi que estava brigando comigo mesmo.",
    ajudou: "Exemplo: ajudou a corrigir sem me destruir por dentro.",
  },
  {
    id: "doeu-valeu",
    nome: "DOEU-VALEU",
    frase: "Eu transformo o erro em informação de treino.",
    img: "assets/protocolos/doeu-valeu.webp",
    quando: "Exemplo: usei quando perdi um ponto que doeu muito.",
    ajudou: "Exemplo: ajudou a achar algo que fiz bem e valeu à pena.",
  },
  {
    id: "sustenta",
    nome: "SUSTENTA",
    frase: "Eu fico no ponto até a chance aparecer.",
    img: "assets/protocolos/sustenta.webp",
    quando: "Exemplo: usei quando a bola vinha alta, funda ou difícil.",
    ajudou: "Exemplo: ajudou a não tentar finalizar sem estar pronto.",
  },
  {
    id: "assuma-o-comando",
    nome: "ASSUMA O COMANDO",
    frase:
      "Mesmo após perder um set, eu entro no ponto com intenção, presença e responsabilidade.",
    img: "assets/protocolos/assuma-o-comando.webp",
    quando: "Exemplo: usei quando percebi que eu estava desanimado.",
    ajudou: "Exemplo: ajudou a não entregar o ponto.",
  },
  {
    id: "confia",
    nome: "CONFIA",
    frase: "Eu faço a minha parte e entrego o que não controlo.",
    img: "assets/protocolos/confia.webp",
    quando: "Exemplo: usei quando senti medo no fim do jogo.",
    ajudou:
      "Exemplo: ajudou a jogar o ponto possível sem tentar controlar tudo.",
  },
];

const AvelitrixStore = {
  key: "avelitrix_registros_v4",
  legacyKey: "avelitrix_registros_v3",
  async save(record) {
    // Futuro Supabase:
    // return supabase.from('avelitrix_registros').upsert(record);
    const records = this.all();
    const index = records.findIndex((item) => item.id === record.id);
    if (index >= 0) records[index] = record;
    else records.push(record);
    localStorage.setItem(this.key, JSON.stringify(records));
    return record;
  },
  all() {
    try {
      const current = JSON.parse(localStorage.getItem(this.key));
      if (Array.isArray(current)) return current;
      const legacy = JSON.parse(localStorage.getItem(this.legacyKey));
      return Array.isArray(legacy) ? legacy : [];
    } catch {
      return [];
    }
  },
  byDate(date) {
    return this.all().filter((item) => item.data === date);
  },
  byId(id) {
    return this.all().find((item) => item.id === id);
  },
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function kindLabel(kind) {
  if (kind === "treino") return "Treino";
  if (kind === "jogo") return "Jogo";
  return "Sem tipo definido";
}

function updateContextLabel() {
  const label = $("#currentContextLabel");
  if (!state.selectedKind) {
    label.textContent = `Diário do dia • ${state.selectedDate || ""}`;
    return;
  }
  label.textContent = `Registro de ${kindLabel(state.selectedKind).toLowerCase()} • ${state.selectedDate}`;
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
  $("#backBtn").classList.toggle("hidden", name === "home");
  updateContextLabel();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cleanExample(value, element) {
  if (!element || element.dataset.example !== "true") return value.trim();
  return value.trim() === element.defaultValue.trim() ? "" : value.trim();
}

function uniqueId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getAll(formData, name) {
  return formData.getAll(name).map((item) => String(item));
}

function prettyValue(value) {
  const raw = String(value || "").replaceAll("_", " ").trim();
  const map = {
    rapida: "rápida",
    nao: "não",
    "nao pensei": "não pensei",
    reconstrui: "reconstruí",
    angulo: "ângulo",
    devolucao: "devolução",
    "fora fundo": "fora no fundo",
    "fora lateral": "fora na lateral",
    "duplo erro": "duplo erro",
    "erro de escolha": "erro de escolha",
    "longe bola": "longe da bola",
    confortavel: "confortável",
    movimentacao: "movimentação",
    "ponto importante": "ponto importante",
    "depois erro facil": "após erro fácil",
    "inicio lento": "início lento",
    "adversario passador": "adversário passador",
    reclamacao: "reclamação",
    "construir antes": "construir antes",
    "alvo maior": "alvo maior",
    "profundidade centro": "profundidade no centro",
    "ajuste pernas": "ajuste de pernas",
    "protocolo mental": "protocolo mental",
    fh: "FH",
    bh: "BH",
  };
  return map[raw] || raw;
}

function prettyValues(values) {
  if (!values || values.length === 0) return "—";
  return values.map(prettyValue).join(" + ");
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

function findRadarPresetByTitle(title) {
  const normalized = normalizeText(title);
  return radarPresets.find((preset) => normalizeText(preset.title) === normalized);
}

function applyRadarPreset(preset) {
  const form = $("#radarForm");
  if (!form || !preset) return;
  radarFields.forEach((field) => {
    setCheckedValues(form, field.name, preset.fields[field.name] || []);
  });
  updateRadarView();
}

function recordSvgIcon(modulo) {
  if (modulo === "rota") {
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="10" width="34" height="28" rx="8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M24 10v28" stroke="currentColor" stroke-width="1.8" opacity=".7"/><path d="M12 31c8-4 16-9 24-16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="16" cy="29" r="2.4" fill="currentColor"/></svg>`;
  }
  if (modulo === "radar") {
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="24" cy="24" r="9" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".8"/><path d="M24 24L34 16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="34" cy="16" r="3" fill="currentColor"/></svg>`;
  }
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7l4.7 10.1L40 18.7l-8 7.6 1.9 11.3L24 32.3 14.1 37.6 16 26.3 8 18.7l11.3-1.6z" fill="currentColor"/></svg>`;
}

function recordLineIcon(moduleName, key) {
  const icons = {
    rota: {
      bola_recebida: `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="4" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="10" r="2.2" fill="currentColor"/></svg>`,
      intencao: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 14h4V8H4zm8 0h4V5h-4z" fill="currentColor"/></svg>`,
      jogada: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 14c5-2 8-5 14-10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="5" cy="13" r="1.8" fill="currentColor"/></svg>`,
      resposta_adversario: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 6l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      decisao_seguinte: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 6v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      proxima_bola: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="6" cy="10" r="2" fill="currentColor"/><path d="M9 10h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M13 6l3 4-3 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    },
    radar: {
      golpe: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 14c4-2 7-4 12-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="5" cy="13" r="1.8" fill="currentColor"/></svg>`,
      resultado_erro: `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4" width="14" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 10h10" stroke="currentColor" stroke-width="1.6"/></svg>`,
      bola_recebida: `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="4" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="13" cy="10" r="2.2" fill="currentColor"/></svg>`,
      estado_atleta: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="6" r="2" fill="currentColor"/><path d="M10 8v5M6 18l4-5 4 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      intencao: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 15h4V9H3zm5 0h4V6H8zm5 0h4V3h-4z" fill="currentColor"/></svg>`,
      causa_provavel: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="2.2" fill="currentColor"/></svg>`,
      gatilho_mental: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3l2.1 4.3L17 8l-3.5 3.2.8 4.8L10 13.7 5.7 16l.8-4.8L3 8l4.9-.7z" fill="currentColor"/></svg>`,
      ajuste: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l3 3 9-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    },
    protocolo: {
      default: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3l1.9 3.9 4.3.6-3.1 3 .7 4.2-3.8-2-3.8 2 .7-4.2-3.1-3 4.3-.6z" fill="currentColor"/></svg>`,
    },
  };
  return icons[moduleName]?.[key] || icons[moduleName]?.default || icons.protocolo.default;
}

function summaryRow(label, value, moduleName, key) {
  return `<div><dt><span class="line-icon line-icon-${moduleName}">${recordLineIcon(moduleName, key)}</span><span>${label}</span></dt><dd>${value}</dd></div>`;
}

function protocolMiniRow(label, value) {
  return `<div class="protocol-mini ${value > 0 ? "active" : ""}"><span class="protocol-mini-name"><i class="line-icon line-icon-protocolo">${recordLineIcon("protocolo", "default")}</i><span>${label}</span></span><b>${value}%</b></div>`;
}

function firstProtocolSummary(record) {
  const selected = record.protocolos || [];
  if (!selected.length) return "Nenhum protocolo marcado";
  return (
    selected
      .slice(0, 3)
      .map((item) => `${item.protocoloNome}: ${item.percentual}%`)
      .join(" • ") + (selected.length > 3 ? ` • +${selected.length - 3}` : "")
  );
}

function renderRotaRecordCard(record) {
  const r = record.respostas || {};
  return `
    <button class="record-card record-route-card" type="button" data-record-id="${record.id}">
      <div class="record-headline">
        <div class="record-leading-icon icon-jar">${recordSvgIcon("rota")}</div>
        <div class="record-card-body">
          <div class="record-card-top">
            <div><span class="eyebrow">JAR</span><strong>${record.moduloLabel} • ${kindLabel(record.tipo)}</strong></div>
            <small>${formatTime(record.criadoEm)}</small>
          </div>
          <p class="record-title">${record.titulo || "Registro sem título"}</p>
        </div>
      </div>
      <div class="mini-route-line compact">
        <span></span><i></i><span></span><i></i><span></span><i></i><span></span><i></i><span></span><i></i><span></span>
      </div>
      <dl class="route-summary record-summary">
        ${summaryRow("Bola Recebida", prettyValues(r.bola_recebida), "rota", "bola_recebida")}
        ${summaryRow("Minha Intenção", prettyValues(r.intencao), "rota", "intencao")}
        ${summaryRow("Minha Jogada", prettyValues(r.jogada), "rota", "jogada")}
        ${summaryRow("Resposta do Adversário", prettyValues(r.resposta_adversario), "rota", "resposta_adversario")}
        ${summaryRow("Entendi a decisão do Adversário?", prettyValues(r.decisao_seguinte), "rota", "decisao_seguinte")}
        ${summaryRow("Recebi a bola que queria?", prettyValues(r.proxima_bola), "rota", "proxima_bola")}
      </dl>
    </button>`;
}

function renderProtocolRecordCard(record) {
  const items = record.protocolos || [];
  const map = new Map(items.map((item) => [item.protocoloId, item]));
  const protocolRows = protocolos
    .map((p) => {
      const found = map.get(p.id);
      const value = found ? Number(found.percentual || 0) : 0;
      return protocolMiniRow(p.nome, value);
    })
    .join("");

  return `
    <button class="record-card record-comet-card" type="button" data-record-id="${record.id}">
      <div class="record-headline">
        <div class="record-leading-icon icon-mental">${recordSvgIcon("protocolos")}</div>
        <div class="record-card-body">
          <div class="record-card-top">
            <div><span class="eyebrow">MENTAL</span><strong>${record.moduloLabel} • ${kindLabel(record.tipo)}</strong></div>
            <small>${formatTime(record.criadoEm)}</small>
          </div>
          <p class="record-title">${record.titulo || "Registro sem título"}</p>
        </div>
      </div>
      <p class="record-hint">${firstProtocolSummary(record)}</p>
      <div class="protocol-record-grid">${protocolRows}</div>
    </button>`;
}


function renderRadarRecordCard(record) {
  const r = record.respostas || {};
  const primary = [
    prettyValues(r.golpe),
    prettyValues(r.resultado_erro),
    prettyValues(r.causa_provavel),
  ].filter((item) => item && item !== "—").join(" • ");

  return `
    <button class="record-card record-radar-card" type="button" data-record-id="${record.id}">
      <div class="record-headline">
        <div class="record-leading-icon icon-ajustes">${recordSvgIcon("radar")}</div>
        <div class="record-card-body">
          <div class="record-card-top">
            <div><span class="eyebrow">AJUSTES</span><strong>Análise de Erros • ${kindLabel(record.tipo)}</strong></div>
            <small>${formatTime(record.criadoEm)}</small>
          </div>
          <p class="record-title">${record.titulo || "Registro sem título"}</p>
        </div>
      </div>
      <p class="record-hint">${primary || "Erro percebido ainda sem padrão definido"}</p>
      <dl class="route-summary record-summary radar-record-summary">
        ${summaryRow("Golpe", prettyValues(r.golpe), "radar", "golpe")}
        ${summaryRow("Erro", prettyValues(r.resultado_erro), "radar", "resultado_erro")}
        ${summaryRow("Bola", prettyValues(r.bola_recebida), "radar", "bola_recebida")}
        ${summaryRow("Estado", prettyValues(r.estado_atleta), "radar", "estado_atleta")}
        ${summaryRow("Intenção", prettyValues(r.intencao), "radar", "intencao")}
        ${summaryRow("Causa", prettyValues(r.causa_provavel), "radar", "causa_provavel")}
        ${summaryRow("Gatilho", prettyValues(r.gatilho_mental), "radar", "gatilho_mental")}
        ${summaryRow("Ajuste", prettyValues(r.ajuste), "radar", "ajuste")}
      </dl>
    </button>`;
}

function buildRadarHypothesis(respostas = {}) {
  const golpe = prettyValues(respostas.golpe);
  const erro = prettyValues(respostas.resultado_erro);
  const bola = prettyValues(respostas.bola_recebida);
  const estado = prettyValues(respostas.estado_atleta);
  const intencao = prettyValues(respostas.intencao);
  const causa = prettyValues(respostas.causa_provavel);
  const ajuste = prettyValues(respostas.ajuste);

  if ([golpe, erro, causa, ajuste].every((item) => item === "—")) {
    return "Preencha os campos para formar uma hipótese de treino.";
  }

  return `Hipótese: o erro ${erro !== "—" ? erro : "percebido"}${golpe !== "—" ? ` em ${golpe}` : ""} aparece quando a bola chega ${bola !== "—" ? bola : "em condição difícil"} e o atleta está ${estado !== "—" ? estado : "sem leitura clara"}. A intenção foi ${intencao !== "—" ? intencao : "não definida"}; a causa provável é ${causa !== "—" ? causa : "a confirmar"}. Ajuste sugerido: ${ajuste !== "—" ? ajuste : "registrar novamente após o próximo treino"}.`;
}

function renderRecords() {
  const list = $("#recordsList");
  const records = AvelitrixStore.byDate(state.selectedDate).sort(
    (a, b) => new Date(b.criadoEm) - new Date(a.criadoEm),
  );
  if (!records.length) {
    list.innerHTML =
      '<p class="muted">Nenhum registro salvo para este dia.</p>';
    return;
  }
  list.innerHTML = records
    .map((record) => {
      if (record.modulo === "protocolos") return renderProtocolRecordCard(record);
      if (record.modulo === "radar") return renderRadarRecordCard(record);
      return renderRotaRecordCard(record);
    })
    .join("");
}

function renderProtocolos() {
  const grid = $("#protocolGrid");
  const template = $("#protocolTemplate");
  grid.innerHTML = "";

  protocolos.forEach((protocolo) => {
    const node = template.content.cloneNode(true);
    const card = $(".protocol-card", node);
    const button = $(".protocol-image-zone", node);
    const img = $("img", node);
    const title = $("h3", node);
    const frase = $(".protocol-frase", node);
    const when = $(".when-field", node);
    const help = $(".help-field", node);

    card.dataset.protocolId = protocolo.id;
    card.dataset.value = "0";
    img.src = protocolo.img;
    img.alt = protocolo.nome;
    img.onerror = () => {
      img.style.display = "none";
    };
    img.onload = () => {
      img.style.display = "block";
      $(".placeholder-protocol", card)?.remove();
    };
    title.textContent = protocolo.nome;
    frase.textContent = protocolo.frase;
    when.value = protocolo.quando;
    when.defaultValue = protocolo.quando;
    help.value = protocolo.ajudou;
    help.defaultValue = protocolo.ajudou;

    attachHoldProgress(card, button);
    grid.appendChild(node);
  });
}

function setProtocolValue(card, value) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  card.dataset.value = String(clamped);
  const circumference = 2 * Math.PI * 36;
  $(".ring-fill", card).style.strokeDashoffset = String(
    circumference * (1 - clamped / 100),
  );
  $(".percent-label", card).textContent = `${clamped}%`;
}

function attachHoldProgress(card, button) {
  let start = 0;
  let frame = null;
  let isPressing = false;
  let moved = false;

  const duration = 1200; // 2 segundos até 100%
  const tapLimit = 280; // toque curto até 280 ms vira 100% direto

  button.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  button.addEventListener("selectstart", (event) => {
    event.preventDefault();
  });

  button.addEventListener("dragstart", (event) => {
    event.preventDefault();
  });

  const stopFrame = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  };

  const update = (time) => {
    if (!isPressing) return;

    const elapsed = time - start;
    const percent = Math.min(100, (elapsed / duration) * 100);

    setProtocolValue(card, percent);

    if (percent < 100) {
      frame = requestAnimationFrame(update);
    }
  };

  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();

    isPressing = true;
    moved = false;
    start = performance.now();

    try {
      button.setPointerCapture(event.pointerId);
    } catch (error) {
      // Alguns navegadores móveis podem não aceitar pointer capture.
    }

    stopFrame();
    frame = requestAnimationFrame(update);
  });

  button.addEventListener("pointermove", () => {
    moved = true;
  });

  button.addEventListener("pointerup", (event) => {
    event.preventDefault();

    const elapsed = performance.now() - start;

    isPressing = false;
    stopFrame();

    try {
      button.releasePointerCapture(event.pointerId);
    } catch (error) {
      // Ignora se o navegador já tiver liberado o ponteiro.
    }

    if (!moved && elapsed <= tapLimit) {
      const current = Number(card.dataset.value || 0);
      setProtocolValue(card, current >= 100 ? 0 : 100);
      return;
    }

    const proportional = Math.min(100, (elapsed / duration) * 100);
    setProtocolValue(card, proportional);
  });

  button.addEventListener("pointercancel", () => {
    isPressing = false;
    stopFrame();
  });

  button.addEventListener("pointerleave", () => {
    if (!isPressing) return;
    isPressing = false;
    stopFrame();
  });
}

function updateRotaView() {
  const form = $("#rotaForm");
  const fd = new FormData(form);
  rotaSteps.forEach((step, index) => {
    const values = getAll(fd, step.name);
    const item = $(`#routeSummary div:nth-child(${index + 1}) dd`);
    if (item) item.textContent = prettyValues(values);
  });
  setRotaStep(state.rotaStep, false);
}

function setRotaStep(step, scroll = true) {
  state.rotaStep = Math.max(1, Math.min(6, Number(step)));
  $$(".path-step").forEach((block) =>
    block.classList.toggle(
      "active",
      Number(block.dataset.step) === state.rotaStep,
    ),
  );
  $$("#rotaRail .path-dot").forEach((dot) => {
    const n = Number(dot.dataset.step);
    dot.classList.toggle("active", n === state.rotaStep);
    dot.classList.toggle("done", n < state.rotaStep);
  });
  $$("#rotaRail .path-line").forEach((line, i) =>
    line.classList.toggle("done", i + 1 < state.rotaStep),
  );
  const current = rotaSteps.find((item) => item.n === state.rotaStep);
  $("#routeProgressText").textContent =
    `Etapa ${state.rotaStep} de 6 • ${current.progress}`;
  if (scroll)
    $(".route-progress-panel")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
}

function setupRotaHelpers() {
  $("#guidedMode").addEventListener("change", (event) => {
    $("#rotaForm").classList.toggle("guided-mode", event.target.checked);
  });

  $$("#rotaRail .path-dot").forEach((dot) =>
    dot.addEventListener("click", () => setRotaStep(dot.dataset.step)),
  );
  $$(".next-step-btn").forEach((btn) =>
    btn.addEventListener("click", () => setRotaStep(state.rotaStep + 1)),
  );
  $$(".prev-step-btn").forEach((btn) =>
    btn.addEventListener("click", () => setRotaStep(state.rotaStep - 1)),
  );
  $("#rotaForm").addEventListener("change", updateRotaView);
}

function resetRotaForm() {
  const form = $("#rotaForm");
  form.reset();
  $("#rotaTitle").value = "";
  $("#rotaObs").value = $("#rotaObs").defaultValue;
  $$('#rotaForm input[type="checkbox"]').forEach((input) => {
    input.checked = false;
  });
  state.rotaStep = 1;
  updateRotaView();
}


function updateRadarView() {
  const form = $("#radarForm");
  if (!form) return;
  const fd = new FormData(form);
  const respostas = {};
  radarFields.forEach((field, index) => {
    respostas[field.name] = getAll(fd, field.name);
    const item = $(`#radarSummary div:nth-child(${index + 1}) dd`);
    if (item) item.textContent = prettyValues(respostas[field.name]);
  });
  const hypothesis = $("#radarHypothesis");
  if (hypothesis) hypothesis.textContent = buildRadarHypothesis(respostas);
}

function resetRadarForm() {
  const form = $("#radarForm");
  if (!form) return;
  form.reset();
  const titleField = $("#radarTitle");
  if (titleField) titleField.value = "";
  $("#radarObs").value = $("#radarObs").defaultValue;
  $$('#radarForm input[type="checkbox"]').forEach((input) => {
    input.checked = false;
  });
  updateRadarView();
}

function loadRadarRecord(record) {
  resetRadarForm();
  state.editingRecordId = record.id;
  state.selectedModule = "radar";
  state.selectedKind = record.tipo;
  state.selectedDate = record.data;
  $("#entryDate").value = record.data;
  $("#radarTitle").value = record.titulo || "";
  const respostas = record.respostas || {};
  const form = $("#radarForm");
  radarFields.forEach((field) =>
    setCheckedValues(form, field.name, respostas[field.name] || []),
  );
  $("#radarObs").value = record.observacao || $("#radarObs").defaultValue;
  updateRadarView();
  showScreen("radar");
}

function setupRadarHelpers() {
  const form = $("#radarForm");
  if (!form) return;
  form.addEventListener("change", updateRadarView);

  const titleField = $("#radarTitle");
  if (titleField) {
    const maybeApplyPreset = () => {
      const preset = findRadarPresetByTitle(titleField.value);
      if (preset) applyRadarPreset(preset);
    };
    titleField.addEventListener("input", maybeApplyPreset);
    titleField.addEventListener("change", maybeApplyPreset);
    titleField.addEventListener("blur", maybeApplyPreset);
  }
}

function resetProtocolosForm() {
  $("#protocolosForm").reset();
  renderProtocolos();
}

function setCheckedValues(form, name, values = []) {
  $$(`input[name="${name}"]`, form).forEach((input) => {
    input.checked = values.includes(input.value);
  });
}

function loadRotaRecord(record) {
  resetRotaForm();
  state.editingRecordId = record.id;
  state.selectedModule = "rota";
  state.selectedKind = record.tipo;
  state.selectedDate = record.data;
  $("#entryDate").value = record.data;
  $("#rotaTitle").value = record.titulo || "";
  const respostas = record.respostas || {};
  const form = $("#rotaForm");
  rotaSteps.forEach((step) =>
    setCheckedValues(form, step.name, respostas[step.name] || []),
  );
  $("#rotaObs").value = record.observacao || $("#rotaObs").defaultValue;
  state.rotaStep = 1;
  updateRotaView();
  showScreen("rota");
}

function loadProtocolosRecord(record) {
  resetProtocolosForm();
  state.editingRecordId = record.id;
  state.selectedModule = "protocolos";
  state.selectedKind = record.tipo;
  state.selectedDate = record.data;
  $("#entryDate").value = record.data;
  $("#protocolosTitle").value = record.titulo || "";
  const map = new Map(
    (record.protocolos || []).map((item) => [item.protocoloId, item]),
  );
  $$(".protocol-card", $("#protocolosForm")).forEach((card) => {
    const item = map.get(card.dataset.protocolId);
    if (!item) return;
    setProtocolValue(card, item.percentual || 0);
    const when = $(".when-field", card);
    const help = $(".help-field", card);
    when.value = item.quandoUsei || when.defaultValue;
    help.value = item.comoAjudou || help.defaultValue;
  });
  showScreen("protocolos");
}

function openRecord(recordId) {
  const record = AvelitrixStore.byId(recordId);
  if (!record) return;
  if (record.modulo === "protocolos") loadProtocolosRecord(record);
  else if (record.modulo === "radar") loadRadarRecord(record);
  else loadRotaRecord(record);
}

function setupNavigation() {
  $("#entryDate").value = todayISO();
  state.selectedDate = $("#entryDate").value;
  renderRecords();
  updateContextLabel();

  $("#entryDate").addEventListener("change", (event) => {
    state.selectedDate = event.target.value;
    renderRecords();
    updateContextLabel();
  });

  $("#recordsList").addEventListener("click", (event) => {
    const card = event.target.closest("[data-record-id]");
    if (card) openRecord(card.dataset.recordId);
  });

  $("#newRecordBtn").addEventListener("click", () => {
    state.editingRecordId = null;
    state.selectedKind = null;
    state.selectedModule = null;
    showScreen("context");
  });

  $$(".context-choice").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedKind = button.dataset.kind;
      state.editingRecordId = null;
      state.selectedModule = null;
      showScreen("module");
    });
  });

  $("#changeKindBtn").addEventListener("click", () => {
    state.editingRecordId = null;
    state.selectedKind = null;
    state.selectedModule = null;
    showScreen("context");
  });

  $$(".module-card").forEach((button) => {
    button.addEventListener("click", () => {
      state.editingRecordId = null;
      state.selectedModule = button.dataset.module;
      if (!state.selectedKind) {
        showScreen("context");
        return;
      }
      if (state.selectedModule === "rota") resetRotaForm();
      if (state.selectedModule === "radar") resetRadarForm();
      if (state.selectedModule === "protocolos") resetProtocolosForm();
      showScreen(state.selectedModule);
    });
  });

  $("#backBtn").addEventListener("click", () => {
    if (screens.context.classList.contains("active")) {
      state.editingRecordId = null;
      state.selectedKind = null;
      state.selectedModule = null;
      showScreen("home");
      return;
    }

    if (screens.module.classList.contains("active")) {
      state.editingRecordId = null;
      state.selectedKind = null;
      state.selectedModule = null;
      showScreen("context");
      return;
    }

    if (
      screens.rota.classList.contains("active") ||
      screens.radar.classList.contains("active") ||
      screens.protocolos.classList.contains("active")
    ) {
      if (state.editingRecordId) {
        state.editingRecordId = null;
        showScreen("home");
        return;
      }
      showScreen("module");
      return;
    }

    showScreen("home");
  });
}

function setupExampleFields() {
  document.addEventListener("focusin", (event) => {
    if (
      event.target.matches('textarea[data-example="true"]') &&
      event.target.value === event.target.defaultValue
    ) {
      event.target.value = "";
    }
  });
}

function setupForms() {
  $("#rotaForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    const existing = state.editingRecordId
      ? AvelitrixStore.byId(state.editingRecordId)
      : null;
    const record = {
      id: existing?.id || uniqueId(),
      modulo: "rota",
      moduloLabel: modules.rota.label,
      tipo: state.selectedKind,
      data: state.selectedDate,
      criadoEm: existing?.criadoEm || new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
      titulo: String(fd.get("titulo") || "").trim(),
      respostas: {
        bola_recebida: getAll(fd, "bola_recebida"),
        intencao: getAll(fd, "intencao"),
        jogada: getAll(fd, "jogada"),
        resposta_adversario: getAll(fd, "resposta_adversario"),
        decisao_seguinte: getAll(fd, "decisao_seguinte"),
        proxima_bola: getAll(fd, "proxima_bola"),
      },
      observacao: cleanExample(
        String(fd.get("observacao") || ""),
        $("#rotaObs"),
      ),
    };
    await AvelitrixStore.save(record);
    state.editingRecordId = null;
    resetRotaForm();
    renderRecords();
    showScreen("home");
  });


  $("#radarForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    const existing = state.editingRecordId
      ? AvelitrixStore.byId(state.editingRecordId)
      : null;
    const respostas = {};
    radarFields.forEach((field) => {
      respostas[field.name] = getAll(fd, field.name);
    });
    const record = {
      id: existing?.id || uniqueId(),
      modulo: "radar",
      moduloLabel: modules.radar.label,
      tipo: state.selectedKind,
      data: state.selectedDate,
      criadoEm: existing?.criadoEm || new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
      titulo: String(fd.get("titulo") || "").trim(),
      respostas,
      hipotese: buildRadarHypothesis(respostas),
      observacao: cleanExample(
        String(fd.get("observacao") || ""),
        $("#radarObs"),
      ),
    };
    await AvelitrixStore.save(record);
    state.editingRecordId = null;
    resetRadarForm();
    renderRecords();
    showScreen("home");
  });

  $("#protocolosForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    const existing = state.editingRecordId
      ? AvelitrixStore.byId(state.editingRecordId)
      : null;
    const items = $$(".protocol-card", form)
      .map((card) => ({
        protocoloId: card.dataset.protocolId,
        protocoloNome:
          protocolos.find((p) => p.id === card.dataset.protocolId)?.nome ||
          card.dataset.protocolId,
        percentual: Number(card.dataset.value || 0),
        quandoUsei: cleanExample(
          $(".when-field", card).value,
          $(".when-field", card),
        ),
        comoAjudou: cleanExample(
          $(".help-field", card).value,
          $(".help-field", card),
        ),
      }))
      .filter(
        (item) => item.percentual > 0 || item.quandoUsei || item.comoAjudou,
      );

    const record = {
      id: existing?.id || uniqueId(),
      modulo: "protocolos",
      moduloLabel: modules.protocolos.label,
      tipo: state.selectedKind,
      data: state.selectedDate,
      criadoEm: existing?.criadoEm || new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
      titulo: String(fd.get("titulo") || "").trim(),
      protocolos: items,
    };
    await AvelitrixStore.save(record);
    state.editingRecordId = null;
    resetProtocolosForm();
    renderRecords();
    showScreen("home");
  });

  $("#exportDayBtn").addEventListener("click", () => {
    const data = AvelitrixStore.byDate(state.selectedDate);
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `avelitrix-${state.selectedDate}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  });
}

renderProtocolos();
setupNavigation();
setupExampleFields();
setupForms();
setupRotaHelpers();
setupRadarHelpers();
updateRotaView();
updateRadarView();
