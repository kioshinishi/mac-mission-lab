// Monta o site em dist/ a partir de src/.
// Cada página em src/pages começa com um comentário JSON de metadados:
// <!-- {"title": "...", "description": "...", "nav": "formatos", "layout": "page"} -->
// O cabeçalho e o rodapé ficam em src/partials: mudou lá, mudou em todas as páginas.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';

const SRC = 'src';
// Opções: --out <pasta> (padrão dist) e --base <caminho> (ex.: /mac-mission-lab, para o GitHub Pages)
const arg = (name, fallback) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : fallback; };
const OUT = arg('--out', 'dist');
const BASE = arg('--base', '').replace(/\/$/, '');
const withBase = (html) => BASE ? html.replace(/(href|src)="\/(?!\/)/g, `$1="${BASE}/`) : html;
const partial = (name) => readFileSync(join(SRC, 'partials', name + '.html'), 'utf8');

function pagesIn(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? pagesIn(full) : name.endsWith('.html') ? [full] : [];
  });
}

function render(file) {
  const raw = readFileSync(file, 'utf8');
  const match = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!match) throw new Error(`${file}: falta o comentário de metadados`);
  const meta = JSON.parse(match[1]);
  const body = raw.slice(match[0].length);
  const path = relative(join(SRC, 'pages'), file).replace(/\\/g, '/');

  let head = partial('head')
    .replaceAll('{{title}}', meta.title)
    .replaceAll('{{description}}', meta.description)
    .replaceAll('{{bodyClass}}', meta.bodyClass || '')
    .replaceAll('{{base}}', BASE)
    .replaceAll('{{extraHead}}', (meta.layout === 'member' || meta.memberAssets) ? partial('member-head') : '');

  if (meta.layout === 'bare') return head + body + partial('end');
  if (meta.layout === 'member') {
    const cur = (html) => ['painel', 'capitulos', 'biblioteca'].reduce((h, id) => h.replaceAll(`{{cur:${id}}}`, meta.nav === id ? ' aria-current="page"' : ''), html);
    return head + cur(partial('member-header')) + '<main id="conteudo" class="m-main">\n' + body + '</main>\n' + cur(partial('member-tabbar')) + partial('member-end') + partial('end');
  }

  let header = partial('header');
  for (const id of ['inicio', 'formatos', 'formacao', 'livro', 'visao', 'participar']) {
    header = header.replaceAll(`{{cur:${id}}}`, meta.nav === id ? ' aria-current="page"' : '');
  }
  return head + header + '<main id="conteudo">\n' + body + '</main>\n' + partial('footer') + partial('end');
}

if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });
for (const file of pagesIn(join(SRC, 'pages'))) {
  const target = join(OUT, relative(join(SRC, 'pages'), file));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, withBase(render(file)));
}
cpSync(join(SRC, 'assets'), join(OUT, 'assets'), { recursive: true });
cpSync('public', OUT, { recursive: true });
writeFileSync(join(OUT, '.nojekyll'), '');
console.log(`Site montado em ${OUT}/` + (BASE ? ` (base ${BASE})` : ''));
