(() => {
  "use strict";

  const config = window.TORAJO_DOWNLOAD_CONFIG || {};
  const owner = String(config.owner || "").trim();
  const repo = String(config.repo || "").trim();
  const configuredBranch = String(config.branch || "").trim();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Aceita nomes como "TorajoRP-V0.8.0.apk", "TorajoRP V0.8.0 For android 11-16.apk"
  // e "TorajoRP-v1.2.3-Windows.zip".
  const rules = {
    android: /\.apk$/i,
    pc: /\.zip$/i
  };

  function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function extractVersion(name) {
    const matches = [...String(name).matchAll(/(?:^|[^0-9])v?(\d+\.\d+\.\d+)(?=[^0-9]|$)/ig)];
    return matches.length ? matches[matches.length - 1][1] : null;
  }

  function compareVersions(a, b) {
    const av = a.version.split(".").map(Number);
    const bv = b.version.split(".").map(Number);
    for (let i = 0; i < 3; i++) {
      if (av[i] !== bv[i]) return bv[i] - av[i];
    }
    return a.name.localeCompare(b.name);
  }

  function renderBuilds(targetId, builds) {
    const target = document.getElementById(targetId);
    if (!target) return;

    if (!builds.length) {
      target.innerHTML = '<p class="empty">Nenhuma build encontrada nesta pasta. Confira os arquivos e os caminhos ANDROID/ e PC/ no repositório configurado.</p>';
      return;
    }

    target.innerHTML = builds.sort(compareVersions).map(build => `
      <div class="build-item">
        <div class="build-info">
          <p class="build-name">${safeText(build.name)}</p>
          <p class="build-version">Versão: ${safeText(build.version)}</p>
        </div>
        <a class="download-link" href="${safeText(build.url)}" target="_blank" rel="noopener">Baixar</a>
      </div>
    `).join("");
  }

  async function githubApi(path) {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: { "Accept": "application/vnd.github+json" }
    });
    if (!response.ok) {
      let detail = "";
      try {
        const body = await response.json();
        if (body && body.message) detail = ` ${body.message}`;
      } catch (_) {}
      if (response.status === 403) {
        throw new Error("O GitHub limitou temporariamente as consultas. Tente novamente mais tarde.");
      }
      if (response.status === 404) {
        throw new Error(`Repositório, branch ou caminho não encontrado no GitHub (${path}). Confira owner, repo, branch e as pastas ANDROID/PC em config.js.`);
      }
      throw new Error(`GitHub API respondeu HTTP ${response.status}.${detail}`);
    }
    return response.json();
  }

  async function loadBuilds() {
    if (!owner || !repo) {
      throw new Error("Preencha owner e repo no config.js. Exemplo: owner: \"SeuUsuario\", repo: \"RepositorioDasBuilds\".");
    }

    let branch = configuredBranch;
    if (!branch) {
      const repoInfo = await githubApi(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
      branch = repoInfo.default_branch;
    }
    if (!branch) throw new Error("Não foi possível identificar a branch do repositório.");

    const tree = await githubApi(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
    if (!Array.isArray(tree.tree)) {
      throw new Error("O GitHub não retornou a lista de arquivos do repositório.");
    }

    const builds = { android: [], pc: [] };
    for (const entry of tree.tree) {
      if (entry.type !== "blob" || !entry.path) continue;

      const parts = entry.path.split("/");
      if (parts.length < 2) continue;

      const folder = parts[0].toUpperCase();
      const name = parts[parts.length - 1];
      const version = extractVersion(name);
      if (!version) continue;

      if (folder === "ANDROID" && rules.android.test(name)) {
        builds.android.push({
          name,
          version,
          url: `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${entry.path.split("/").map(encodeURIComponent).join("/")}`
        });
      } else if (folder === "PC" && rules.pc.test(name)) {
        builds.pc.push({
          name,
          version,
          url: `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${entry.path.split("/").map(encodeURIComponent).join("/")}`
        });
      }
    }

    if (tree.truncated) {
      console.warn("A árvore do repositório foi truncada pelo GitHub; alguns arquivos podem não aparecer.");
    }
    return builds;
  }

  async function start() {
    const targets = ["android-list", "pc-list"];
    try {
      for (const id of targets) {
        const target = document.getElementById(id);
        if (target) target.innerHTML = '<p class="loading">Procurando builds no GitHub...</p>';
      }
      const builds = await loadBuilds();
      renderBuilds("android-list", builds.android);
      renderBuilds("pc-list", builds.pc);
    } catch (error) {
      console.error("Falha ao carregar builds do TorajoRP:", error);
      const message = safeText(error && error.message ? error.message : "Erro desconhecido.");
      for (const id of targets) {
        const target = document.getElementById(id);
        if (target) target.innerHTML = `<p class="error">Não foi possível carregar as builds.<br>${message}</p>`;
      }
    }
  }

  start();
})();