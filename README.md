# MAC Mission Lab — proposta de redesign

Proposta visual para o site macmissionlab.site, só em português. Todo o texto vem do site original.

## Como está organizado

- `src/partials/` — cabeçalho, rodapé e `<head>`. Um arquivo cada, usado por todas as páginas.
- `src/pages/` — o conteúdo de cada página. A primeira linha de cada arquivo traz título, descrição e item ativo do menu.
- `src/assets/` — estilos, script, imagens e a fonte Archivo (licença OFL em `fonts/OFL.txt`).
- `public/` — arquivos copiados direto para a raiz: `_headers` (regras de segurança do Cloudflare Pages) e `robots.txt`.
- `build.mjs` — junta tudo em `dist/`. Sem dependências: só Node.

## Área de membros (protótipo)

- Páginas em `src/pages/membros/`: entrar, painel, trilha, aula (com exercício e "Perguntar ao professor") e biblioteca com leitor.
- Títulos reais dos Packs e das aulas; o conteúdo aparece como barras cinzas.
- Preferências: 3 tamanhos de letra e tema claro ou escuro (`assets/js/prefs.js`).
- Sem servidor: o progresso fica no `localStorage` do aparelho. A versão real usaria Supabase (login e dados) e Resend (e-mail ao professor).

## Montar

```
node build.mjs
```

## Publicar no GitHub Pages (versão atual)

- `npm run build:github` gera a pasta `docs/` com os caminhos de `/mac-mission-lab`.
- No GitHub: Settings → Pages → Deploy from a branch → `main` / `docs`.
- Depois de mudar algo em `src/`, rode o comando de novo e faça commit da pasta `docs/`.
- No GitHub Pages, o arquivo `_headers` não tem efeito.

## Publicar no Cloudflare Pages (alternativa)

- Comando de build: `node build.mjs`
- Pasta de saída: `dist`

## Observações

- É um exemplo: o formulário de cadastro não envia dados, e os idiomas 日本語, Español e English mostram um aviso.
- As páginas têm `noindex`, para não concorrer com o site oficial no Google.
