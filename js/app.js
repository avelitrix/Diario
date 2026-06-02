/* Avelitrix — protótipo local.
   Preparado para futura integração com Supabase: ver objeto AvelitrixStore. */

const screens = {
  home: document.getElementById("homeScreen"),
  context: document.getElementById("contextScreen"),
  module: document.getElementById("moduleScreen"),
  rota: document.getElementById("rotaScreen"),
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
  return String(value || "")
    .replaceAll("_", " ")
    .replace("rapida", "rápida")
    .replace("nao", "não")
    .replace("nao pensei", "não pensei")
    .replace("reconstrui", "reconstruí")
    .replace("angulo", "ângulo")
    .replace("forcar erro", "forçar erro")
    .trim();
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
      <div class="record-card-top">
        <div><span class="eyebrow">JAR</span><strong>${record.moduloLabel} • ${kindLabel(record.tipo)}</strong></div>
        <small>${formatTime(record.criadoEm)}</small>
      </div>
      <p class="record-title">${record.titulo || "Registro sem título"}</p>
      <div class="mini-route-line compact">
        <span></span><i></i><span></span><i></i><span></span><i></i><span></span><i></i><span></span><i></i><span></span>
      </div>
      <dl class="route-summary record-summary">
        <div><dt>Bola Recebida</dt><dd>${prettyValues(r.bola_recebida)}</dd></div>
        <div><dt>Minha Intenção</dt><dd>${prettyValues(r.intencao)}</dd></div>
        <div><dt>Minha Jogada</dt><dd>${prettyValues(r.jogada)}</dd></div>
        <div><dt>Resposta do Adversário</dt><dd>${prettyValues(r.resposta_adversario)}</dd></div>
        <div><dt>Entendi a decisão do Adversário?</dt><dd>${prettyValues(r.decisao_seguinte)}</dd></div>
        <div><dt>Recebi a bola que queria?</dt><dd>${prettyValues(r.proxima_bola)}</dd></div>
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
      return `<div class="protocol-mini ${value > 0 ? "active" : ""}"><span>${p.nome}</span><b>${value}%</b></div>`;
    })
    .join("");

  return `
    <button class="record-card record-comet-card" type="button" data-record-id="${record.id}">
      <div class="record-card-top">
        <div><span class="eyebrow">Mental</span><strong>${record.moduloLabel} • ${kindLabel(record.tipo)}</strong></div>
        <small>${formatTime(record.criadoEm)}</small>
      </div>
      <p class="record-title">${record.titulo || "Registro sem título"}</p>
      <p class="record-hint">${firstProtocolSummary(record)}</p>
      <div class="protocol-record-grid">${protocolRows}</div>
    </button>`;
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
    .map((record) =>
      record.modulo === "protocolos"
        ? renderProtocolRecordCard(record)
        : renderRotaRecordCard(record),
    )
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
updateRotaView();
