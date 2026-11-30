// Angry / frustrated: get out of the way. Search and service first, no fluff.

export function render({ shop, products, price, watch, icon, footer }) {
  const tel = shop.phone.replace(/\s/g, '');
  return `
<div class="page page-angry">
  <header class="a-nav">
    <a class="a-brand" href="#top">${shop.name}</a>
    <a class="a-call" href="tel:${tel}">${icon('phone', 16)} ${shop.phone}</a>
  </header>

  <section class="a-hero" id="top">
    <h1>What do you need?</h1>
    <p>Search, sort, done. Or skip the queue and talk to a person.</p>
    <label class="a-search">
      ${icon('search', 20)}
      <span class="sr-only">Search watches</span>
      <input id="a-q" type="search" placeholder="Search by name, style or price (e.g. “sport”, “under 50000”)" autocomplete="off">
    </label>
  </section>

  <section class="a-actions" aria-label="Quick actions">
    <button data-toast="Enter your repair ticket number at the counter or call us (demo).">${icon('wrench', 22)}<span><strong>Track a repair</strong>Status in seconds</span></button>
    <button data-toast="Returns: bring the watch and receipt. Full refund within 30 days.">${icon('refresh', 22)}<span><strong>Return or exchange</strong>30 days, no questions</span></button>
    <a href="tel:${tel}">${icon('phone', 22)}<span><strong>Call a person now</strong>Average wait under 1 min</span></a>
    <button data-toast="Found it cheaper elsewhere? Show us and we'll match it.">${icon('card', 22)}<span><strong>Price match</strong>Seen it cheaper? We match</span></button>
  </section>

  <section class="a-list">
    <div class="a-list-head">
      <h2><span id="a-count">${products.length}</span> watches</h2>
      <label>Sort
        <select id="a-sort">
          <option value="asc">Price: low to high</option>
          <option value="desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
      </label>
    </div>
    <table class="a-table">
      <thead><tr><th scope="col"><span class="sr-only">Image</span></th><th scope="col">Watch</th><th scope="col">Style</th><th scope="col" class="num">Price</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead>
      <tbody id="a-rows">
        ${products.map((p) => `
          <tr data-id="${p.id}" data-price="${p.price}" data-name="${p.name}" data-text="${`${p.name} ${p.line} ${p.styles.join(' ')}`.toLowerCase()}">
            <td class="a-thumb">${watch(p)}</td>
            <td><strong>${p.name}</strong><br><span class="a-muted">${p.line}</span></td>
            <td>${p.styles.join(', ')}</td>
            <td class="num">${price(p.price)}</td>
            <td><button class="a-reserve" data-toast="${p.name} reserved for 48 hours. No payment needed.">Reserve</button></td>
          </tr>`).join('')}
      </tbody>
    </table>
    <p class="a-empty" id="a-empty" hidden>Nothing matches. Try a different word, or call us and we’ll find it.</p>
  </section>

  <section class="a-policy">
    <h2>The fine print, in plain words</h2>
    <ul>
      <li>${icon('check', 16)} Prices include tax. No hidden fees.</li>
      <li>${icon('check', 16)} 30-day returns on unworn watches. No questions.</li>
      <li>${icon('check', 16)} Repairs are quoted before any work starts.</li>
      <li>${icon('check', 16)} Reservations are free and expire after 48 hours.</li>
    </ul>
  </section>

  ${footer(shop, 'a-footer')}
</div>`;
}

export function mount(root) {
  const q = root.querySelector('#a-q');
  const sort = root.querySelector('#a-sort');
  const tbody = root.querySelector('#a-rows');
  const count = root.querySelector('#a-count');
  const empty = root.querySelector('#a-empty');
  const rows = [...tbody.rows];

  function update() {
    const text = q.value.trim().toLowerCase();
    // "under 50000" / "below 50k" / "< 50000"
    const cap = text.match(/(?:under|below|<)\s*([\d,]+)\s*(k)?/);
    const max = cap ? Number(cap[1].replace(/,/g, '')) * (cap[2] ? 1000 : 1) : Infinity;
    const words = text.replace(/(?:under|below|<)\s*[\d,]+\s*k?/, '').split(/\s+/).filter(Boolean);

    let shown = 0;
    for (const row of rows) {
      const ok = Number(row.dataset.price) <= max && words.every((w) => row.dataset.text.includes(w));
      row.hidden = !ok;
      if (ok) shown++;
    }
    count.textContent = shown;
    empty.hidden = shown > 0;

    const key = sort.value;
    rows
      .sort((a, b) =>
        key === 'name'
          ? a.dataset.name.localeCompare(b.dataset.name)
          : (Number(a.dataset.price) - Number(b.dataset.price)) * (key === 'desc' ? -1 : 1),
      )
      .forEach((r) => tbody.appendChild(r));
  }

  q.addEventListener('input', update);
  sort.addEventListener('change', update);
  update();
}
