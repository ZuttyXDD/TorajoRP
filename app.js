(() => {
  "use strict";

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const EMPTY_MESSAGE =
    "nenhuma versão disponível, volte quando a gente lançar uma versão para este dispositivo!";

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

  function renderBuilds(targetId, builds) {
    const target = document.getElementById(targetId);
    if (!target) return;

    if (!builds.length) {
      target.innerHTML = `<p class="empty">${EMPTY_MESSAGE}</p>`;
      return;
    }

    target.innerHTML = [...builds].sort(compareVersions).map(build => `
      <div class="build-item">
        <div class="build-info">
          <p class="build-name">${safeText(build.nome)}</p>
          <p class="build-version">Versão: ${safeText(build.versao)}</p>
        </div>
        <a class="download-link" href="${safeText(build.link)}"
           target="_blank" rel="noopener noreferrer">Baixar</a>
      </div>
    `).join("");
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
      console.error("Falha ao carregar versões do TorajoRP:", error);
      const message = safeText(error && error.message ? error.message : "Erro desconhecido.");
      for (const id of targets) {
        const target = document.getElementById(id);
        if (target) target.innerHTML = `<p class="error">Não foi possível carregar as versões.<br>${message}</p>`;
      }
    }
  }

  start();
})();
