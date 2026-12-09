(() => {
  "use strict";

  const documents = [
    { elementId: "terms-content", file: "termos-de-servico.txt" },
    { elementId: "privacy-content", file: "politica-de-privacidade.txt" }
  ];

  async function loadDocument(documentInfo) {
    const element = document.getElementById(documentInfo.elementId);
    if (!element) return;

    try {
      const response = await fetch(`${documentInfo.file}?v=${Date.now()}`, {
        cache: "no-store"
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const content = await response.text();
      if (!content.trim()) {
        throw new Error("O arquivo está vazio.");
      }

      // textContent exibe o texto como texto, sem interpretar HTML ou scripts.
      element.textContent = content.replace(/^\uFEFF/, "");
      element.classList.remove("document-loading", "document-error");
    } catch (error) {
      console.error(`Não foi possível carregar ${documentInfo.file}:`, error);
      element.textContent =
        `Não foi possível carregar este documento (${documentInfo.file}). ` +
        "Verifique se o arquivo está na raiz do site e tente atualizar a página.";
      element.classList.remove("document-loading");
      element.classList.add("document-error");
    }
  }

  documents.forEach(loadDocument);
})();
