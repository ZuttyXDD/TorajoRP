(() => {
  "use strict";

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const EMPTY_MESSAGE =
    "nenhuma versão disponível, volte quando a gente lançar uma versão para este dispositivo!";

  const modal = document.getElementById("latest-download-modal");
  const continueButton = document.getElementById("latest-modal-continue");
  const newsButton = document.getElementById("latest-modal-news");
  const closeButton = document.getElementById("latest-modal-close");
  let pendingDownloadUrl = null;
  let lastFocusedElement = null;

  function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function normalizeDevice(value) {
    const device = String(value || "").trim().toLowerCase();
    if (device === "android") return "android";
    if (["pc", "windows", "desktop", "computador"].includes(device)) return "pc";
    return null;
  }

  function parseVersion(value) {
    const match = String(value || "").trim().match(/^v?(\d+(?:\.\d+)*)(?:[-+].*)?$/i);
    return match ? match[1].split(".").map(Number) : null;
  }

  function compareVersions(a, b) {
    const av = parseVersion(a.versao) || [0];
    const bv = parseVersion(b.versao) || [0];
    for (let i = 0; i < Math.max(av.length, bv.length); i++) {
      const left = av[i] ?? 0;
      const right = bv[i] ?? 0;
      if (left !== right) return right - left;
    }
    return String(a.nome).localeCompare(String(b.nome), "pt-BR");
  }

  function validDownloadLink(value) {
    try {
      return new URL(String(value || "")).protocol === "https:";
    } catch (_) {
      return false;
    }
  }

  function openLatestModal(url) {
    if (!modal) {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    pendingDownloadUrl = url;
    lastFocusedElement = document.activeElement;
    modal.hidden = false;
    if (closeButton) closeButton.focus();
  }

  function closeLatestModal() {
    if (modal) modal.hidden = true;
    pendingDownloadUrl = null;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  if (continueButton) {
    continueButton.addEventListener("click", () => {
      if (!pendingDownloadUrl) return;
      const url = pendingDownloadUrl;
      closeLatestModal();
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  if (newsButton) {
    newsButton.addEventListener("click", () => {
      closeLatestModal();
      window.location.hash = "novidades";
    });
  }

  if (closeButton) closeButton.addEventListener("click", closeLatestModal);
  if (modal) {
    modal.addEventListener("click", event => {
      if (event.target === modal) closeLatestModal();
    });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal && !modal.hidden) closeLatestModal();
  });

  function renderBuilds(targetId, builds) {
    const target = document.getElementById(targetId);
    if (!target) return;

    if (!builds.length) {
      target.innerHTML = `<p class="empty">${EMPTY_MESSAGE}</p>`;
      return;
    }

    const sorted = [...builds].sort(compareVersions);
    const latest = sorted[0];

    target.innerHTML = sorted.map(build => {
      const isLatest = build === latest;
      const action = isLatest
        ? `<button class="download-link latest-download" type="button" data-download-url="${safeText(build.link)}">Baixar</button>`
        : `<a class="download-link" href="${safeText(build.link)}" target="_blank" rel="noopener noreferrer">Baixar</a>`;
      return `
        <div class="build-item">
          <div class="build-info">
            <p class="build-name">${safeText(build.nome)}</p>
            <p class="build-version">Versão: ${safeText(build.versao)}${isLatest ? ' · <span class="latest-label">MAIS RECENTE</span>' : ''}</p>
          </div>
          ${action}
        </div>
      `;
    }).join("");

    target.querySelectorAll(".latest-download").forEach(button => {
      button.addEventListener("click", () => openLatestModal(button.dataset.downloadUrl));
    });
  }

  async function loadBuilds() {
    const response = await fetch(`lista.json?v=${Date.now()}`, {
      cache: "no-store",
      headers: { "Accept": "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Não foi possível carregar lista.json (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.versoes)) {
      throw new Error('O lista.json precisa conter uma lista chamada "versoes".');
    }

    const builds = { android: [], pc: [] };
    for (const item of data.versoes) {
      if (!item || typeof item !== "object") continue;

      const device = normalizeDevice(item.dispositivo);
      const version = String(item.versao || "").trim();
      const name = String(item.nome || "").trim();
      const link = String(item.link || "").trim();

      if (!device || !version || !parseVersion(version) || !name || !validDownloadLink(link)) {
        console.warn("Entrada inválida ignorada em lista.json:", item);
        continue;
      }

      builds[device].push({ versao: version, nome: name, link });
    }
    return builds;
  }

  async function loadNews() {
    const element = document.getElementById("news-content");
    if (!element) return;
    try {
      const response = await fetch(`novidades.txt?v=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const content = (await response.text()).replace(/^\uFEFF/, "");
      if (!content.trim()) throw new Error("O arquivo está vazio.");
      element.textContent = content;
      element.classList.remove("document-loading", "document-error");
    } catch (error) {
      console.error("Não foi possível carregar novidades.txt:", error);
      element.textContent = "Não foi possível carregar as novidades. Verifique se novidades.txt está na raiz do site.";
      element.classList.remove("document-loading");
      element.classList.add("document-error");
    }
  }

  async function start() {
    const targets = ["android-list", "pc-list"];
    try {
      for (const id of targets) {
        const target = document.getElementById(id);
        if (target) target.innerHTML = '<p class="loading">Carregando versões disponíveis...</p>';
      }
      const builds = await loadBuilds();
      renderBuilds("android-list", builds.android);
      renderBuilds("pc-list", builds.pc);
    } catch (error) {
      console.error("Falha ao carregar versões do VeradePocket:", error);
      const message = safeText(error && error.message ? error.message : "Erro desconhecido.");
      for (const id of targets) {
        const target = document.getElementById(id);
        if (target) target.innerHTML = `<p class="error">Não foi possível carregar as versões.<br>${message}</p>`;
      }
    }
  }

  loadNews();
  start();
})();
