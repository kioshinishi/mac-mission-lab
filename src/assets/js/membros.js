// Área de membros — protótipo (sem servidor: o progresso fica no localStorage deste aparelho)
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BASE = document.querySelector('meta[name="mml-base"]')?.content || '';
  const url = (p) => BASE + p;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Conteúdo: títulos reais da grade (site original); o texto das aulas é simulado
  const PACKS = [
    { id: 'call', name: 'Call Pack', sub: 'Chamado e caráter missionário', aulas: ['Vocação e Chamado', 'Paixão por Almas', 'Renúncia de Direitos', 'Identidade em Cristo e Caráter Missionário', 'Humildade, Serviço e Submissão à Liderança', 'Maturidade Emocional e Resolução de Conflitos'] },
    { id: 'move', name: 'Move Pack', sub: 'Reino de Deus e vida no Espírito', aulas: ['Reino de Deus', 'Mover do Espírito', 'Liberação Profética', 'Escuta e Clamor', 'Discernimento Espiritual e Avaliação Bíblica das Impressões Proféticas', 'Adoração, Missão e Louvor Profético'] },
    { id: 'talk', name: 'Talk Pack', sub: 'Evangelismo e discipulado', aulas: ['Evangelismo de Impacto', 'Comunicação Clara do Evangelho', 'Testemunho Pessoal e Conversas de Fé', 'Evangelismo Relacional e Hospitalidade', 'Apologética Prática e Perguntas sobre a Fé', 'Primeiros Passos no Discipulado'] },
    { id: 'action', name: 'Action Pack', sub: 'Cultura e prática no campo missionário', aulas: ['Cosmovisão', 'Missões no Japão', 'Comunicação Intercultural em Japonês, Inglês e Português', 'Parceria com Igrejas Locais e Serviço em Equipe', 'Leitura do Campo e Planejamento de Ações Missionárias', 'Plantação de Igrejas e Formação de Núcleos Pioneiros'] }
  ];
  const BOOKS = [
    { id: 'manual', title: 'Manual de Missiologia Nipônica', note: '28 capítulos', pages: 28, unit: 'Capítulo', img: '/assets/img/livro-pt.webp' },
    { id: 'livro01', title: 'Vocação e Chamado', note: 'Livro 01 · Call Pack', pages: 12, unit: 'Página' }
  ];
  const TOTAL = PACKS.reduce((n, p) => n + p.aulas.length, 0);
  const key = (p, n) => `${p}-${n}`;

  // Estado salvo no aparelho
  const SEED = { done: { 'call-1': 1, 'call-2': 1, 'call-3': 1 }, started: { 'call-4': 1 }, last: 'call-4', reading: { manual: 3 } };
  const load = () => { try { return JSON.parse(localStorage.getItem('mml-proto')) || structuredClone(SEED); } catch (e) { return structuredClone(SEED); } };
  let state = load();
  const save = () => { try { localStorage.setItem('mml-proto', JSON.stringify(state)); } catch (e) { /* armazenamento indisponível */ } };
  const doneCount = (packId) => PACKS.filter((p) => !packId || p.id === packId).reduce((n, p) => n + p.aulas.filter((_, i) => state.done[key(p.id, i + 1)]).length, 0);
  const lessonState = (p, n) => state.done[key(p, n)] ? 'done' : state.started[key(p, n)] ? 'half' : '';
  const nextLesson = () => {
    for (const p of PACKS) for (let i = 1; i <= p.aulas.length; i++) if (!state.done[key(p.id, i)]) return { p, n: i };
    return null;
  };
  const lessonUrl = (p, n) => url(`/membros/aula?pack=${p}&n=${n}`);

  // Barras do conteúdo simulado: larguras variadas, sempre iguais para a mesma aula
  function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); }
  function para(r, lines) { let h = '<div class="sk-p">'; for (let i = 0; i < lines; i++) h += `<span class="sk" data-w="${i === lines - 1 ? 35 + r() * 35 : 88 + r() * 12}"></span>`; return h + '</div>'; }
  function skeleton(seed, blocks = 6) {
    const r = rng(seed); let h = '';
    for (let b = 0; b < blocks; b++) {
      if (b === 2) h += '<div class="sk sk-img"></div>';
      else if (b === 3) h += `<span class="sk sk-h" data-w="${40 + r() * 25}"></span>`;
      h += para(r, 3 + Math.floor(r() * 3));
    }
    return h;
  }

  // Cabeçalho: progresso, preferências, reiniciar
  const pill = $('[data-total-pill]');
  if (pill) pill.textContent = `${doneCount()} de ${TOTAL} aulas`;

  const prefsBtn = $('[data-prefs-toggle]');
  const prefsPanel = $('#prefs-panel');
  const getPrefs = () => { try { return JSON.parse(localStorage.getItem('mml-prefs') || '{}'); } catch (e) { return {}; } };
  const setPrefs = (patch) => {
    const p = { ...getPrefs(), ...patch };
    try { localStorage.setItem('mml-prefs', JSON.stringify(p)); } catch (e) { /* sem armazenamento */ }
    document.documentElement.dataset.font = p.font || 'm';
    document.documentElement.dataset.theme = p.theme || 'light';
    syncPrefs();
  };
  function syncPrefs() {
    const root = document.documentElement;
    $$('[data-font]', prefsPanel).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.font === root.dataset.font)));
    $$('[data-theme-set]', prefsPanel).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.themeSet === root.dataset.theme)));
  }
  if (prefsBtn && prefsPanel) {
    syncPrefs();
    prefsBtn.addEventListener('click', () => {
      const open = prefsPanel.hidden;
      prefsPanel.hidden = !open;
      prefsBtn.setAttribute('aria-expanded', String(open));
    });
    $$('[data-font]', prefsPanel).forEach((b) => b.addEventListener('click', () => setPrefs({ font: b.dataset.font })));
    $$('[data-theme-set]', prefsPanel).forEach((b) => b.addEventListener('click', () => setPrefs({ theme: b.dataset.themeSet })));
    document.addEventListener('click', (e) => { if (!e.target.closest('.m-prefs')) { prefsPanel.hidden = true; prefsBtn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !prefsPanel.hidden) { prefsPanel.hidden = true; prefsBtn.setAttribute('aria-expanded', 'false'); prefsBtn.focus(); } });
  }
  $('[data-reset]')?.addEventListener('click', () => {
    try { localStorage.removeItem('mml-proto'); } catch (e) { /* sem armazenamento */ }
    location.reload();
  });

  const applyW = (root = document) => $$('[data-w]', root).forEach((e) => { e.style.width = `${e.dataset.w}%`; });
  new MutationObserver(() => applyW()).observe(document.body, { childList: true, subtree: true });
  const stagger = (el) => { el.classList.add('m-cascade'); [...el.children].forEach((c, i) => c.style.setProperty('--i', i)); };
  const page = document.body.dataset.page;

  // Entrar
  if (page === 'login') {
    const f = $('[data-login]');
    f?.addEventListener('submit', (e) => {
      e.preventDefault();
      $('[data-login-note]').textContent = 'No protótipo, você entra direto. Abrindo o painel…';
      setTimeout(() => { location.href = url('/membros/painel'); }, 900);
    });
  }

  // Painel
  if (page === 'painel') {
    const nx = nextLesson();
    const cont = $('[data-continue]');
    if (nx) {
      const pDone = doneCount(nx.p.id);
      cont.innerHTML = `<p class="meta">${esc(nx.p.name)} · Aula ${nx.n} de ${nx.p.aulas.length}</p>
        <h2>${esc(nx.p.aulas[nx.n - 1])}</h2>
        <div><div class="bar" aria-hidden="true"><i data-w="${(pDone / nx.p.aulas.length) * 100}"></i></div><p class="meta mt8">${pDone} de ${nx.p.aulas.length} aulas deste Pack</p></div>
        <a class="btn btn-red" href="${lessonUrl(nx.p.id, nx.n)}">${state.started[key(nx.p.id, nx.n)] ? 'Continuar aula' : 'Começar aula'}</a>`;
    } else {
      cont.innerHTML = '<p class="meta">Curso completo</p><h2>Você concluiu as 24 aulas.</h2><a class="btn btn-red" href="' + url('/membros/trilha') + '">Rever a trilha</a>';
    }
    const d = doneCount(); const pct = Math.round((d / TOTAL) * 100); const C = 2 * Math.PI * 42;
    $('[data-ring]').innerHTML = `<svg width="104" height="104" viewBox="0 0 104 104" aria-hidden="true"><circle class="track" cx="52" cy="52" r="42" fill="none" stroke-width="10"/><circle class="value" cx="52" cy="52" r="42" fill="none" stroke-width="10" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-offset="${C * (1 - d / TOTAL)}"/></svg>
      <div><b>${pct}%</b><p class="meta">${d} de ${TOTAL} aulas concluídas</p></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const v = $('[data-ring] .value'); v.style.strokeDashoffset = v.dataset.offset; }));
    const list = $('[data-pack-list]');
    list.innerHTML = PACKS.map((p) => { const c = doneCount(p.id); return `<a class="m-pack-row" href="${url('/membros/trilha')}#${p.id}"><strong>${esc(p.name)}</strong><span class="meta">${c} de ${p.aulas.length}</span><div class="bar" aria-hidden="true"><i data-w="${(c / p.aulas.length) * 100}"></i></div></a>`; }).join('');
    const b = BOOKS[0]; const at = state.reading[b.id] || 1;
    $('[data-book-mini]').innerHTML = `<a class="m-book-mini" href="${url('/membros/biblioteca?livro=' + b.id)}"><img src="${url(b.img)}" alt="" width="64" height="85"><span><strong>${esc(b.title)}</strong><span class="meta block">${b.unit} ${at} de ${b.pages}</span></span></a>`;
    stagger($('[data-dash]'));
  }

  // Trilha
  if (page === 'trilha') {
    const nx = nextLesson();
    const wrap = $('[data-track]');
    wrap.innerHTML = PACKS.map((p) => {
      const c = doneCount(p.id);
      return `<section class="m-card m-pack" id="${p.id}" aria-labelledby="h-${p.id}">
        <div class="m-pack-head"><h2 id="h-${p.id}">${esc(p.name)}</h2><span class="meta">${c} de ${p.aulas.length}</span><div class="bar" aria-hidden="true"><i data-w="${(c / p.aulas.length) * 100}"></i></div><span class="meta">${esc(p.sub)}</span></div>
        <ol class="m-lessons">${p.aulas.map((t, i) => {
          const s = lessonState(p.id, i + 1); const isNext = nx && nx.p.id === p.id && nx.n === i + 1;
          const label = s === 'done' ? 'concluída' : s === 'half' ? 'em andamento' : 'não começada';
          return `<li><a href="${lessonUrl(p.id, i + 1)}"><span class="state ${s}" role="img" aria-label="${label}">${s === 'done' ? '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 7.5 6 10.5 11 4"/></svg>' : ''}</span><span><span class="n">Aula ${i + 1}</span><span class="t">${esc(t)}</span></span>${isNext ? '<span class="tag-next">Próxima</span>' : ''}</a></li>`;
        }).join('')}</ol></section>`;
    }).join('');
    stagger(wrap);
  }

  // Aula
  if (page === 'aula') {
    const q = new URLSearchParams(location.search);
    const p = PACKS.find((x) => x.id === q.get('pack')) || PACKS[0];
    const n = Math.min(Math.max(parseInt(q.get('n'), 10) || 1, 1), p.aulas.length);
    const k = key(p.id, n); const title = p.aulas[n - 1];
    document.title = `${title} | Área de membros`;
    if (!state.done[k]) { state.started[k] = 1; }
    state.last = k; save();
    $('[data-crumbs]').innerHTML = `<a href="${url('/membros/trilha')}">Trilha</a><span aria-hidden="true">/</span><a href="${url('/membros/trilha')}#${p.id}">${esc(p.name)}</a><span aria-hidden="true">/</span><span>Aula ${n}</span>`;
    $('[data-lesson-meta]').textContent = `${p.name} · Aula ${n} de ${p.aulas.length}`;
    $('[data-lesson-title]').textContent = title;
    $('[data-reader]').innerHTML = skeleton(k, 6);
    $('[data-reader]').classList.add('sk-shimmer');

    // Exercício: 2 perguntas, 4 alternativas cada; no protótipo a certa é sempre a mesma por pergunta
    const r = rng(k + 'q'); const quiz = $('[data-quiz]');
    const RIGHT = [1, 2];
    quiz.innerHTML = [0, 1].map((qi) => `<fieldset class="m-q" data-q="${qi}">
      <legend><span class="meta">Pergunta ${qi + 1} de 2</span><span class="sk" data-w="${70 + r() * 25}" data-tall></span><span class="sk" data-w="${30 + r() * 30}" data-tall></span></legend>
      <div class="m-opts">${['A', 'B', 'C', 'D'].map((L, oi) => `<label class="m-opt"><input type="radio" name="q${qi}" value="${oi}"><span class="letter" aria-hidden="true">${L}</span><span class="sk" data-w="${45 + r() * 45}"></span><span class="visually-hidden">Alternativa ${L}</span></label>`).join('')}</div>
      <div class="m-q-actions"><button class="btn btn-line" type="button" data-answer>Responder</button></div>
      <p class="m-feedback" aria-live="polite"></p></fieldset>`).join('');
    const answered = new Set();
    const finishBtn = $('[data-finish]');
    const refreshFinish = () => { finishBtn.disabled = answered.size < 2 && !state.done[k]; };
    $$('.m-q', quiz).forEach((fs) => {
      const qi = Number(fs.dataset.q); const fb = $('.m-feedback', fs);
      $('[data-answer]', fs).addEventListener('click', () => {
        const pick = $('input:checked', fs);
        $$('.m-opt', fs).forEach((o) => o.classList.remove('is-right', 'is-wrong'));
        if (!pick) { fb.className = 'm-feedback no'; fb.textContent = 'Escolha uma alternativa.'; return; }
        const opt = pick.closest('.m-opt');
        if (Number(pick.value) === RIGHT[qi]) {
          opt.classList.add('is-right'); fb.className = 'm-feedback ok'; fb.textContent = 'Resposta certa.'; answered.add(qi);
        } else {
          opt.classList.add('is-wrong'); fb.className = 'm-feedback no'; fb.textContent = 'Ainda não. Leia de novo e tente outra alternativa.';
        }
        refreshFinish();
      });
    });
    const doneBox = $('[data-done-box]');
    const showDone = () => { doneBox.hidden = false; finishBtn.hidden = true; $('[data-finish-hint]').hidden = true; };
    if (state.done[k]) showDone();
    refreshFinish();
    finishBtn.addEventListener('click', () => {
      state.done[k] = 1; delete state.started[k]; save(); showDone();
      if (pill) pill.textContent = `${doneCount()} de ${TOTAL} aulas`;
      doneBox.classList.add('m-page-enter');
    });

    const flat = PACKS.flatMap((x) => x.aulas.map((t, i) => ({ p: x, n: i + 1, t })));
    const idx = flat.findIndex((x) => x.p.id === p.id && x.n === n);
    const prev = flat.at(idx - 1); const next = flat.at(idx + 1);
    $('[data-pager]').innerHTML = (idx > 0 ? `<a href="${lessonUrl(prev.p.id, prev.n)}"><span class="meta">Anterior</span><span class="t">${esc(prev.t)}</span></a>` : '<span></span>') +
      (idx < flat.length - 1 ? `<a class="next" href="${lessonUrl(next.p.id, next.n)}"><span class="meta">Próxima</span><span class="t">${esc(next.t)}</span></a>` : '');
    $$('[data-ask-lesson]').forEach((el) => { el.textContent = `${p.name} · ${title}`; });
  }

  // Perguntar ao professor
  const sheet = $('#ask-panel'); const backdrop = $('.m-sheet-backdrop');
  let lastFocus = null;
  const openAsk = () => {
    lastFocus = document.activeElement;
    sheet.hidden = false; backdrop.hidden = false; document.body.style.overflow = 'hidden';
    $('[data-ask-form]').hidden = false; $('[data-ask-done]').hidden = true;
    setTimeout(() => $('textarea', sheet)?.focus(), 60);
  };
  const closeAsk = () => { sheet.hidden = true; backdrop.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); };
  $$('[data-ask-open]').forEach((b) => b.addEventListener('click', openAsk));
  $$('[data-ask-close]').forEach((b) => b.addEventListener('click', closeAsk));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet && !sheet.hidden) closeAsk(); });
  $('[data-ask-form]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset(); e.target.hidden = true; $('[data-ask-done]').hidden = false;
    $('[data-ask-done] button')?.focus();
  });

  // Biblioteca e leitor
  if (page === 'biblioteca') {
    const q = new URLSearchParams(location.search);
    const book = BOOKS.find((b) => b.id === q.get('livro'));
    const list = $('[data-books]'); const reader = $('[data-book-reader]');
    if (!book) {
      list.innerHTML = BOOKS.map((b) => { const at = state.reading[b.id] || 0; return `<a class="m-book" href="${url('/membros/biblioteca?livro=' + b.id)}"><div class="cover">${b.img ? `<img src="${url(b.img)}" alt="" width="840" height="1050">` : `<div class="cover-plain"><b>${esc(b.title)}</b><span>${esc(b.note)}</span></div>`}</div><div><strong>${esc(b.title)}</strong><p class="meta">${esc(b.note)}</p></div><div><div class="bar" aria-hidden="true"><i data-w="${(at / b.pages) * 100}"></i></div><p class="meta mt8">${at ? `${b.unit} ${at} de ${b.pages}` : 'Não começado'}</p></div></a>`; }).join('');
      stagger(list);
    } else {
      $('[data-library]').hidden = true; reader.hidden = false;
      document.title = `${book.title} | Biblioteca`;
      $('[data-book-title]').textContent = book.title;
      let at = state.reading[book.id] || 1;
      const pageEl = $('[data-book-page]'); const label = $('[data-book-pos]');
      const prevB = $('[data-book-prev]'); const nextB = $('[data-book-next]');
      const render = (dir) => {
        pageEl.innerHTML = `<span class="sk sk-h" data-w="45"></span>` + skeleton(book.id + at, 4);
        pageEl.style.setProperty('--from', dir < 0 ? '-24px' : '24px');
        pageEl.classList.remove('m-page-enter'); void pageEl.offsetWidth; pageEl.classList.add('m-page-enter');
        label.textContent = `${book.unit} ${at} de ${book.pages}`;
        prevB.disabled = at <= 1; nextB.disabled = at >= book.pages;
        $('[data-book-bar]').style.width = `${(at / book.pages) * 100}%`;
        state.reading[book.id] = at; save();
      };
      prevB.addEventListener('click', () => { if (at > 1) { at--; render(-1); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
      nextB.addEventListener('click', () => { if (at < book.pages) { at++; render(1); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
      render(1);
    }
  }
})();
