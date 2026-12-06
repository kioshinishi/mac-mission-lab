// MAC Mission Lab — comportamento do site (sem bibliotecas)
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Cascata: cada filho direto de .cascade entra com um pequeno atraso
  $$('.cascade').forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
  });
  $$('.mobile-menu nav a, .mobile-langs, .mobile-menu > .btn').forEach((el, i) => el.style.setProperty('--i', i));

  // Cascata ao rolar: só blocos que ainda estão abaixo da tela esperam
  const staggers = $$('[data-stagger]');
  if (staggers.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        e.target.classList.remove('is-waiting');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    staggers.forEach((el) => {
      [...el.children].forEach((child, i) => child.style.setProperty('--i', i));
      if (el.getBoundingClientRect().top > innerHeight * 0.88) {
        el.classList.add('is-waiting');
        io.observe(el);
      }
    });
  }

  // Aviso curto (idiomas ainda indisponíveis, formulário de exemplo)
  const toast = $('.toast');
  let toastTimer;
  function notify(message) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.classList.remove('is-leaving');
    toast.hidden = true;
    toast.textContent = message;
    requestAnimationFrame(() => { toast.hidden = false; });
    toastTimer = setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => { toast.hidden = true; toast.classList.remove('is-leaving'); }, 300);
    }, 4200);
  }
  $$('[data-unavailable]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeLang();
      notify('Este idioma ainda não está disponível neste exemplo.');
    });
  });

  // Cabeçalho: linha de borda ao rolar
  const header = $('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Seletor de idioma
  const langBtn = $('.lang-button');
  const langMenu = $('#lang-menu');
  function closeLang() {
    if (!langBtn || langMenu.hidden) return;
    langMenu.hidden = true;
    langBtn.setAttribute('aria-expanded', 'false');
  }
  if (langBtn && langMenu) {
    langBtn.addEventListener('click', () => {
      const open = langMenu.hidden;
      langMenu.hidden = !open;
      langBtn.setAttribute('aria-expanded', String(open));
      if (open) $('a, button', langMenu)?.focus();
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.lang')) closeLang(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !langMenu.hidden) { closeLang(); langBtn.focus(); } });
  }

  // Menu do celular
  const menuBtn = $('.menu-button');
  const menu = $('#mobile-menu');
  if (menuBtn && menu) {
    const setMenu = (open) => {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', () => setMenu(menu.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  // Gavetas: abrir uma fecha as outras do mesmo grupo
  $$('details[name]').forEach((d) => {
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      $$(`details[name="${d.getAttribute('name')}"]`).forEach((other) => { if (other !== d && other.open) other.open = false; });
    });
  });

  // Abas dos Packs (Formação)
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    const fromHash = tabs.find((t) => '#' + t.getAttribute('aria-controls') === location.hash);
    if (fromHash) select(fromHash);
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });
  $$('.lessons').forEach((ol) => [...ol.children].forEach((li, i) => li.style.setProperty('--i', i)));

  // Formulário de exemplo (Cadastro)
  const form = $('#registration-form');
  if (form) {
    const other = $('input[name="factor"][value="other"]', form);
    const otherField = $('#other-field');
    const emailField = $('#email-field');
    const firstFormat = form.elements.format[0];
    const update = () => {
      const notify = form.elements.notify.value === 'yes';
      emailField.hidden = !notify;
      form.elements.email.disabled = !notify;
      form.elements.email.required = notify;
      otherField.hidden = !other.checked;
      form.elements.other.disabled = !other.checked;
      const hasFormat = [...form.elements.format].some((i) => i.checked);
      firstFormat.setCustomValidity(hasFormat ? '' : form.dataset.invalid);
    };
    form.addEventListener('change', update);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = $('#registration-status');
      status.textContent = 'Este é um exemplo: o cadastro não é enviado.';
      status.focus();
    });
    update();
  }
})();
