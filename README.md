# Patch do sistema de downloads do VeradePocket

## Arquivos incluídos
- `app.js`: carrega as versões a partir de `lista.json`, separa Android e PC e ordena da mais nova para a mais antiga.
- `lista.json`: lista inicial vazia para você preencher com os links reais do Google Drive.
- `index_edits.txt`: dois textos para atualizar no `index.html` sem mexer no restante do layout.

## Formato de lista.json

```json
{
  "versoes": [
    {
      "dispositivo": "android",
      "versao": "1.04",
      "nome": "VeradePocket V1.04 Android.apk",
      "link": "https://drive.google.com/file/d/ID_DO_ARQUIVO/view"
    },
    {
      "dispositivo": "pc",
      "versao": "0.9.3",
      "nome": "VeradePocket V0.9.3 Windows.zip",
      "link": "https://drive.google.com/file/d/OUTRO_ID/view"
    }
  ]
}
```

`dispositivo` aceita `android` ou `pc`. `versao` deve ser numérica (por exemplo `0.9.3`, `1.04` ou `v1.2.0`). `nome` é o nome mostrado no site e `link` é o link HTTPS compartilhável do Drive.

As versões aparecem separadas por dispositivo, da mais nova para a mais antiga. Quando não houver versão válida para um dispositivo, aparece exatamente:
"nenhuma versão disponível, volte quando a gente lançar uma versão para este dispositivo!"

Para publicar uma atualização, envie o arquivo ao Drive, permita acesso a qualquer pessoa com o link e adicione a nova entrada em `lista.json`. Remover uma entrada da lista esconde a versão do site, mas não apaga o arquivo do Drive.

Substitua o `app.js` atual pelo incluído neste patch e coloque `lista.json` na raiz do site, junto de `index.html`. No `index.html`, atualize os textos conforme `index_edits.txt`. Não é necessário alterar `config.js` para o novo sistema.


Observação: o `index.html` atualizado não carrega mais `config.js`. O sistema de downloads consulta exclusivamente `lista.json`; não consulta a API do GitHub nem procura arquivos nas pastas ANDROID/PC.
