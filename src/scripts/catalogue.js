// Filtres du catalogue : matériau, famille et recherche (sans dépendance).
export function initCatalogue(scope = document) {
  const root = scope.querySelector('[data-catalogue]');
  if (!root) return;
  const cards = [...root.querySelectorAll('[data-card]')];
  const st = { mat: 'tous', fam: 'tous', q: '' };
  const empty = root.querySelector('[data-empty]');
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const apply = () => {
    let n = 0;
    cards.forEach((c) => {
      const ok = (st.mat === 'tous' || c.dataset.material === st.mat || c.dataset.material === 'mixte') && (st.fam === 'tous' || c.dataset.family === st.fam) && norm(c.textContent).includes(norm(st.q));
      c.hidden = !ok; if (ok) n++;
    });
    empty.hidden = n > 0;
    root.querySelector('[data-count]').textContent = `${n} solution${n > 1 ? 's' : ''}`;
  };
  root.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.filter, v = b.dataset.value; st[k] = v;
    root.querySelectorAll(`[data-filter="${k}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
  root.querySelector('input[type=search]').addEventListener('input', (e) => { st.q = e.target.value; apply(); });
  apply();
}
initCatalogue();
