# MAC Mission Lab — proposta de redesign

Proposta visual para o site macmissionlab.site, só em português. Todo o texto vem do site original.

## Como está organizado

- `src/partials/` — cabeçalho, rodapé e `<head>`. Um arquivo cada, usado por todas as páginas.
- `src/pages/` — o conteúdo de cada página. A primeira linha de cada arquivo traz título, descrição e item ativo do menu.
- `src/assets/` — estilos, script, imagens e a fonte Archivo (licença OFL em `fonts/OFL.txt`).
- `public/` — arquivos copiados direto para a raiz: `_headers` (regras de segurança do Cloudflare Pages) e `robots.txt`.
- `build.mjs` — junta tudo em `dist/`. Sem dependências: só Node.

## Montar

```
node build.mjs
```

## Publicar no Cloudflare Pages

- Comando de build: `node build.mjs`
- Pasta de saída: `dist`

## Observações

- É um exemplo: o formulário de cadastro não envia dados, e os idiomas 日本語, Español e English mostram um aviso.
- As páginas têm `noindex`, para não concorrer com o site oficial no Google.
