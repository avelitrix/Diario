if(window.__avelitrixEarlyDebugLog) window.__avelitrixEarlyDebugLog("ok","app.js começou a executar");
/* Avelitrix — protótipo local.
   Preparado para futura integração com Supabase: ver objeto AvelitrixStore. */


/* Debug visual opcional: abrir com ?debug=1#home */
const AvelitrixDebug = (() => {
  const params = new URLSearchParams(window.location.search || "");
  const enabled = params.has("debug") || params.get("debug") === "1";
  const lines = [];
  let panel = null;
  let bodyEl = null;
  const now = () => new Date().toLocaleTimeString("pt-BR", { hour12: false });
  const stringify = (value) => {
    try {
      if (value instanceof Error) return `${value.name}: ${value.message}`;
      if (typeof value === "string") return value;
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  };
  const ensurePanel = () => {
    if (!enabled || panel) return panel;
    bodyEl = document.body;
    if (!bodyEl) return null;
    const style = document.createElement("style");
    style.textContent = `
      #avelitrixDebugPanel{position:fixed;left:8px;right:8px;bottom:8px;z-index:999999;border:1px solid rgba(164,255,210,.55);background:rgba(2,12,18,.94);color:#eaffff;border-radius:14px;font:12px/1.35 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;box-shadow:0 12px 35px rgba(0,0,0,.45);max-height:38vh;display:flex;flex-direction:column;overflow:hidden}
      #avelitrixDebugPanel.collapsed{max-height:42px}
      #avelitrixDebugHead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(164,255,210,.2);background:rgba(14,42,52,.9);font-weight:800}
      #avelitrixDebugHead button{border:1px solid rgba(164,255,210,.3);border-radius:10px;background:rgba(10,35,43,.85);color:#fff;padding:4px 7px;font:inherit}
      #avelitrixDebugLog{padding:8px 10px;overflow:auto;white-space:pre-wrap;word-break:break-word}
      #avelitrixDebugLog .ok{color:#baffdb}.warn{color:#ffd979}.err{color:#ff9b9b}.info{color:#9feaff}
    `;
    document.head.appendChild(style);
    panel = document.createElement("div");
    panel.id = "avelitrixDebugPanel";
    panel.innerHTML = `<div id="avelitrixDebugHead"><span>AVELITRIX DEBUG</span><span><button type="button" id="avelitrixDebugCopy">copiar</button><button type="button" id="avelitrixDebugMin">min</button></span></div><div id="avelitrixDebugLog"></div>`;
    bodyEl.appendChild(panel);
    panel.querySelector("#avelitrixDebugMin").addEventListener("click", () => panel.classList.toggle("collapsed"));
    panel.querySelector("#avelitrixDebugCopy").addEventListener("click", async () => {
      const text = lines.map((l) => `[${l.time}] ${l.level.toUpperCase()} ${l.msg}`).join("\n");
      try { await navigator.clipboard.writeText(text); log("ok", "logs copiados para a área de transferência"); }
      catch { log("warn", "não consegui copiar; use print da tela"); }
    });
    return panel;
  };
  const repaint = () => {
    if (!enabled) return;
    const p = ensurePanel();
    if (!p) return;
    const logEl = p.querySelector("#avelitrixDebugLog");
    logEl.innerHTML = lines.slice(-80).map((l) => `<div class="${l.level}">[${l.time}] ${l.level.toUpperCase()} ${l.msg}</div>`).join("");
    logEl.scrollTop = logEl.scrollHeight;
  };
  const log = (level, ...parts) => {
    const msg = parts.map(stringify).join(" ");
    lines.push({ time: now(), level, msg });
    if (enabled) repaint();
    if (level === "err") console.error("[AvelitrixDebug]", msg);
    else if (level === "warn") console.warn("[AvelitrixDebug]", msg);
    else console.log("[AvelitrixDebug]", msg);
  };
  if (enabled) {
    document.addEventListener("DOMContentLoaded", () => {
      ensurePanel();
      log("ok", "debug ligado", location.href);
      log("info", "userAgent", navigator.userAgent);
      log("info", "viewport", `${window.innerWidth}x${window.innerHeight}`, "dpr", window.devicePixelRatio);
      try { log("info", "localStorage keys", Object.keys(localStorage).join(", ") || "vazio"); } catch (e) { log("err", "localStorage indisponível", e); }
      if (navigator.serviceWorker) {
        navigator.serviceWorker.getRegistration().then((reg) => log("info", "serviceWorker", reg ? (reg.active?.scriptURL || "registrado sem active") : "sem registro")).catch((e) => log("err", "SW getRegistration", e));
      } else {
        log("warn", "serviceWorker não suportado");
      }
      document.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", () => log("err", "imagem falhou", img.getAttribute("src") || img.alt || "sem src"));
        img.addEventListener("load", () => log("ok", "imagem carregou", img.getAttribute("src") || img.alt || "sem src"), { once: true });
      });
    });
    window.addEventListener("error", (event) => log("err", "window.error", event.message, event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : ""));
    window.addEventListener("unhandledrejection", (event) => log("err", "promise rejection", event.reason));
  }
  return { enabled, log, ok: (...p) => log("ok", ...p), info: (...p) => log("info", ...p), warn: (...p) => log("warn", ...p), err: (...p) => log("err", ...p) };
})();

const screens = {
  home: document.getElementById("homeScreen"),
  context: document.getElementById("contextScreen"),
  module: document.getElementById("moduleScreen"),
  rota: document.getElementById("rotaScreen"),
  radar: document.getElementById("radarScreen"),
  protocolos: document.getElementById("protocolosScreen"),
  bemHoje: document.getElementById("bemHojeScreen"),
};

const state = {
  selectedModule: null,
  selectedKind: null,
  selectedDate: null,
  rotaStep: 1,
  editingRecordId: null,
  metricsStartDate: null,
  metricsEndDate: null,
};

const navigation = {
  currentScreen: "home",
  suppressHistory: false,
};

const modules = {
  rota: { label: "Caminho do Ponto" },
  radar: { label: "Radar do Ponto" },
  protocolos: { label: "Vantagem Emocional", subtitle: "7 Protocolos do Cometa Azul" },
  bemHoje: { label: "O que fiz bem hoje" },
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

function isValidISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function formatDateBR(iso) {
  if (!isValidISODate(iso)) return "";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

function parseDateBR(value) {
  const raw = String(value || "").trim();
  const br = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (br) {
    const iso = `${br[3]}-${br[2]}-${br[1]}`;
    return isValidISODate(iso) ? iso : null;
  }
  return isValidISODate(raw) ? raw : null;
}

function setDateInputValue(input, iso) {
  if (!input) return;
  const safe = isValidISODate(iso) ? iso : todayISO();
  input.dataset.iso = safe;
  input.value = formatDateBR(safe);
  const proxy = input._avelitrixDateProxy;
  if (proxy) proxy.value = safe;
}

function getDateInputValue(input, fallback = todayISO()) {
  const value = input?.dataset?.iso || parseDateBR(input?.value) || fallback;
  return isValidISODate(value) ? value : fallback;
}

function addDaysISO(iso, days) {
  const base = isValidISODate(iso) ? iso : todayISO();
  const date = new Date(`${base}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function setupSafeDatePickerControls() {
  // Mantido como no-op para compatibilidade com versões anteriores.
}

function attachSafeDatePrompt(input, onChange, label = "data") {
  if (!input || input.dataset.nativeDateReady === "1") return;
  input.dataset.nativeDateReady = "1";
  input.setAttribute("readonly", "readonly");
  input.setAttribute("inputmode", "none");
  input.setAttribute("autocomplete", "off");
  input.classList.add("native-date-display");

  const proxy = document.createElement("input");
  proxy.type = "date";
  proxy.className = "native-date-proxy";
  proxy.tabIndex = -1;
  proxy.setAttribute("aria-hidden", "true");
  proxy.value = getDateInputValue(input, todayISO());
  input._avelitrixDateProxy = proxy;
  input.insertAdjacentElement("afterend", proxy);

  const commit = () => {
    const next = proxy.value;
    if (!isValidISODate(next)) return;
    setDateInputValue(input, next);
    if (typeof onChange === "function") onChange(next);
  };
  proxy.addEventListener("change", commit);
  proxy.addEventListener("input", commit);

  const openNativePicker = (event) => {
    event.preventDefault();
    proxy.value = getDateInputValue(input, todayISO());
    try {
      if (typeof proxy.showPicker === "function") proxy.showPicker();
      else proxy.click();
    } catch (error) {
      proxy.focus();
      proxy.click();
    }
  };

  input.addEventListener("click", openNativePicker);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") openNativePicker(event);
  });
}

function kindLabel(kind) {
  if (kind === "treino") return "Treino";
  if (kind === "jogo") return "Jogo";
  return "Sem tipo definido";
}

function updateContextLabel() {
  const label = $("#currentContextLabel");
  if (!label) return;
  if (!state.selectedKind) {
    label.textContent = "";
    return;
  }
  label.textContent = `Registro de ${kindLabel(state.selectedKind).toLowerCase()} • ${formatDateBR(state.selectedDate)}`;
}

function showScreen(name, options = {}) {
  if (!screens[name]) name = "home";
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
  const backBtn = $("#backBtn");
  if (backBtn) backBtn.classList.add("hidden");
  updateContextLabel();

  if (!options.silent && !navigation.suppressHistory && navigation.currentScreen !== name) {
    history.pushState({ screen: name }, "", `#${name}`);
  }
  navigation.currentScreen = name;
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
    forehand: "Forehand",
    backhand: "Backhand",
    competitivo: "fui competitivo",
    corajoso: "fui corajoso",
    sustentei_melhor: "sustentei melhor",
    ataquei_hora_certa: "ataquei na hora certa",
    voltei_depois_erro: "voltei depois do erro",
    movimentei_melhor: "me movimentei melhor",
    saquei_melhor: "saquei melhor",
    devolvi_melhor: "devolvi melhor",
    pensei_melhor: "pensei melhor",
    mantive_atitude: "mantive atitude",
    escutei_treinador: "escutei o treinador",
    ajudei_equipe: "ajudei parceiro/equipe",
    ponto_longo: "ponto longo",
    game_decisivo: "game decisivo",
    treino_fisico: "treino físico",
    paciencia: "paciência",
    resiliencia: "resiliência",
    precisao: "precisão",
    presenca: "presença",
    confianca: "confiança",
    inteligencia: "inteligência",
    nao_recuperei: "não recuperei",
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


function formatDateBR(value) {
  if (!value) return "—";
  try {
    const [year, month, day] = String(value).split("-").map(Number);
    if (!year || !month || !day) return String(value);
    return new Date(year, month - 1, day).toLocaleDateString("pt-BR");
  } catch {
    return String(value);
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
  if (modulo === "bemHoje") {
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 11l3.8 7.8 8.6 1.2-6.2 6 1.5 8.5L24 30.5l-7.7 4 1.5-8.5-6.2-6 8.6-1.2z" fill="currentColor"/></svg>`;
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
      .map((item) => `${item.fase === "segunda" ? "2ª" : item.fase === "primeira" ? "1ª" : ""} ${item.protocoloNome}: ${item.percentual}%`.trim())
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
            <div><span class="eyebrow">JAR</span><strong>${modules.rota.label} • ${kindLabel(record.tipo)}</strong></div>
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
            <div><span class="eyebrow">VANTAGEM EMOCIONAL</span><strong>${modules.protocolos.label} • ${kindLabel(record.tipo)}</strong></div>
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


function renderBemHojeRecordCard(record) {
  const r = record.respostas || {};
  const primary = [
    prettyValues(r.ponto_forte),
    prettyValues(r.qualidade),
    record.forcaRepeticao ? `força ${record.forcaRepeticao}/5` : "",
  ].filter((item) => item && item !== "—").join(" • ");

  return `
    <button class="record-card record-bem-card" type="button" data-record-id="${record.id}">
      <div class="record-headline">
        <div class="record-leading-icon icon-bem">${recordSvgIcon("bemHoje")}</div>
        <div class="record-card-body">
          <div class="record-card-top">
            <div><span class="eyebrow">PONTO FORTE</span><strong>${record.moduloLabel || modules.bemHoje.label} • ${kindLabel(record.tipo)}</strong></div>
            <small>${formatTime(record.criadoEm)}</small>
          </div>
          <p class="record-title">${record.titulo || "Registro sem título"}</p>
        </div>
      </div>
      <p class="record-hint">${primary || "Ponto forte registrado"}</p>
      <dl class="route-summary record-summary bem-record-summary">
        ${summaryRow("O que fiz bem", prettyValues(r.ponto_forte), "bemHoje", "ponto_forte")}
        ${summaryRow("Onde apareceu", prettyValues(r.area), "bemHoje", "area")}
        ${summaryRow("Qualidade", prettyValues(r.qualidade), "bemHoje", "qualidade")}
        ${summaryRow("Força de repetição", record.forcaRepeticao ? `${record.forcaRepeticao}/5` : "—", "bemHoje", "forca")}
      </dl>
    </button>`;
}

function renderRecords() {
  const list = $("#recordsList");
  const records = AvelitrixStore.byDate(state.selectedDate).sort(
    (a, b) => new Date(b.criadoEm) - new Date(a.criadoEm),
  );
  renderOrbitalAvatar();
  if (!records.length) {
    list.innerHTML =
      '<p class="muted">Nenhum registro salvo para este dia.</p>';
    return;
  }
  list.innerHTML = records
    .map((record) => {
      if (record.modulo === "protocolos") return renderProtocolRecordCard(record);
      if (record.modulo === "radar") return renderRadarRecordCard(record);
      if (record.modulo === "bemHoje") return renderBemHojeRecordCard(record);
      return renderRotaRecordCard(record);
    })
    .join("");
}

function renderProtocolos() {
  const template = $("#protocolTemplate");
  const targets = [
    { grid: $("#protocolGridPrimeira"), half: "primeira" },
    { grid: $("#protocolGridSegunda"), half: "segunda" },
  ];

  targets.forEach(({ grid, half }) => {
    if (!grid) return;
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
      card.dataset.phase = half;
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
  setDateInputValue($("#entryDate"), record.data);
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


function resetBemHojeForm() {
  const form = $("#bemHojeForm");
  if (!form) return;
  form.reset();
  $("#bemHojeTitle").value = "";
  $("#bemHojeObs").value = $("#bemHojeObs").defaultValue;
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
  setDateInputValue($("#entryDate"), record.data);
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
  setDateInputValue($("#entryDate"), record.data);
  $("#protocolosTitle").value = record.titulo || "";

  const form = $("#protocolosForm");
  const fases = record.emocionalFases || {};
  setCheckedValues(form, "sentimentos_primeira", fases.primeira?.sentimentos || []);
  setCheckedValues(form, "acontecimentos_primeira", fases.primeira?.acontecimentos || []);
  setCheckedValues(form, "sentimentos_segunda", fases.segunda?.sentimentos || []);
  setCheckedValues(form, "acontecimentos_segunda", fases.segunda?.acontecimentos || []);

  const porquePrimeira = $("#porquePrimeira");
  const porqueSegunda = $("#porqueSegunda");
  if (porquePrimeira) porquePrimeira.value = fases.primeira?.porque || porquePrimeira.defaultValue;
  if (porqueSegunda) porqueSegunda.value = fases.segunda?.porque || porqueSegunda.defaultValue;

  const map = new Map(
    (record.protocolos || []).map((item) => [`${item.fase || "primeira"}:${item.protocoloId}`, item]),
  );
  $$(".protocol-card", form).forEach((card) => {
    const key = `${card.dataset.phase || "primeira"}:${card.dataset.protocolId}`;
    const item = map.get(key) || (!record.emocionalFases ? map.get(`primeira:${card.dataset.protocolId}`) : null);
    if (!item) return;
    setProtocolValue(card, item.percentual || 0);
    const when = $(".when-field", card);
    const help = $(".help-field", card);
    when.value = item.quandoUsei || when.defaultValue;
    help.value = item.comoAjudou || help.defaultValue;
  });
  if (record.custoControleMentalGames !== undefined && record.custoControleMentalGames !== null) {
    const cost = $(`input[name="custo_games"][value="${record.custoControleMentalGames}"]`, form);
    if (cost) cost.checked = true;
  }
  const recovery = $("#recuperacaoMentalObs");
  if (recovery) recovery.value = record.recuperacaoMental || recovery.defaultValue;
  showScreen("protocolos");
}


function loadBemHojeRecord(record) {
  resetBemHojeForm();
  state.editingRecordId = record.id;
  state.selectedModule = "bemHoje";
  state.selectedKind = record.tipo;
  state.selectedDate = record.data;
  setDateInputValue($("#entryDate"), record.data);
  $("#bemHojeTitle").value = record.titulo || "";
  const respostas = record.respostas || {};
  const form = $("#bemHojeForm");
  setCheckedValues(form, "ponto_forte", respostas.ponto_forte || []);
  setCheckedValues(form, "area", respostas.area || []);
  setCheckedValues(form, "qualidade", respostas.qualidade || []);
  if (record.forcaRepeticao) {
    const radio = $(`input[name="forca_repeticao"][value="${record.forcaRepeticao}"]`, form);
    if (radio) radio.checked = true;
  }
  $("#bemHojeObs").value = record.observacao || $("#bemHojeObs").defaultValue;
  showScreen("bemHoje");
}

function openRecord(recordId) {
  const record = AvelitrixStore.byId(recordId);
  if (!record) return;
  if (record.modulo === "protocolos") loadProtocolosRecord(record);
  else if (record.modulo === "radar") loadRadarRecord(record);
  else if (record.modulo === "bemHoje") loadBemHojeRecord(record);
  else loadRotaRecord(record);
}



const orbitalAvatarStates = {
  sem_dados: { label: "Sem dados", img: "assets/avatares/sem_dados.webp", range: "—", zone: "sem leitura", phrase: "Faça um registro para posicionar sua bolinha emocional." },
  frio: { label: "Frio", img: "assets/avatares/frio.webp", range: "x ≤ 4,0", zone: "ativação baixa", phrase: "Ainda falta acender o corpo, a presença e a intenção competitiva." },
  passivo: { label: "Passivo", img: "assets/avatares/passivo.webp", range: "4,1 ≤ x ≤ 5,4", zone: "calmo demais", phrase: "Você esteve regulado, mas ainda pode assumir mais o comando do ponto." },
  focado: { label: "Focado", img: "assets/avatares/focado.webp", range: "5,5 ≤ x ≤ 6,5", zone: "zona ideal", phrase: "Boa zona: presença, leitura, intenção e controle trabalhando juntos." },
  confiante: { label: "Confiante", img: "assets/avatares/confiante.webp", range: "6,6 ≤ x ≤ 7,2", zone: "zona ideal alta", phrase: "Você esteve forte, competitivo e com energia útil. Mantenha critério." },
  tenso: { label: "Tenso", img: "assets/avatares/tenso.webp", range: "7,3 ≤ x ≤ 8,4", zone: "alerta quente", phrase: "A intensidade passou um pouco do ponto. Acione protocolo cedo e jogue com margem." },
  descontrole: { label: "Descontrole", img: "assets/avatares/descontrole.webp", range: "x ≥ 8,5", zone: "quente demais", phrase: "A emoção começou a comandar a decisão. Simplifique, respire e recomece." },
};

function recordDateTime(record) {
  const raw = record?.criadoEm || record?.atualizadoEm || record?.data;
  const parsed = raw ? new Date(raw) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
  if (record?.data) {
    const [year, month, day] = String(record.data).split("-").map(Number);
    return new Date(year, month - 1, day, 12, 0, 0);
  }
  return null;
}

function recordsLast24h() {
  const now = new Date();
  const start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  return AvelitrixStore.all().filter((record) => {
    const dt = recordDateTime(record);
    return dt && dt >= start && dt <= now;
  });
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value === undefined || value === null || value === "") return [];
  return [value];
}

function collectStringsDeep(value, out = []) {
  if (value === undefined || value === null) return out;
  if (Array.isArray(value)) {
    value.forEach((item) => collectStringsDeep(item, out));
    return out;
  }
  if (typeof value === "object") {
    Object.values(value).forEach((item) => collectStringsDeep(item, out));
    return out;
  }
  out.push(String(value).toLowerCase());
  return out;
}

function recordValues(record) {
  const values = [];
  collectStringsDeep(record?.respostas || {}, values);
  collectStringsDeep(record?.emocionalFases || {}, values);
  collectStringsDeep(record?.protocolos || [], values);
  if (record?.recuperacaoMental) values.push(String(record.recuperacaoMental).toLowerCase());
  if (record?.custoControleMentalGames !== undefined && record?.custoControleMentalGames !== null) {
    values.push(`custo_${record.custoControleMentalGames}`.toLowerCase());
  }
  return values;
}

function hasAny(values, keys) {
  return keys.some((key) => values.includes(key) || values.some((value) => value.includes(key)));
}

function protocoloMatches(item, protocolId) {
  const id = String(item?.protocoloId || "").toLowerCase();
  const nome = String(item?.protocoloNome || "").toLowerCase();
  return id === protocolId || id.includes(protocolId) || nome.includes(protocolId);
}

function protocolAverage(records, protocolId, phase = null) {
  const values = records
    .flatMap((record) => record.protocolos || [])
    .filter((item) => protocoloMatches(item, protocolId))
    .filter((item) => !phase || String(item.fase || "primeira").toLowerCase() === phase)
    .map((item) => Number(item.percentual))
    .filter((value) => Number.isFinite(value));
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function protocolPhaseStats(records, protocolId) {
  const primeira = protocolAverage(records, protocolId, "primeira");
  const segunda = protocolAverage(records, protocolId, "segunda");
  const geral = protocolAverage(records, protocolId, null);
  const atual = segunda !== null ? segunda : geral;
  return { primeira, segunda, geral, atual };
}

function addProtocolRecoveryPenalty(stats) {
  const avg = stats?.atual;
  if (avg === null || avg === undefined) return 0;
  let penalty = 0;
  if (avg < 40) penalty = 0.75;
  else if (avg <= 60) penalty = 0.35;

  if (stats.primeira !== null && stats.segunda !== null) {
    const delta = stats.segunda - stats.primeira;
    if (delta >= 20) penalty = Math.max(0, penalty - 0.25);
    if (delta <= -20) penalty += 0.25;
  }
  return penalty;
}

function costToNumber(value) {
  if (value === undefined || value === null || value === "") return null;
  const raw = String(value).toLowerCase().trim();
  if (!raw) return null;
  if (raw.includes("não") || raw.includes("nao")) return 4;
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function pushDetail(details, key, amount, text) {
  if (!details[key]) return;
  details[key].valor += amount;
  const sign = amount >= 0 ? "+" : "-";
  details[key].fatores.push(`${sign}${Math.abs(amount).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} ${text}`);
}

function capComponent(details, key, max) {
  if (details[key].valor > max) {
    details[key].fatores.push(`limitado a ${max.toLocaleString("pt-BR")} para evitar duplicidade de sinais parecidos`);
    details[key].valor = max;
  }
}

function detailSummary(details) {
  return Object.fromEntries(
    Object.entries(details).map(([key, item]) => [key, Number(item.valor.toFixed(2))])
  );
}

function detailsToFactorList(details) {
  return Object.entries(details).flatMap(([key, item]) =>
    item.fatores.map((fator) => `${key}: ${fator}`)
  );
}

function calculateCurveUAvatar(records = recordsLast24h()) {
  if (!records.length) {
    const details = {
      A: { valor: 0, fatores: [] },
      E: { valor: 0, fatores: [] },
      P: { valor: 0, fatores: [] },
      R: { valor: 0, fatores: [] },
      C: { valor: 0, fatores: [] },
      M: { valor: 0, fatores: [] },
    };
    return { stateId: "sem_dados", x: null, fx: null, components: detailSummary(details), details, factors: ["Sem registros nas últimas 24h."] };
  }

  const details = {
    A: { valor: 0, fatores: [] }, // ativação ofensiva / dificuldade da bola
    E: { valor: 0, fatores: [] }, // erros sob calor
    P: { valor: 0, fatores: [] }, // pressão contextual/emocional
    R: { valor: 0, fatores: [] }, // recuperação mental
    C: { valor: 0, fatores: [] }, // controle da próxima bola
    M: { valor: 0, fatores: [] }, // moderadores positivos
  };
  const allValues = records.flatMap(recordValues);
  const globalFlags = new Set();

  records.forEach((record) => {
    const values = recordValues(record);
    const respostas = record.respostas || {};
    const label = record.moduloLabel || record.modulo || "registro";

    if (hasAny(values, ["acelerar"])) pushDetail(details, "A", 0.5, `${label}: intenção acelerar`);
    if (hasAny(values, ["finalizar"])) pushDetail(details, "A", 1.0, `${label}: intenção finalizar`);
    if (hasAny(values, ["atrasado", "longe_bola", "pressionado"])) pushDetail(details, "A", 0.5, `${label}: bola/situação difícil (atrasado, longe ou pressionado)`);

    if (record.modulo === "radar") {
      if (hasAny(asArray(respostas.golpe).map(String), ["fh", "forehand"])) pushDetail(details, "E", 0.5, "Radar: erro em golpe de comando");
      if (hasAny(asArray(respostas.resultado_erro).map(String), ["rede", "fora_lateral"])) pushDetail(details, "E", 0.5, "Radar: erro na rede ou lateral");
    }

    if (hasAny(values, ["nao_pensei"])) pushDetail(details, "C", 1.0, `${label}: não pensou na próxima bola`);
    if (hasAny(asArray(respostas.decisao_seguinte).map(String), ["nao"])) pushDetail(details, "C", 0.5, "Caminho do Ponto: decisão seguinte = não");
    if (hasAny(asArray(respostas.decisao_seguinte).map(String), ["quase"])) pushDetail(details, "C", 0.3, "Caminho do Ponto: decisão seguinte = quase");

    if (hasAny(values, ["construir"]) && hasAny(values, ["atrasado", "longe_bola", "pressionado", "funda", "alta"])) pushDetail(details, "M", 0.5, `${label}: construiu em situação difícil`);
    if (hasAny(asArray(respostas.jogada).map(String), ["cruzada", "profunda", "centro", "corpo"])) pushDetail(details, "M", 0.5, "Caminho do Ponto: jogada com margem/intenção clara");
    if (hasAny(asArray(respostas.proxima_bola).map(String), ["sim"])) pushDetail(details, "M", 0.5, "Caminho do Ponto: próxima bola marcada como sim");

    if (record.modulo === "bemHoje") {
      const bem = record.respostas || {};
      const positivos = [...asArray(bem.ponto_forte), ...asArray(bem.qualidade)].map((v) => String(v).toLowerCase());
      if (hasAny(positivos, ["voltei_depois_erro", "resiliencia", "foco", "disciplina", "confianca", "coragem", "intensidade"])) {
        pushDetail(details, "M", 0.5, "O que fiz bem hoje: qualidade positiva de competição/recuperação");
      }
      const forca = Number(record.forcaRepeticao);
      if (Number.isFinite(forca) && forca >= 4) pushDetail(details, "M", 0.25, "O que fiz bem hoje: força de repetição alta");
    }

    if (record.modulo === "protocolos") {
      const custo = costToNumber(record.custoControleMentalGames);
      if (custo === 0 || custo === 1) pushDetail(details, "M", 0.5, "Vantagem Emocional: custo de controle baixo");
      else if (custo === 2) pushDetail(details, "M", 0.25, "Vantagem Emocional: custo de controle moderado");
      else if (custo !== null && custo >= 3) pushDetail(details, "R", 0.5, "Vantagem Emocional: custo alto até recuperar o controle");
    }
  });

  if (records.filter((record) => record.modulo === "radar").length >= 3) pushDetail(details, "E", 0.3, "Radar: muitos erros próprios registrados no período");

  [
    ["ponto_importante", 0.25, "ponto importante"],
    ["adversario_passador", 0.25, "adversário incômodo/superior"],
    ["depois_erro_facil", 0.5, "depois de erro fácil"],
    ["reclamacao", 0.5, "reclamação"],
    ["pressa", 0.5, "pressa"],
    ["emocional", 0.5, "emocional"],
  ].forEach(([key, weight, label]) => {
    if (hasAny(allValues, [key]) && !globalFlags.has(key)) {
      globalFlags.add(key);
      pushDetail(details, "P", weight, label);
    }
  });

  ["recomeca", "decona"].forEach((id) => {
    const stats = protocolPhaseStats(records, id);
    const penalty = addProtocolRecoveryPenalty(stats);
    if (penalty > 0) {
      const atual = stats.atual !== null ? `${Math.round(stats.atual)}%` : "sem valor";
      pushDetail(details, "R", penalty, `${id.toUpperCase()}: recuperação parcial/baixa (${atual})`);
    }
    if (stats.primeira !== null && stats.segunda !== null) {
      const delta = stats.segunda - stats.primeira;
      if (delta >= 20) pushDetail(details, "M", 0.25, `${id.toUpperCase()}: melhorou da 1ª para a 2ª metade`);
      if (delta <= -20) pushDetail(details, "R", 0.25, `${id.toUpperCase()}: caiu da 1ª para a 2ª metade`);
    }
  });

  ["sustenta", "4-6-ponto", "confia"].forEach((id) => {
    const stats = protocolPhaseStats(records, id);
    const avg = stats.segunda !== null ? stats.segunda : stats.geral;
    if (avg !== null && avg > 70) pushDetail(details, "M", 0.5, `${id.toUpperCase()}: acima de 70%${stats.segunda !== null ? " na 2ª metade" : ""}`);
    if (stats.primeira !== null && stats.segunda !== null && stats.segunda - stats.primeira >= 20) {
      pushDetail(details, "M", 0.25, `${id.toUpperCase()}: evolução positiva entre metades`);
    }
  });

  capComponent(details, "A", 2.0);
  capComponent(details, "E", 1.5);
  capComponent(details, "P", 2.0);
  capComponent(details, "R", 2.0);
  capComponent(details, "C", 1.5);
  capComponent(details, "M", 3.0);

  const components = detailSummary(details);
  const xRaw = 5 + components.A + components.E + components.P + components.R + components.C - components.M;
  const x = Math.max(0, Math.min(10, xRaw));
  const fx = -0.19 * Math.pow(x - 6.1, 2) + 9.2;
  let stateId = "frio";
  if (x <= 4.0) stateId = "frio";
  else if (x <= 5.4) stateId = "passivo";
  else if (x <= 6.5) stateId = "focado";
  else if (x <= 7.2) stateId = "confiante";
  else if (x <= 8.4) stateId = "tenso";
  else stateId = "descontrole";

  return {
    stateId,
    x,
    fx,
    components,
    details,
    factors: detailsToFactorList(details),
  };
}

function renderOrbitalAvatar() {
  const img = $("#orbitalAvatarImg");
  if (!img) return;
  const result = calculateCurveUAvatar();
  const avatar = orbitalAvatarStates[result.stateId] || orbitalAvatarStates.sem_dados;
  img.src = avatar.img;
  img.alt = `Academia Orbital: ${avatar.label}`;
  $("#orbitalAvatarState").textContent = avatar.label;
  $("#orbitalAvatarPhrase").textContent = avatar.phrase;
  $("#orbitalAvatarX").textContent = result.x === null ? "—" : result.x.toFixed(1);
  $("#orbitalAvatarFx").textContent = result.fx === null ? "—" : result.fx.toFixed(2);
  $("#orbitalAvatarZone").textContent = avatar.zone;
  const comp = result.components;
  const fmt = (value) => Number(value || 0).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const compText = result.x === null ? "" : `A ${fmt(comp.A)} • E ${fmt(comp.E)} • P ${fmt(comp.P)} • R ${fmt(comp.R)} • C ${fmt(comp.C)} • M ${fmt(comp.M)}`;
  const shownFactors = result.factors?.slice(0, 10) || [];
  const extra = result.factors?.length > shownFactors.length ? ` (+${result.factors.length - shownFactors.length} no i)` : "";
  const factorsText = shownFactors.length ? `Fatores: ${shownFactors.join("; ")}${extra}.` : "";
  $("#orbitalAvatarFactors").textContent = [compText, factorsText].filter(Boolean).join(" ");
}


function parseISODate(value) {
  if (!value) return null;
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function firstDayOfMonthISO(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().slice(0, 10);
}

function isWithinRange(record, start, end) {
  if (!record?.data) return false;
  return record.data >= start && record.data <= end;
}

function periodRecords() {
  const start = state.metricsStartDate || firstDayOfMonthISO();
  const end = state.metricsEndDate || todayISO();
  return AvelitrixStore.all().filter((record) => isWithinRange(record, start, end));
}

function countValues(records, getter) {
  const counts = new Map();
  records.forEach((record) => {
    const values = getter(record) || [];
    values.forEach((value) => {
      if (!value) return;
      counts.set(value, (counts.get(value) || 0) + 1);
    });
  });
  return counts;
}

function topCount(counts) {
  const list = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  return list[0] || [null, 0];
}

function average(values) {
  const nums = values.map(Number).filter((n) => Number.isFinite(n));
  if (!nums.length) return 0;
  return nums.reduce((sum, item) => sum + item, 0) / nums.length;
}

function scoreChoice(values, map, fallback = 50) {
  const arr = values || [];
  if (!arr.length) return fallback;
  return average(arr.map((value) => map[value] ?? fallback));
}

function costToScore(value) {
  if (value === "nao_recuperei") return 5;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  if (n <= 0) return 100;
  if (n === 1) return 80;
  if (n === 2) return 60;
  if (n === 3) return 38;
  return 20;
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value || 0)));
}

function buildPeriodMetrics(records = periodRecords(), customStart = null, customEnd = null) {
  const start = customStart || state.metricsStartDate || firstDayOfMonthISO();
  const end = customEnd || state.metricsEndDate || todayISO();
  const daysInRange = Math.max(1, Math.round((parseISODate(end) - parseISODate(start)) / 86400000) + 1);
  const activeDays = new Set(records.map((record) => record.data)).size;
  const byModule = countValues(records, (record) => [record.modulo || "rota"]);
  const byTipo = countValues(records, (record) => [record.tipo || "sem_tipo"]);
  const rota = records.filter((record) => record.modulo === "rota" || !record.modulo);
  const radar = records.filter((record) => record.modulo === "radar");
  const protocolosRecords = records.filter((record) => record.modulo === "protocolos");
  const bemHoje = records.filter((record) => record.modulo === "bemHoje");

  const rotaMetrics = {
    total: rota.length,
    bola: topCount(countValues(rota, (r) => r.respostas?.bola_recebida || [])),
    intencao: topCount(countValues(rota, (r) => r.respostas?.intencao || [])),
    jogada: topCount(countValues(rota, (r) => r.respostas?.jogada || [])),
    decisao: topCount(countValues(rota, (r) => r.respostas?.decisao_seguinte || [])),
    proxima: topCount(countValues(rota, (r) => r.respostas?.proxima_bola || [])),
  };

  const radarMetrics = {
    total: radar.length,
    golpe: topCount(countValues(radar, (r) => r.respostas?.golpe || [])),
    erro: topCount(countValues(radar, (r) => r.respostas?.resultado_erro || [])),
    causa: topCount(countValues(radar, (r) => r.respostas?.causa_provavel || [])),
    gatilho: topCount(countValues(radar, (r) => r.respostas?.gatilho_mental || [])),
    ajuste: topCount(countValues(radar, (r) => r.respostas?.ajuste || [])),
  };

  const protocolItems = protocolosRecords.flatMap((record) => record.protocolos || []);
  const protocolAvg = average(protocolItems.map((item) => item.percentual));
  const costScores = protocolosRecords.map((record) => costToScore(record.custoControleMentalGames)).filter((v) => v !== null);
  const costNumbers = protocolosRecords.map((record) => record.custoControleMentalGames).filter((v) => v !== undefined && v !== null);
  const emotionalMetrics = {
    total: protocolosRecords.length,
    protocolo: topCount(countValues(protocolosRecords, (r) => (r.protocolos || []).map((p) => p.protocoloNome || p.protocoloId))),
    mediaProtocolos: protocolAvg,
    custoMedio: average(costNumbers.map((v) => v === "nao_recuperei" ? 5 : Number(v)).filter((v) => Number.isFinite(v))),
    piorCusto: costNumbers.includes("nao_recuperei") ? "não recuperei" : (costNumbers.length ? Math.max(...costNumbers.map(Number).filter(Number.isFinite)) : null),
  };

  const bemMetrics = {
    total: bemHoje.length,
    pontoForte: topCount(countValues(bemHoje, (r) => r.respostas?.ponto_forte || [])),
    area: topCount(countValues(bemHoje, (r) => r.respostas?.area || [])),
    qualidade: topCount(countValues(bemHoje, (r) => r.respostas?.qualidade || [])),
    forcaMedia: average(bemHoje.map((record) => Number(record.forcaRepeticao || 0)).filter(Boolean)),
  };

  const leituraScores = rota.flatMap((record) => [
    scoreChoice(record.respostas?.decisao_seguinte, { sim: 100, quase: 70, reconstrui: 65, forcei: 30, nao: 20 }, null),
    scoreChoice(record.respostas?.proxima_bola, { sim: 100, quase: 70, nao: 35, "nao pensei": 15 }, null),
  ]).filter((v) => v !== null);
  const intencaoScore = records.length ? ((rota.filter((r) => (r.respostas?.intencao || []).length).length + radar.filter((r) => (r.respostas?.intencao || []).length).length) / Math.max(1, rota.length + radar.length)) * 100 : 0;
  const execScores = [
    ...rota.map((r) => (r.respostas?.jogada || []).length ? 75 : 20),
    ...bemHoje.map((r) => Number(r.forcaRepeticao || 0) * 20),
  ];
  const ajusteScore = radar.length ? (radar.filter((r) => (r.respostas?.ajuste || []).length || r.observacao).length / radar.length) * 100 : 0;
  const controleScores = [
    ...(protocolItems.length ? [protocolAvg] : []),
    ...costScores,
    ...bemHoje.map((r) => scoreChoice(r.respostas?.qualidade || [], { resiliencia: 95, foco: 85, confianca: 85, paciencia: 80, coragem: 78, presenca: 78 }, 60)),
  ];
  const continuidadeScore = Math.min(100, (activeDays / Math.max(1, Math.min(daysInRange, 24))) * 100);

  const poligono = {
    leitura: clampScore(average(leituraScores)),
    intencao: clampScore(intencaoScore),
    execucao: clampScore(average(execScores)),
    ajuste: clampScore(ajusteScore),
    controleEmocional: clampScore(average(controleScores)),
    continuidade: clampScore(continuidadeScore),
  };

  return {
    periodo: { inicio: start, fim: end, geradoEm: new Date().toISOString() },
    geral: {
      totalRegistros: records.length,
      diasAtivos: activeDays,
      mediaPorDiaAtivo: activeDays ? records.length / activeDays : 0,
      treinos: byTipo.get("treino") || 0,
      jogos: byTipo.get("jogo") || 0,
      moduloMaisUsado: topCount(byModule),
      porModulo: Object.fromEntries(byModule),
      porTipo: Object.fromEntries(byTipo),
    },
    rotaDoPonto: rotaMetrics,
    radarDoPonto: radarMetrics,
    vantagemEmocional: emotionalMetrics,
    oQueFizBemHoje: bemMetrics,
    poligono,
    registrosDetalhados: records,
  };
}

function metricItem(label, value, infoKey = "") {
  const help = infoKey ? infoButton(infoKey) : "";
  return `<div class="metric-line"><span>${label} ${help}</span><strong>${value}</strong></div>`;
}

function topLabel(pair) {
  if (!pair || !pair[0]) return "—";
  return `${prettyValue(pair[0])} (${pair[1]})`;
}


const metricInfo = {
  leitura: {
    title: "Leitura",
    text: "Mede se o atleta percebeu a bola recebida, a resposta do adversário e a próxima bola desejada. Usa principalmente as respostas de decisão seguinte e próxima bola na Rota do Ponto."
  },
  intencao: {
    title: "Intenção",
    text: "Mede se o registro mostra intenção clara antes da ação: construir, acelerar, finalizar ou defender. Usa Rota do Ponto e Radar do Ponto."
  },
  execucao: {
    title: "Execução",
    text: "Mede sinais de execução prática: jogada escolhida na Rota e força de repetição no módulo O que fiz bem hoje."
  },
  ajuste: {
    title: "Ajuste",
    text: "Mede se o atleta identificou ajustes concretos no Radar do Ponto, como alvo maior, pernas, profundidade ou protocolo mental."
  },
  controleEmocional: {
    title: "Controle emocional",
    text: "Combina média dos protocolos da Vantagem Emocional, custo em games para recuperar controle mental e qualidades positivas como foco, resiliência e confiança."
  },
  continuidade: {
    title: "Continuidade",
    text: "Mede consistência de registros no período. Quanto mais dias ativos dentro da janela avaliada, maior a pontuação."
  },
  "card-rota": {
    title: "Caminho do Ponto",
    text: "Este card mostra como o atleta lê e constrói o ponto: bola recebida, intenção, jogada, resposta do adversário, decisão seguinte e próxima bola desejada."
  },
  "card-radar": {
    title: "Radar do Ponto",
    text: "Este card mostra padrões de erro: golpe, tipo de erro, causa provável, gatilho mental e ajuste sugerido. Ajuda o treinador a enxergar repetições."
  },
  "card-emocional": {
    title: "Vantagem Emocional",
    text: "Este card mostra uso dos protocolos mentais e o custo do descontrole em games até recuperar o controle mental."
  },
  "card-bem": {
    title: "O que fiz bem hoje",
    text: "Este card mostra os pontos fortes percebidos pelo atleta, as qualidades acionadas e a força de repetição desses comportamentos."
  },
  "card-distribuicao": {
    title: "Módulos usados no período",
    text: "Mostra quantos registros foram feitos em cada módulo no período escolhido. Ajuda a ver se o diário está equilibrado."
  },
  "avatar-curva-u": {
    title: "Curva de Yerkes-Dodson — cálculo auditável",
    html: `
      <p>A Curva de Yerkes-Dodson representa a relação entre ativação e desempenho. O avatar lê os registros salvos no Diário/Avelitrix nas últimas 24 horas e posiciona o atleta na Curva U invertida. O cálculo parte do que foi preenchido nos módulos Caminho do Ponto, Radar do Ponto, Vantagem Emocional e O que fiz bem hoje.</p>
      <h4>Fórmulas</h4>
      <pre class="info-formula">x = 5 + A + E + P + R + C - M
x = min(10, max(0, x))
f(x) = -0,19(x - 6,1)² + 9,2</pre>
      <table class="info-table"><thead><tr><th>Parâmetro</th><th>Significado</th><th>Efeito</th></tr></thead><tbody>
        <tr><td>A</td><td>Ativação ofensiva e dificuldade da bola/situação.</td><td>Soma</td></tr>
        <tr><td>E</td><td>Erros próprios sob calor competitivo.</td><td>Soma</td></tr>
        <tr><td>P</td><td>Pressão contextual ou emocional marcada pelo usuário.</td><td>Soma</td></tr>
        <tr><td>R</td><td>Falha ou queda de recuperação mental. Considera as duas metades da Vantagem Emocional.</td><td>Soma</td></tr>
        <tr><td>C</td><td>Falha de controle da próxima bola.</td><td>Soma</td></tr>
        <tr><td>M</td><td>Moderadores positivos: construção, margem, próxima bola clara, protocolos, custo baixo e pontos fortes.</td><td>Subtrai</td></tr>
      </tbody></table>
      <h4>Faixas</h4>
      <table class="info-table"><thead><tr><th>x</th><th>Estado</th><th>Leitura</th></tr></thead><tbody>
        <tr><td>0,0–4,0</td><td>Frio</td><td>Falta ativação e presença competitiva.</td></tr>
        <tr><td>4,1–5,4</td><td>Passivo</td><td>Há controle, mas ainda falta assumir o comando.</td></tr>
        <tr><td>5,5–6,5</td><td>Focado</td><td>Zona ideal: leitura, intenção e controle.</td></tr>
        <tr><td>6,6–7,2</td><td>Confiante</td><td>Energia competitiva alta e ainda funcional.</td></tr>
        <tr><td>7,3–8,4</td><td>Tenso</td><td>Calor passou do ponto; acionar protocolo cedo.</td></tr>
        <tr><td>8,5–10</td><td>Descontrole</td><td>A emoção começou a comandar a decisão.</td></tr>
      </tbody></table>
      <h4>Intenção, atividade e qualidade</h4>
      <table class="info-table"><thead><tr><th>Intenção</th><th>Atividade</th><th>Qualidade boa</th><th>Risco</th></tr></thead><tbody>
        <tr><td>Defender</td><td>baixa a média</td><td>prudência, tempo e reorganização</td><td>passividade</td></tr>
        <tr><td>Construir</td><td>média</td><td>clareza, margem, paciência</td><td>ficar morno</td></tr>
        <tr><td>Acelerar</td><td>média a alta</td><td>coragem com direção</td><td>pressa</td></tr>
        <tr><td>Finalizar</td><td>alta</td><td>decisão quando a bola permite</td><td>precipitação</td></tr>
        <tr><td>Sustentar</td><td>média</td><td>continuidade e maturidade</td><td>hesitação</td></tr>
      </tbody></table>
      <p><strong>Auditoria:</strong> no card do avatar, cada parcela A, E, P, R, C e M mostra os fatores que vieram dos lançamentos preenchidos.</p>
    `
  },
  diasAtivos: { title: "Dias ativos", text: "Quantidade de dias do período em que houve pelo menos um registro salvo." },
  treinos: { title: "Treinos", text: "Quantidade de registros marcados como treino dentro do período avaliado." },
  jogos: { title: "Jogos", text: "Quantidade de registros marcados como jogo dentro do período avaliado." },
  moduloMaisUsado: { title: "Módulo mais usado", text: "Módulo com maior número de registros no período." },
  mediaPorDiaAtivo: { title: "Média por dia ativo", text: "Total de registros dividido pela quantidade de dias ativos no período." },
  rotaTotal: { title: "Registros do Caminho do Ponto", text: "Quantidade de registros do módulo Caminho do Ponto no período." },
  rotaBola: { title: "Bola mais comum", text: "Bola recebida mais marcada nos registros do Caminho do Ponto." },
  rotaIntencao: { title: "Intenção mais usada", text: "Intenção mais marcada no Caminho do Ponto: construir, acelerar, finalizar ou defender." },
  rotaJogada: { title: "Jogada mais usada", text: "Tipo de jogada mais marcado no Caminho do Ponto." },
  rotaLeitura: { title: "Leitura mais comum", text: "Resposta mais frequente no campo de decisão seguinte do Caminho do Ponto." },
  rotaProxima: { title: "Próxima bola", text: "Resposta mais frequente sobre ter preparado ou não a próxima bola desejada." },
  radarTotal: { title: "Registros do Radar", text: "Quantidade de registros do Radar do Ponto no período." },
  radarGolpe: { title: "Golpe mais citado", text: "Golpe mais associado aos erros registrados no Radar do Ponto." },
  radarErro: { title: "Erro mais comum", text: "Tipo de erro mais frequente no Radar: rede, fundo, lateral, duplo erro ou escolha." },
  radarCausa: { title: "Causa provável", text: "Causa provável mais marcada para explicar os erros do período." },
  radarGatilho: { title: "Gatilho", text: "Gatilho mental ou situação mais associada aos erros do período." },
  radarAjuste: { title: "Ajuste", text: "Ajuste mais citado para corrigir os erros observados." },
  emocionalTotal: { title: "Registros emocionais", text: "Quantidade de registros de Vantagem Emocional no período." },
  emocionalProtocolo: { title: "Protocolo mais usado", text: "Protocolo mental mais marcado no período." },
  emocionalMedia: { title: "Média dos protocolos", text: "Média percentual dos protocolos preenchidos nos registros de Vantagem Emocional." },
  emocionalCustoMedio: { title: "Custo médio", text: "Média de games que o atleta marcou como custo até recuperar o controle mental." },
  emocionalMaiorCusto: { title: "Maior custo", text: "Maior custo emocional em games registrado no período. 'Não recuperei' é tratado como alerta máximo." },
  bemTotal: { title: "Registros positivos", text: "Quantidade de registros feitos no módulo O que fiz bem hoje." },
  bemPonto: { title: "Ponto forte", text: "Ponto forte mais marcado pelo atleta no período." },
  bemArea: { title: "Área", text: "Área do jogo ou comportamento em que o ponto forte mais apareceu." },
  bemQualidade: { title: "Qualidade", text: "Qualidade pessoal mais associada aos pontos fortes: foco, coragem, resiliência, confiança etc." },
  bemForca: { title: "Força média", text: "Média da resposta 'Quanto isso merece ser repetido?', em escala de 1 a 5." }
};

function infoButton(key) {
  return `<button class="info-btn" type="button" data-info="${key}" aria-label="Mais informações">i</button>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function currentCurveAuditHtml() {
  const result = calculateCurveUAvatar();
  if (result.x === null) return `<h4>Cálculo atual</h4><p>Sem registros nas últimas 24 horas.</p>`;
  const comp = result.components || {};
  const details = result.details || {};
  const rows = ["A", "E", "P", "R", "C", "M"].map((key) => {
    const fatores = details[key]?.fatores || [];
    return `<tr><td><strong>${key}</strong></td><td>${Number(comp[key] || 0).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}</td><td>${fatores.length ? fatores.map(escapeHtml).join("<br>") : "—"}</td></tr>`;
  }).join("");
  return `
    <h4>Cálculo atual pelas últimas 24h</h4>
    <pre class="info-formula">x = 5 + ${comp.A} + ${comp.E} + ${comp.P} + ${comp.R} + ${comp.C} - ${comp.M}
x = ${result.x.toFixed(2)}
f(x) = ${result.fx.toFixed(2)}</pre>
    <table class="info-table"><thead><tr><th>Parcela</th><th>Valor</th><th>Como os lançamentos contribuíram</th></tr></thead><tbody>${rows}</tbody></table>
  `;
}

function showInfo(key) {
  const data = metricInfo[key];
  if (!data) return;
  const modal = $("#infoModal");
  const body = $("#infoModalText");
  $("#infoModalTitle").textContent = data.title;
  if (data.html) {
    body.innerHTML = data.html + (key === "avatar-curva-u" ? currentCurveAuditHtml() : "");
  } else {
    body.textContent = data.text;
  }
  modal.classList.remove("hidden");
}

function closeInfo() {
  $("#infoModal")?.classList.add("hidden");
}

function setupInfoModal() {
  document.addEventListener("click", (event) => {
    const info = event.target.closest(".info-btn");
    if (info) {
      event.preventDefault();
      event.stopPropagation();
      showInfo(info.dataset.info);
      return;
    }
    if (event.target.closest("[data-info-close]")) closeInfo();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeInfo();
  });
}

function renderMetricList(selector, rows) {
  const el = $(selector);
  if (!el) return;
  el.innerHTML = rows.map(([label, value, infoKey]) => metricItem(label, value, infoKey)).join("");
}

function renderModuleDistribution(metrics) {
  const el = $("#moduleDistribution");
  if (!el) return;
  const total = Math.max(1, metrics.geral.totalRegistros);
  const labels = { rota: "Caminho do Ponto", radar: "Radar do Ponto", protocolos: "Vantagem Emocional", bemHoje: "O que fiz bem hoje" };
  const items = Object.entries(metrics.geral.porModulo || {});
  if (!items.length) {
    el.innerHTML = '<p class="muted">Sem registros no período.</p>';
    return;
  }
  el.innerHTML = items.map(([key, value]) => {
    const pct = Math.round((value / total) * 100);
    return `<div class="bar-item"><div class="bar-head"><span>${labels[key] || key}</span><b>${value}</b></div><div class="bar-track"><i style="width:${pct}%"></i></div></div>`;
  }).join("");
}


function addDaysISO(iso, delta) {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

function dateRangeISO(start, end) {
  const out = [];
  let current = start;
  while (current <= end) {
    out.push(current);
    current = addDaysISO(current, 1);
  }
  return out;
}

function labelDay(iso) {
  const [, month, day] = iso.split("-");
  return `${day}/${month}`;
}

function recordsInRange(start, end) {
  return AvelitrixStore.all().filter((record) => isWithinRange(record, start, end));
}

function comparativeRanges(end) {
  const lastEnd = end;
  const lastStart = addDaysISO(lastEnd, -14);
  const prevEnd = addDaysISO(lastStart, -1);
  const prevStart = addDaysISO(prevEnd, -14);
  return { lastStart, lastEnd, prevStart, prevEnd };
}

function renderDailyTypeBars(metrics) {
  const el = $("#dailyTypeBars");
  if (!el) return;
  const days = dateRangeISO(metrics.periodo.inicio, metrics.periodo.fim);
  const byDay = new Map(days.map((day) => [day, { treino: 0, jogo: 0 }]));
  metrics.registrosDetalhados.forEach((record) => {
    if (!byDay.has(record.data)) return;
    const row = byDay.get(record.data);
    if (record.tipo === "jogo") row.jogo += 1;
    else if (record.tipo === "treino") row.treino += 1;
  });
  const max = Math.max(1, ...Array.from(byDay.values()).map((row) => row.treino + row.jogo));
  el.innerHTML = `<div class="daily-bars-legend"><span class="legend-train">Treino</span><span class="legend-game">Jogo</span></div>` +
    `<div class="daily-bars-scroll">` +
    days.map((day) => {
      const row = byDay.get(day);
      const trainH = Math.max(3, Math.round((row.treino / max) * 92));
      const gameH = Math.max(3, Math.round((row.jogo / max) * 92));
      return `<div class="daily-bar-day" title="${labelDay(day)} • Treinos: ${row.treino} • Jogos: ${row.jogo}">
        <div class="daily-bar-stack">
          <i class="train" style="height:${trainH}%"><b>${row.treino || ""}</b></i>
          <i class="game" style="height:${gameH}%"><b>${row.jogo || ""}</b></i>
        </div>
        <small>${labelDay(day)}</small>
      </div>`;
    }).join("") + `</div>`;
}

function renderEvolutionRadar(currentScores, previousScores = null) {
  const el = $("#evolutionRadarSvg");
  const legend = $("#evolutionLegend");
  if (!el) return;
  const axes = [
    ["Leitura", "leitura"],
    ["Intenção", "intencao"],
    ["Execução", "execucao"],
    ["Ajuste", "ajuste"],
    ["Controle emocional", "controleEmocional"],
    ["Continuidade", "continuidade"],
  ];
  const cx = 150, cy = 150, maxR = 105;
  const point = (i, value = 100) => {
    const angle = (-90 + (360 / axes.length) * i) * Math.PI / 180;
    const r = maxR * ((Number(value) || 0) / 100);
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };
  const polygons = [25, 50, 75, 100].map((level) => axes.map((_, i) => point(i, level).join(",")).join(" "));
  const currentPoints = axes.map(([, key], i) => point(i, currentScores?.[key] || 0).join(",")).join(" ");
  const previousPoints = previousScores ? axes.map(([, key], i) => point(i, previousScores?.[key] || 0).join(",")).join(" ") : "";
  const labels = axes.map(([label, key], i) => {
    const [x, y] = point(i, 119);
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${label}</text>`;
  }).join("");
  const lines = axes.map((_, i) => {
    const [x, y] = point(i, 100);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" />`;
  }).join("");
  el.innerHTML = `<svg viewBox="0 0 300 300" class="radar-chart" role="img" aria-label="Polígono da evolução">
    ${polygons.map((p) => `<polygon class="grid-poly" points="${p}" />`).join("")}
    ${lines}
    ${previousPoints ? `<polygon class="data-poly previous" points="${previousPoints}" />` : ""}
    <polygon class="data-poly current" points="${currentPoints}" />
    ${axes.map(([, key], i) => { const [x,y]=point(i,currentScores?.[key] || 0); return `<circle class="current-dot" cx="${x}" cy="${y}" r="4" />`; }).join("")}
    ${previousScores ? axes.map(([, key], i) => { const [x,y]=point(i,previousScores?.[key] || 0); return `<circle class="previous-dot" cx="${x}" cy="${y}" r="3" />`; }).join("") : ""}
    ${labels}
  </svg>`;
  if (legend) {
    legend.innerHTML = `<div class="radar-series-legend"><span class="series-current">Últimos 15 dias</span><span class="series-previous">Quinzena anterior</span></div>` +
      axes.map(([label, key]) => `<span><b>${currentScores?.[key] || 0}</b> ${label} ${infoButton(key)}</span>`).join("");
  }
}

function renderMetrics() {
  const metrics = buildPeriodMetrics();
  const summary = $("#metricsSummary");
  if (summary) {
    summary.innerHTML = [
      ["Dias ativos", metrics.geral.diasAtivos, "diasAtivos"],
      ["Treinos", metrics.geral.treinos, "treinos"],
      ["Jogos", metrics.geral.jogos, "jogos"],
      ["Módulo mais usado", topLabel(metrics.geral.moduloMaisUsado).replace("protocolos", "Vantagem Emocional"), "moduloMaisUsado"],
      ["Média por dia ativo", metrics.geral.mediaPorDiaAtivo.toFixed(1), "mediaPorDiaAtivo"],
    ].map(([label, value, infoKey]) => `<article class="metric-stat"><span>${label} ${infoButton(infoKey)}</span><strong>${value}</strong></article>`).join("");
  }
  renderDailyTypeBars(metrics);
  renderModuleDistribution(metrics);
  const ranges = comparativeRanges(metrics.periodo.fim);
  const lastPoligono = buildPeriodMetrics(recordsInRange(ranges.lastStart, ranges.lastEnd), ranges.lastStart, ranges.lastEnd).poligono;
  const prevPoligono = buildPeriodMetrics(recordsInRange(ranges.prevStart, ranges.prevEnd), ranges.prevStart, ranges.prevEnd).poligono;
  renderEvolutionRadar(lastPoligono, prevPoligono);
  renderMetricList("#rotaMetricsList", [
    ["Registros", metrics.rotaDoPonto.total, "rotaTotal"],
    ["Bola mais comum", topLabel(metrics.rotaDoPonto.bola), "rotaBola"],
    ["Intenção mais usada", topLabel(metrics.rotaDoPonto.intencao), "rotaIntencao"],
    ["Jogada mais usada", topLabel(metrics.rotaDoPonto.jogada), "rotaJogada"],
    ["Leitura mais comum", topLabel(metrics.rotaDoPonto.decisao), "rotaLeitura"],
    ["Próxima bola", topLabel(metrics.rotaDoPonto.proxima), "rotaProxima"],
  ]);
  renderMetricList("#radarMetricsList", [
    ["Registros", metrics.radarDoPonto.total, "radarTotal"],
    ["Golpe mais citado", topLabel(metrics.radarDoPonto.golpe), "radarGolpe"],
    ["Erro mais comum", topLabel(metrics.radarDoPonto.erro), "radarErro"],
    ["Causa provável", topLabel(metrics.radarDoPonto.causa), "radarCausa"],
    ["Gatilho", topLabel(metrics.radarDoPonto.gatilho), "radarGatilho"],
    ["Ajuste", topLabel(metrics.radarDoPonto.ajuste), "radarAjuste"],
  ]);
  renderMetricList("#emotionalMetricsList", [
    ["Registros", metrics.vantagemEmocional.total, "emocionalTotal"],
    ["Protocolo mais usado", topLabel(metrics.vantagemEmocional.protocolo), "emocionalProtocolo"],
    ["Média dos protocolos", `${Math.round(metrics.vantagemEmocional.mediaProtocolos || 0)}%`, "emocionalMedia"],
    ["Custo médio", metrics.vantagemEmocional.custoMedio ? `${metrics.vantagemEmocional.custoMedio.toFixed(1)} games` : "—", "emocionalCustoMedio"],
    ["Maior custo", metrics.vantagemEmocional.piorCusto ?? "—", "emocionalMaiorCusto"],
  ]);
  renderMetricList("#bemMetricsList", [
    ["Registros", metrics.oQueFizBemHoje.total, "bemTotal"],
    ["Ponto forte", topLabel(metrics.oQueFizBemHoje.pontoForte), "bemPonto"],
    ["Área", topLabel(metrics.oQueFizBemHoje.area), "bemArea"],
    ["Qualidade", topLabel(metrics.oQueFizBemHoje.qualidade), "bemQualidade"],
    ["Força média", metrics.oQueFizBemHoje.forcaMedia ? `${metrics.oQueFizBemHoje.forcaMedia.toFixed(1)}/5` : "—", "bemForca"],
  ]);
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

const externalScriptPromises = {};
function loadExternalScript(src) {
  if (externalScriptPromises[src]) return externalScriptPromises[src];
  externalScriptPromises[src] = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    document.head.appendChild(script);
  });
  return externalScriptPromises[src];
}

async function ensurePdfLibraries() {
  if (!window.html2canvas) {
    await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
  }
  if (!window.jspdf?.jsPDF) {
    await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  }
}

async function exportPeriodPdf() {
  const report = $("#periodReport");
  if (!report) return;
  try {
    await ensurePdfLibraries();
  } catch (error) {
    alert("Não consegui carregar as bibliotecas de PDF agora. Verifique a conexão e tente novamente.");
    return;
  }

  const metrics = buildPeriodMetrics();
  const shell = document.createElement("section");
  shell.className = "pdf-export-light pdf-report-root";
  shell.innerHTML = `
    <div class="pdf-report-title">
      <p>Avelitrix • Diário de Bordo</p>
      <h1>Relatório do período</h1>
      <strong>${formatDateBR(metrics.periodo.inicio)} a ${formatDateBR(metrics.periodo.fim)}</strong>
    </div>
  `;

  const clone = report.cloneNode(true);
  clone.id = "periodReportPdfClone";
  clone.classList.add("pdf-report-content");
  shell.appendChild(clone);
  document.body.appendChild(shell);

  try {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const canvas = await window.html2canvas(shell, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      scrollX: 0,
      scrollY: 0,
      windowWidth: shell.scrollWidth,
      windowHeight: shell.scrollHeight,
      width: shell.scrollWidth,
      height: shell.scrollHeight,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new window.jspdf.jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = canvas.height * imgWidth / canvas.width;
    let heightLeft = imgHeight;
    let position = margin;

    pdf.addImage(imgData, "PNG", margin, position, imgWidth, imgHeight);
    heightLeft -= (pageHeight - margin * 2);

    while (heightLeft > 0) {
      pdf.addPage();
      position = heightLeft - imgHeight + margin;
      pdf.addImage(imgData, "PNG", margin, position, imgWidth, imgHeight);
      heightLeft -= (pageHeight - margin * 2);
    }

    pdf.save(`avelitrix-relatorio-${metrics.periodo.inicio}-${metrics.periodo.fim}.pdf`);
  } finally {
    shell.remove();
  }
}

function collectDocumentCss() {
  let css = "";
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = sheet.cssRules || [];
      for (const rule of Array.from(rules)) css += `${rule.cssText}
`;
    } catch (error) {
      // ignora folhas externas/bloqueadas
    }
  }
  return css;
}

function downloadBlob(filename, content, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 500);
}

function exportPeriodHtml() {
  const report = $("#periodReport");
  if (!report) return;
  const metrics = buildPeriodMetrics();
  const clone = report.cloneNode(true);
  clone.id = "periodReportHtmlClone";
  clone.querySelectorAll("button").forEach((button) => button.remove());
  const css = collectDocumentCss();
  const exportCss = `
    body{margin:0;background:#f8fbfa;color:#142023;font-family:Inter,Segoe UI,Arial,sans-serif;}
    .page{max-width:1180px;margin:0 auto;padding:20px 22px 32px;}
    .export-header{border-bottom:2px solid #a8b7b6;padding-bottom:10px;margin-bottom:16px;}
    .export-header h1{font-size:28px;margin:0;color:#142023;}
    .export-header p{margin:8px 0 0;font-weight:800;color:#31515a;}
    .period-export-html .period-report,.period-export-html .metrics-panel,.period-export-html .report-card,.period-export-html .metric-stat,.period-export-html .daily-type-bar,.period-export-html .bar-list-item,.period-export-html .metric-list-item{background:#f3f8f6 !important;color:#142023 !important;border-color:#d7e1df !important;box-shadow:none !important;}
    .period-export-html .eyebrow,.period-export-html .muted,.period-export-html .metric-list-item small,.period-export-html .metric-stat span,.period-export-html .evolution-legend,.period-export-html .chart-caption{color:#637879 !important;}
    .period-export-html h2,.period-export-html h3,.period-export-html h4,.period-export-html strong,.period-export-html b,.period-export-html p,.period-export-html span,.period-export-html div,.period-export-html li{color:inherit;}
    .period-export-html .info-btn,.period-export-html .metrics-actions,.period-export-html .period-controls{display:none !important;}
    .period-export-html .report-grid,.period-export-html .metric-card-grid{gap:12px;}
    @media print{body{background:#fff}.page{max-width:none;padding:12mm}}
  `;
  const title = `Avelitrix • Relatório do período • ${metrics.periodo.inicio} a ${metrics.periodo.fim}`;
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>${css}
${exportCss}</style>
</head>
<body>
<main class="page period-export-html">
  <header class="export-header">
    <h1>Avelitrix — Relatório do período</h1>
    <p>${formatDateBR(metrics.periodo.inicio)} a ${formatDateBR(metrics.periodo.fim)}</p>
  </header>
  ${clone.outerHTML}
</main>
</body>
</html>`;
  downloadBlob(`avelitrix-relatorio-${metrics.periodo.inicio}-${metrics.periodo.fim}.html`, html, "text/html;charset=utf-8");
}

function setupMetricsControls() {
  const start = $("#metricsStartDate");
  const end = $("#metricsEndDate");
  if (!start || !end) return;
  state.metricsStartDate = firstDayOfMonthISO(new Date());
  state.metricsEndDate = todayISO();
  setDateInputValue(start, state.metricsStartDate);
  setDateInputValue(end, state.metricsEndDate);
  const update = () => {
    state.metricsStartDate = getDateInputValue(start, firstDayOfMonthISO(new Date()));
    state.metricsEndDate = getDateInputValue(end, todayISO());
    renderMetrics();
  };
  attachSafeDatePrompt(start, update, "data inicial");
  attachSafeDatePrompt(end, update, "data final");
  $("#exportPeriodJsonBtn")?.addEventListener("click", () => {
    const metrics = buildPeriodMetrics();
    downloadJson(`avelitrix-periodo-${metrics.periodo.inicio}-${metrics.periodo.fim}.json`, metrics);
  });
  $("#exportFullBackupBtn")?.addEventListener("click", () => {
    downloadJson(`avelitrix-backup-completo-${todayISO()}.json`, { geradoEm: new Date().toISOString(), registros: AvelitrixStore.all() });
  });
  $("#exportPeriodPdfBtn")?.addEventListener("click", exportPeriodPdf);
  $("#exportPeriodHtmlBtn")?.addEventListener("click", exportPeriodHtml);
  renderMetrics();
}

function setupNavigation() {
  $("#internalHomeBtn")?.addEventListener("click", () => {
    window.location.href = "/Avelitrix/";
  });
  $("#internalReloadBtn")?.addEventListener("click", () => {
    window.location.reload();
  });

  setDateInputValue($("#entryDate"), todayISO());
  state.selectedDate = getDateInputValue($("#entryDate"));
  renderRecords();
  updateContextLabel();
  if (!history.state) history.replaceState({ screen: "home" }, "", "#home");

  attachSafeDatePrompt($("#entryDate"), (nextDate) => {
    state.selectedDate = nextDate;
    renderRecords();
    renderMetrics();
    updateContextLabel();
  }, "data do diário");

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
      if (state.selectedModule === "bemHoje") resetBemHojeForm();
      showScreen(state.selectedModule);
    });
  });

  window.addEventListener("popstate", (event) => {
    navigation.suppressHistory = true;
    const screen = event.state?.screen || "home";
    showScreen(screen, { silent: true });
    navigation.suppressHistory = false;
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
    renderMetrics();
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
    renderMetrics();
    showScreen("home");
  });


  $("#bemHojeForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    const existing = state.editingRecordId ? AvelitrixStore.byId(state.editingRecordId) : null;
    const record = {
      id: existing?.id || uniqueId(),
      modulo: "bemHoje",
      moduloLabel: modules.bemHoje.label,
      tipo: state.selectedKind,
      data: state.selectedDate,
      criadoEm: existing?.criadoEm || new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
      titulo: String(fd.get("titulo") || "").trim(),
      respostas: {
        ponto_forte: getAll(fd, "ponto_forte"),
        area: getAll(fd, "area"),
        qualidade: getAll(fd, "qualidade"),
      },
      forcaRepeticao: String(fd.get("forca_repeticao") || "").trim(),
      observacao: cleanExample(String(fd.get("observacao") || ""), $("#bemHojeObs")),
    };
    await AvelitrixStore.save(record);
    state.editingRecordId = null;
    resetBemHojeForm();
    renderRecords();
    renderMetrics();
    showScreen("home");
  });

  $("#protocolosForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    const existing = state.editingRecordId
      ? AvelitrixStore.byId(state.editingRecordId)
      : null;

    const faseLabel = { primeira: "Primeira metade", segunda: "Segunda metade" };
    const items = $$(".protocol-card", form)
      .map((card) => ({
        fase: card.dataset.phase || "primeira",
        faseLabel: faseLabel[card.dataset.phase || "primeira"],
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
      emocionalFases: {
        primeira: {
          sentimentos: getAll(fd, "sentimentos_primeira"),
          porque: cleanExample(String(fd.get("porque_primeira") || ""), $("#porquePrimeira")),
          acontecimentos: getAll(fd, "acontecimentos_primeira"),
        },
        segunda: {
          sentimentos: getAll(fd, "sentimentos_segunda"),
          porque: cleanExample(String(fd.get("porque_segunda") || ""), $("#porqueSegunda")),
          acontecimentos: getAll(fd, "acontecimentos_segunda"),
        },
      },
      protocolos: items,
      custoControleMentalGames: String(fd.get("custo_games") || "").trim() || null,
      recuperacaoMental: cleanExample(String(fd.get("recuperacao_mental") || ""), $("#recuperacaoMentalObs")),
    };
    await AvelitrixStore.save(record);
    state.editingRecordId = null;
    resetProtocolosForm();
    renderRecords();
    renderMetrics();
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

function bootAvelitrix() {
  const step = (name, fn) => {
    AvelitrixDebug.info("iniciando", name);
    const result = fn();
    AvelitrixDebug.ok("concluído", name);
    return result;
  };
  try {
    AvelitrixDebug.info("boot iniciado");
    step("renderProtocolos", renderProtocolos);
    step("setupSafeDatePickerControls", setupSafeDatePickerControls);
    step("setupNavigation", setupNavigation);
    step("setupMetricsControls", setupMetricsControls);
    step("setupInfoModal", setupInfoModal);
    step("setupExampleFields", setupExampleFields);
    step("setupForms", setupForms);
    step("setupRotaHelpers", setupRotaHelpers);
    step("setupRadarHelpers", setupRadarHelpers);
    step("updateRotaView", updateRotaView);
    step("updateRadarView", updateRadarView);
    try {
      const registros = AvelitrixStore.all();
      AvelitrixDebug.ok("boot finalizado", {
        selectedDate: state.selectedDate,
        registros: registros.length,
        entryDate: document.getElementById("entryDate")?.value || "",
        hash: location.hash || "sem hash",
      });
    } catch (e) {
      AvelitrixDebug.warn("boot finalizado, mas não consegui ler resumo", e);
    }
  } catch (error) {
    AvelitrixDebug.err("Falha ao iniciar Avelitrix", error);
    console.error("Falha ao iniciar Avelitrix", error);
    const label = document.getElementById("currentContextLabel");
    if (label) label.textContent = "Falha ao iniciar. Recarregue a página ou limpe o cache do site.";
  }
}

if(window.__avelitrixEarlyDebugLog) window.__avelitrixEarlyDebugLog("info","chamando bootAvelitrix");
bootAvelitrix();
if(window.__avelitrixEarlyDebugLog) window.__avelitrixEarlyDebugLog("ok","bootAvelitrix retornou");

if ("caches" in window) {
  caches.keys().then((keys) => keys.filter((key) => /^avelitrix-diario-v/.test(key) && key !== "avelitrix-diario-v6-8-html-avatar").forEach((key) => caches.delete(key))).catch(() => null);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const qs = new URLSearchParams(location.search || "");
    if (qs.has("debug") || qs.has("resetSW")) {
      AvelitrixDebug.warn("debug ativo: não vou registrar service worker neste carregamento");
      return;
    }
    navigator.serviceWorker.register("./service-worker.js?v=6-8-html-avatar").catch(() => null);
  });
}
