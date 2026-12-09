# VeradePocket — site em páginas separadas

## Páginas
- `index.html`: página inicial e apresentação do VeradePocket.
- `downloads.html`: downloads separados para Android e Windows.
- `termos-de-servico.html`: página própria dos Termos de Serviço.
- `politica-de-privacidade.html`: página própria da Política de Privacidade.

## Downloads
O sistema continua usando `lista.json` e o `app.js` original. Os links e versões existentes foram preservados.

## SEO incluído
- Títulos e descrições próprios por página.
- URLs canônicas no domínio `https://torajorp.com.br/`.
- Metadados Open Graph e Twitter.
- Dados estruturados JSON-LD.
- `robots.txt` e `sitemap.xml`.
- Links internos rastreáveis entre as páginas.
- Conteúdo textual específico por página e idioma `pt-BR`.

## Importante: documentos legais
As páginas legais carregam `termos-de-servico.txt` e `politica-de-privacidade.txt` da raiz do site usando `document-loader.js`. Os dois arquivos TXT já estão incluídos neste pacote. O carregador insere o conteúdo usando `textContent`, então o texto é exibido como texto simples e não é interpretado como HTML ou JavaScript.

## Frases
Foram incluídas 50 frases autorais curtas distribuídas naturalmente pelas quatro páginas. Elas são conteúdo editorial, não citações atribuídas a pessoas nem cláusulas legais.

## Publicação
Envie todos os arquivos e pastas deste ZIP para a raiz do repositório/site, mantendo `assets/` e `lista.json`. Depois, no Google Search Console, verifique o domínio e envie `https://torajorp.com.br/sitemap.xml`. A indexação e a posição dependem do Google; não existe código que garanta o primeiro lugar.
