// Disgusted / put off: clear the slate and hand over control.

const STYLES = [
  ['any', 'Anything'],
  ['minimal', 'Minimal'],
  ['sport', 'Sporty'],
  ['vintage', 'Vintage'],
  ['dress', 'Dressy'],
];
const BUDGETS = [
  ['any', 'Any budget', 0, Infinity],
  ['low', 'Under 50k', 0, 50000],
  ['mid', '50k – 100k', 50000, 100000],
  ['high', '100k +', 100000, Infinity],
];

export function render({ shop, icon, footer }) {
  const chips = (name, list) =>
    list
      .map(([v, label], i) => `<label class="d-chip"><input type="radio" name="${name}" value="${v}" ${i === 0 ? 'checked' : ''}><span>${label}</span></label>`)
      .join('');

  return `
<div class="page page-disgusted">
  <header class="d-nav">
    <a class="d-brand" href="#top">${shop.name}</a>
    <a class="d-link" href="#visit">Visit</a>
  </header>

  <section class="d-hero" id="top">
    <h1>Not feeling it?<br>Let’s start fresh.</h1>
    <p>Skip whatever didn’t work. Tell us what you’d rather see and we’ll clear everything else away.</p>
  </section>

  <section class="d-picker" aria-label="Filter the collection">
    <fieldset><legend>Style</legend><div class="d-chips">${chips('style', STYLES)}</div></fieldset>
    <fieldset><legend>Budget (${shop.currency})</legend><div class="d-chips">${chips('budget', BUDGETS)}</div></fieldset>
  </section>

  <section class="d-results">
    <p class="d-count" id="d-count" aria-live="polite"></p>
    <div class="d-grid" id="d-grid"></div>
    <div class="d-empty" id="d-empty" hidden>
      <p>Nothing fits that combination yet.</p>
      <button class="d-btn" id="d-reset">Show me everything</button>
    </div>
  </section>

  <section class="d-assure">
    ${[
      ['box', 'Brand new & sealed', 'Never worn, never displayed on someone else’s wrist.'],
      ['sparkle', 'Cleaned & inspected', 'Every piece checked and polished before it reaches you.'],
      ['card', 'Honest pricing', 'No mark-ups on straps, sizing or boxes.'],
    ].map(([i, t, d]) => `<div class="d-assure-item">${icon(i, 22)}<h3>${t}</h3><p>${d}</p></div>`).join('')}
  </section>

  ${footer(shop, 'd-footer')}
</div>`;
}

export function mount(root, { products, price, watch }) {
  const grid = root.querySelector('#d-grid');
  const count = root.querySelector('#d-count');
  const empty = root.querySelector('#d-empty');

  // Pre-render cards once; filtering only toggles visibility.
  grid.innerHTML = products
    .map((p) => `
      <article class="d-card" data-id="${p.id}">
        <div class="d-card-art">${watch(p)}</div>
        <h3>${p.name}</h3>
        <p>${p.line}</p>
        <div class="d-card-foot"><span>${price(p.price)}</span><button class="d-add" data-toast="${p.name} added to your bag (demo).">Add</button></div>
      </article>`)
    .join('');
  const cards = [...grid.children];

  function update() {
    const style = root.querySelector('input[name=style]:checked').value;
    const budget = BUDGETS.find(([v]) => v === root.querySelector('input[name=budget]:checked').value);
    let shown = 0;
    cards.forEach((card, i) => {
      const p = products[i];
      const ok = (style === 'any' || p.styles.includes(style)) && p.price >= budget[2] && p.price < budget[3];
      card.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = `${shown} ${shown === 1 ? 'watch' : 'watches'} match`;
    empty.hidden = shown > 0;
  }

  root.querySelector('.d-picker').addEventListener('change', update);
  root.querySelector('#d-reset').addEventListener('click', () => {
    root.querySelectorAll('.d-picker input[value=any]').forEach((i) => (i.checked = true));
    update();
  });
  update();
}
