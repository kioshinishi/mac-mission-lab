// Área de membros — protótipo centrado no livro comprado
// Sem servidor: o progresso fica no localStorage deste aparelho.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BASE = document.querySelector('meta[name="mml-base"]')?.content || '';
  const url = (p) => BASE + p;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lockIcon = '<svg class="lock" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3.5" y="8" width="11" height="7.5" rx="2"/><path d="M6 8V5.8a3 3 0 0 1 6 0V8"/></svg>';

  // Livros: dados do site original. Os títulos dos capítulos ainda não existem no site, então aparecem em barras.
  const BOOK = { id: 'manual', title: 'Manual de Missiologia Nipônica', chapters: 28, img: '/assets/img/livro-pt.webp' };
  const LIBRARY = [
    { id: 'manual', title: 'Manual de Missiologia Nipônica', note: '8 partes · 28 capítulos', img: '/assets/img/livro-pt.webp', owned: true },
    { id: 'livro01', title: 'Vocação e Chamado', note: 'Livro 01', owned: false }
  ];
  const TOTAL = BOOK.chapters;

  // Estado
  const SEED = { done: { 1: 1, 2: 1, 3: 1 }, started: { 4: 1 }, last: 4 };
  const load = () => { try { return JSON.parse(localStorage.getItem('mml-proto-livro')) || structuredClone(SEED); } catch (e) { return structuredClone(SEED); } };
  const state = load();
  const save = () => { try { localStorage.setItem('mml-proto-livro', JSON.stringify(state)); } catch (e) { /* sem armazenamento */ } };
  const doneCount = () => Object.keys(state.done).length;
  const chState = (n) => state.done[n] ? 'done' : state.started[n] ? 'half' : '';
  const nextChapter = () => { for (let n = 1; n <= TOTAL; n++) if (!state.done[n]) return n; return null; };
  const chUrl = (n) => url(`/membros/capitulo?n=${n}`);

  // Barras do conteúdo simulado (larguras fixas por capítulo)
  function rng(seed) { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); }
  const bar = (w, extra = '') => `<span class="sk${extra}" data-w="${Math.round(w)}"></span>`;
  function para(r, lines) { let h = '<div class="sk-p">'; for (let i = 0; i < lines; i++) h += bar(i === lines - 1 ? 35 + r() * 35 : 88 + r() * 12); return h + '</div>'; }
  function skeleton(seed, blocks = 6) {
    const r = rng(seed); let h = '';
    for (let b = 0; b < blocks; b++) {
      if (b === 2) h += '<div class="sk sk-img"></div>';
      else if (b === 3) h += bar(40 + r() * 25, ' sk-h');
      h += para(r, 3 + Math.floor(r() * 3));
    }
    return h;
  }

  // Larguras aplicadas pelo script (compatível com a política de segurança)
  const applyW = (root = document) => $$('[data-w]', root).forEach((e) => { e.style.width = `${e.dataset.w}%`; });
  new MutationObserver(() => applyW()).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-w'] });
  applyW();
  const stagger = (el) => { el.classList.add('m-cascade'); [...el.children].forEach((c, i) => c.style.setProperty('--i', i)); };
  const pill = $('[data-total-pill]');
  const updatePill = () => { if (pill) pill.textContent = `${doneCount()} de ${TOTAL} capítulos`; };
  updatePill();

  // Preferências de leitura
  const prefsBtn = $('[data-prefs-toggle]');
  const prefsPanel = $('#prefs-panel');
  const getPrefs = () => { try { return JSON.parse(localStorage.getItem('mml-prefs') || '{}'); } catch (e) { return {}; } };
  function syncPrefs() {
    const root = document.documentElement;
    $$('[data-font]', prefsPanel).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.font === root.dataset.font)));
    $$('[data-theme-set]', prefsPanel).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.themeSet === root.dataset.theme)));
  }
  const setPrefs = (patch) => {
    const p = { ...getPrefs(), ...patch };
    try { localStorage.setItem('mml-prefs', JSON.stringify(p)); } catch (e) { /* sem armazenamento */ }
    document.documentElement.dataset.font = p.font || 'm';
    document.documentElement.dataset.theme = p.theme || 'light';
    syncPrefs();
  };
  if (prefsBtn && prefsPanel) {
    syncPrefs();
    const closePrefs = () => { prefsPanel.hidden = true; prefsBtn.setAttribute('aria-expanded', 'false'); };
    prefsBtn.addEventListener('click', () => { const open = prefsPanel.hidden; prefsPanel.hidden = !open; prefsBtn.setAttribute('aria-expanded', String(open)); });
    $$('[data-font]', prefsPanel).forEach((b) => b.addEventListener('click', () => setPrefs({ font: b.dataset.font })));
    $$('[data-theme-set]', prefsPanel).forEach((b) => b.addEventListener('click', () => setPrefs({ theme: b.dataset.themeSet })));
    document.addEventListener('click', (e) => { if (!e.target.closest('.m-prefs')) closePrefs(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !prefsPanel.hidden) { closePrefs(); prefsBtn.focus(); } });
  }
  $('[data-reset]')?.addEventListener('click', () => { try { localStorage.removeItem('mml-proto-livro'); } catch (e) { /* sem armazenamento */ } location.reload(); });

  // Aviso curto (mesmo componente do site)
  const toast = $('.toast'); let toastTimer;
  const notify = (msg) => {
    if (!toast) return;
    clearTimeout(toastTimer); toast.classList.remove('is-leaving'); toast.hidden = true; toast.textContent = msg;
    requestAnimationFrame(() => { toast.hidden = false; });
    toastTimer = setTimeout(() => { toast.classList.add('is-leaving'); setTimeout(() => { toast.hidden = true; toast.classList.remove('is-leaving'); }, 300); }, 4200);
  };

  const page = document.body.dataset.page;
  const chapterRow = (n, nx) => {
    const s = chState(n); const label = s === 'done' ? 'concluído' : s === 'half' ? 'em andamento' : 'não começado';
    const r = rng('t' + n);
    return `<li><a href="${chUrl(n)}"><span class="state ${s}" role="img" aria-label="${label}">${s === 'done' ? '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 7.5 6 10.5 11 4"/></svg>' : ''}</span><span class="ch-label"><span class="n">Capítulo ${n}</span>${bar(45 + r() * 45, ' sk-title')}</span>${n === nx ? '<span class="tag-next">Próximo</span>' : ''}</a></li>`;
  };

  // Entrar
  if (page === 'login') {
    $('[data-login]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      $('[data-login-note]').textContent = 'No protótipo, você entra direto. Abrindo o painel…';
      setTimeout(() => { location.href = url('/membros/painel'); }, 900);
    });
  }

  // Painel
  if (page === 'painel') {
    const nx = nextChapter(); const d = doneCount();
    $('[data-continue]').innerHTML = nx
      ? `<p class="meta">${esc(BOOK.title)} · Capítulo ${nx} de ${TOTAL}</p>
         <div class="m-continue-title" aria-hidden="true">${bar(80, ' sk-on-dark')}${bar(55, ' sk-on-dark')}</div>
         <div><div class="bar" aria-hidden="true"><i data-w="${(d / TOTAL) * 100}"></i></div><p class="meta mt8">${d} de ${TOTAL} capítulos concluídos</p></div>
         <a class="btn btn-red" href="${chUrl(nx)}">${state.started[nx] ? 'Continuar leitura' : 'Começar capítulo'}</a>`
      : `<p class="meta">${esc(BOOK.title)}</p><h2>Você concluiu os ${TOTAL} capítulos.</h2><a class="btn btn-red" href="${url('/membros/capitulos')}">Rever os capítulos</a>`;
    const pct = Math.round((d / TOTAL) * 100); const C = 2 * Math.PI * 42;
    $('[data-ring]').innerHTML = `<svg width="104" height="104" viewBox="0 0 104 104" aria-hidden="true"><circle class="track" cx="52" cy="52" r="42" fill="none" stroke-width="10"/><circle class="value" cx="52" cy="52" r="42" fill="none" stroke-width="10" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-offset="${C * (1 - d / TOTAL)}"/></svg><div><b>${pct}%</b><p class="meta">${d} de ${TOTAL} capítulos concluídos</p></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const v = $('[data-ring] .value'); v.style.strokeDashoffset = v.dataset.offset; }));
    const mid = nx || TOTAL - 1;
    const around = [mid - 1, mid, mid + 1].filter((n) => n >= 1 && n <= TOTAL);
    $('[data-recent]').innerHTML = `<ol class="m-lessons m-lessons-flat">${around.map((n) => chapterRow(n, nx)).join('')}</ol><a class="btn btn-line mt8" href="${url('/membros/capitulos')}">Ver os ${TOTAL} capítulos</a>`;
    $('[data-mini-books]').innerHTML = LIBRARY.map((b) => `<a class="m-book-mini${b.owned ? '' : ' is-locked'}" href="${b.owned ? url('/membros/capitulos') : url('/membros/biblioteca')}">${b.img ? `<img src="${url(b.img)}" alt="" width="64" height="85">` : `<span class="m-cover m-cover-plain" aria-hidden="true">${lockIcon}</span>`}<span><strong>${esc(b.title)}</strong><span class="meta block">${b.owned ? 'Liberado' : 'Bloqueado'}</span></span></a>`).join('');
    stagger($('[data-dash]'));
  }

  // Lista de capítulos
  if (page === 'capitulos') {
    const nx = nextChapter(); const d = doneCount();
    $('[data-book-progress]').innerHTML = `<div class="bar" aria-hidden="true"><i data-w="${(d / TOTAL) * 100}"></i></div><p class="meta mt8">${d} de ${TOTAL} capítulos concluídos</p>${nx ? `<a class="btn btn-red mt8" href="${chUrl(nx)}">${state.started[nx] ? 'Continuar leitura' : 'Começar capítulo ' + nx}</a>` : ''}`;
    $('[data-chapters]').innerHTML = Array.from({ length: TOTAL }, (_, i) => chapterRow(i + 1, nx)).join('');
  }

  // Capítulo
  if (page === 'capitulo') {
    const n = Math.min(Math.max(parseInt(new URLSearchParams(location.search).get('n'), 10) || 1, 1), TOTAL);
    document.title = `Capítulo ${n} | ${BOOK.title}`;
    if (!state.done[n]) state.started[n] = 1;
    state.last = n; save();
    $('[data-crumbs]').innerHTML = `<a href="${url('/membros/capitulos')}">${esc(BOOK.title)}</a><span aria-hidden="true">/</span><span>Capítulo ${n}</span>`;
    $('[data-ch-meta]').textContent = `Capítulo ${n} de ${TOTAL}`;
    $('[data-ch-title]').textContent = `Capítulo ${n}`;
    $('[data-ch-title-sk]').dataset.w = String(Math.round(60 + rng('t' + n)() * 30));
    const reader = $('[data-reader]'); reader.innerHTML = skeleton('c' + n, 6); reader.classList.add('sk-shimmer');
    const r = rng('x' + n);
    $('[data-objectives]').innerHTML = [0, 1, 2].map(() => `<li>${bar(55 + r() * 40)}</li>`).join('');
    $('[data-lessons-text]').innerHTML = para(r, 4) + para(r, 3);
    $('[data-group-questions]').innerHTML = [0, 1, 2].map(() => `<li>${bar(60 + r() * 35)}${bar(25 + r() * 30)}</li>`).join('');

    // Exercício de alternativas (no protótipo, a certa é fixa: B na 1ª, C na 2ª)
    const RIGHT = [1, 2]; const quiz = $('[data-quiz]');
    quiz.innerHTML = [0, 1].map((qi) => `<fieldset class="m-q" data-q="${qi}">
      <legend><span class="meta">Pergunta ${qi + 1} de 2</span>${bar(70 + r() * 25, ' sk-tall')}${bar(30 + r() * 30, ' sk-tall')}</legend>
      <div class="m-opts">${['A', 'B', 'C', 'D'].map((L, oi) => `<label class="m-opt"><input type="radio" name="q${qi}" value="${oi}"><span class="letter" aria-hidden="true">${L}</span>${bar(45 + r() * 45)}<span class="visually-hidden">Alternativa ${L}</span></label>`).join('')}</div>
      <div class="m-q-actions"><button class="btn btn-line" type="button" data-answer>Responder</button></div>
      <p class="m-feedback" aria-live="polite"></p></fieldset>`).join('');
    const answered = new Set(); const finishBtn = $('[data-finish]');
    const refreshFinish = () => { finishBtn.disabled = answered.size < 2 && !state.done[n]; };
    $$('.m-q', quiz).forEach((fs) => {
      const qi = Number(fs.dataset.q); const fb = $('.m-feedback', fs);
      $('[data-answer]', fs).addEventListener('click', () => {
        const pick = $('input:checked', fs);
        $$('.m-opt', fs).forEach((o) => o.classList.remove('is-right', 'is-wrong'));
        if (!pick) { fb.className = 'm-feedback no'; fb.textContent = 'Escolha uma alternativa.'; return; }
        const opt = pick.closest('.m-opt');
        if (Number(pick.value) === RIGHT[qi]) { opt.classList.add('is-right'); fb.className = 'm-feedback ok'; fb.textContent = 'Resposta certa.'; answered.add(qi); }
        else { opt.classList.add('is-wrong'); fb.className = 'm-feedback no'; fb.textContent = 'Ainda não. Releia o capítulo e tente outra alternativa.'; }
        refreshFinish();
      });
    });
    const doneBox = $('[data-done-box]');
    const showDone = () => { doneBox.hidden = false; finishBtn.hidden = true; $('[data-finish-hint]').hidden = true; };
    if (state.done[n]) showDone();
    refreshFinish();
    finishBtn.addEventListener('click', () => { state.done[n] = 1; delete state.started[n]; save(); showDone(); updatePill(); doneBox.classList.add('m-page-enter'); });
    $('[data-pager]').innerHTML = (n > 1 ? `<a href="${chUrl(n - 1)}"><span class="meta">Anterior</span><span class="t">Capítulo ${n - 1}</span></a>` : '<span></span>') +
      (n < TOTAL ? `<a class="next" href="${chUrl(n + 1)}"><span class="meta">Próximo</span><span class="t">Capítulo ${n + 1}</span></a>` : '');
    $$('[data-ask-lesson]').forEach((el) => { el.textContent = `${BOOK.title} · Capítulo ${n}`; });
  }

  // Biblioteca
  if (page === 'biblioteca') {
    const list = $('[data-books]'); const d = doneCount();
    list.innerHTML = LIBRARY.map((b) => {
      const cover = b.img ? `<img src="${url(b.img)}" alt="" width="840" height="1050">` : `<div class="cover-plain"><b>${esc(b.title)}</b><span>${esc(b.note)}</span></div>`;
      if (b.owned) return `<a class="m-book" href="${url('/membros/capitulos')}"><div class="cover">${cover}</div><div><strong>${esc(b.title)}</strong><p class="meta">${esc(b.note)}</p></div><div><div class="bar" aria-hidden="true"><i data-w="${(d / TOTAL) * 100}"></i></div><p class="meta mt8">${d} de ${TOTAL} capítulos</p></div></a>`;
      return `<div class="m-book is-locked"><div class="cover">${cover}<span class="lock-badge">${lockIcon}</span></div><div><strong>${esc(b.title)}</strong><p class="meta">${esc(b.note)} · Bloqueado</p></div><button class="btn btn-line" type="button" data-buy>Comprar este livro</button></div>`;
    }).join('');
    $$('[data-buy]', list).forEach((btn) => btn.addEventListener('click', () => notify('No protótipo, a compra não está ativa.')));
    stagger(list);
  }

  // Perguntar ao professor
  const sheet = $('#ask-panel'); const backdrop = $('.m-sheet-backdrop'); let lastFocus = null;
  const openAsk = () => { lastFocus = document.activeElement; sheet.hidden = false; backdrop.hidden = false; document.body.style.overflow = 'hidden'; $('[data-ask-form]').hidden = false; $('[data-ask-done]').hidden = true; setTimeout(() => $('textarea', sheet)?.focus(), 60); };
  const closeAsk = () => { sheet.hidden = true; backdrop.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); };
  $$('[data-ask-open]').forEach((b) => b.addEventListener('click', openAsk));
  $$('[data-ask-close]').forEach((b) => b.addEventListener('click', closeAsk));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet && !sheet.hidden) closeAsk(); });
  $('[data-ask-form]')?.addEventListener('submit', (e) => { e.preventDefault(); e.target.reset(); e.target.hidden = true; $('[data-ask-done]').hidden = false; $('[data-ask-done] button')?.focus(); });
})();
