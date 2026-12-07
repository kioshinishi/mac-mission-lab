// Aplica o tamanho da letra e o tema antes de a página aparecer (evita piscar)
(() => {
  let p = {};
  try { p = JSON.parse(localStorage.getItem('mml-prefs') || '{}'); } catch (e) { p = {}; }
  const root = document.documentElement;
  root.dataset.font = ['s', 'm', 'l'].includes(p.font) ? p.font : 'm';
  root.dataset.theme = p.theme === 'dark' ? 'dark' : 'light';
})();
