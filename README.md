# TorajoRP — Site oficial

Site único do TorajoRP: a seção de downloads aparece primeiro; abaixo ficam os Termos de Serviço e a Política de Privacidade.

## Estrutura

- `index.html`, `style.css`, `app.js`, `config.js`: site.
- `assets/logo.png`: logo.
- `ANDROID/`: APKs Android.
- `PC/`: arquivos ZIP para Windows.
- `termos-de-servico.txt`: cópia para download dos Termos de Serviço.
- `politica-de-privacidade.txt`: cópia para download da Política de Privacidade.

## Downloads automáticos

O site consulta a GitHub Contents API para listar as pastas `ANDROID` e `PC` do repositório configurado em `config.js`. O site não precisa estar hospedado no mesmo domínio do repositório.

O site procura arquivos `.apk` dentro de `ANDROID/` e arquivos `.zip` dentro de `PC/`. O nome precisa conter uma versão com três partes numéricas, como `0.8.0` ou `V1.2.3`. Exemplos: `TorajoRP-V0.8.0 For android 11-16.apk` e `TorajoRP-V0.8.0.zip`. A busca considera também subpastas dentro de ANDROID e PC. Os downloads apontam para os arquivos do repositório no GitHub.

O `config.js` deve apontar para o repositório público que realmente contém as builds (não necessariamente o repositório do site). O site consulta a árvore completa da branch e procura arquivos nas pastas `ANDROID/` e `PC/`, inclusive em subpastas. Se `branch` ficar vazio, a branch padrão é detectada automaticamente.

## Testar localmente

Não abra `index.html` diretamente com `file://`. Inicie um servidor local na pasta do site.

Com Python instalado, abra o terminal nesta pasta e execute:

```bash
python -m http.server 8000
```

Depois acesse:

`http://localhost:8000`

A listagem de builds ainda consulta o repositório público no GitHub, então é necessário estar conectado à internet. Os documentos, imagens, CSS e navegação funcionam a partir dos arquivos locais.

Também pode usar a extensão Live Server do VS Code.

## Publicar no GitHub Pages

1. Envie o conteúdo desta pasta para a raiz do repositório público usado pelo GitHub Pages.
2. No GitHub, abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, branch `main` e pasta `/ (root)`.
4. Salve e aguarde a publicação.

## Usar o domínio próprio

Depois de registrar `torajorp.com.br`, configure o domínio personalizado em **Settings → Pages → Custom domain** no repositório do site. O GitHub Pages informará os registros DNS necessários. Configure exatamente esses registros no provedor DNS do domínio e aguarde a validação/HTTPS.

Não foi incluído um arquivo `CNAME` nesta versão porque o domínio ainda precisa ser configurado no GitHub Pages. Depois de adicionar o domínio nas configurações do Pages, o GitHub cria/gerencia esse arquivo.

## Importante

Os documentos foram incorporados a partir dos arquivos fornecidos, sem revisão jurídica nem alteração do conteúdo. Antes da publicação, a responsável legal deve confirmar que a Política de Privacidade e os Termos continuam correspondendo ao funcionamento real do jogo, especialmente quando o sistema de contas e e-mails for implementado.
