// Surprised: feed the curiosity. Novelty, reveals, bold contrast and motion.

const FACTS = [
  ['zap', '28,800', 'beats an hour: the heartbeat of a typical modern automatic movement.'],
  ['moon', '29.5 days', 'is the lunar cycle a moonphase complication tracks on your wrist.'],
  ['clock', '32,768', 'times a second: how fast the crystal in a quartz watch vibrates.'],
];

export function render({ shop, pick, price, watch, icon, footer }) {
  const [hero] = pick('celeste');
  const arrivals = pick('celeste', 'aurora', 'cushion', 'nord');

  return `
<div class="page page-surprised">
  <header class="s-nav">
    <a class="s-brand" href="#top">${shop.name}<span>/new</span></a>
    <nav aria-label="Main"><a href="#s-new">New in</a><a href="#s-facts">Did you know?</a><a href="#visit">Visit</a></nav>
  </header>

  <section class="s-hero" id="top">
    <div class="s-hero-copy">
      <p class="s-tag">${icon('sparkle', 16)} Just landed</p>
      <h1>Didn’t see that coming? <em>Neither will they.</em></h1>
      <p class="s-lede">Meet ${hero.name}: the night sky, tracked on your wrist. Plus three more arrivals that just came in.</p>
      <div class="s-actions">
        <button class="s-btn" data-surprise>${icon('sparkle', 18)} Surprise me</button>
        <a class="s-btn ghost" href="#s-new">See what’s new</a>
      </div>
    </div>
    <div class="s-hero-art" aria-hidden="true">
      <span class="s-orbit o1"></span><span class="s-orbit o2"></span><span class="s-orbit o3"></span>
      <div class="s-hero-watch">${watch(hero)}</div>
    </div>
  </section>

  <section class="s-reveal-wrap">
    <div class="s-reveal" id="s-reveal" aria-live="polite">
      <p class="s-reveal-hint">Press <strong>Surprise me</strong> to reveal a random piece from the vault.</p>
    </div>
  </section>

  <section class="s-new" id="s-new">
    <h2>New arrivals</h2>
    <div class="s-grid">
      ${arrivals.map((p) => `
        <article class="s-card">
          <span class="s-badge">NEW</span>
          <div class="s-card-art">${watch(p)}</div>
          <h3>${p.name}</h3>
          <p>${p.line}</p>
          <p class="s-price">${price(p.price)}</p>
        </article>`).join('')}
    </div>
  </section>

  <section class="s-facts" id="s-facts">
    <h2>Did you know?</h2>
    <div class="s-fact-grid">
      ${FACTS.map(([i, big, text]) => `<div class="s-fact">${icon(i, 22)}<strong>${big}</strong><p>${text}</p></div>`).join('')}
    </div>
  </section>

  ${footer(shop, 's-footer')}
</div>`;
}

export function mount(root, { products, price, watch }) {
  const slot = root.querySelector('#s-reveal');
  let last = null;
  root.querySelectorAll('[data-surprise]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const pool = products.filter((p) => p.id !== last);
      const p = pool[Math.floor(Math.random() * pool.length)];
      last = p.id;
      slot.innerHTML = `
        <article class="s-revealed">
          <div class="s-revealed-art">${watch(p)}</div>
          <div>
            <p class="s-tag">From the vault</p>
            <h3>${p.name}</h3>
            <p>${p.line}</p>
            <p class="s-price">${price(p.price)}</p>
            <button class="s-btn small" data-surprise-again>Another one!</button>
          </div>
        </article>`;
      slot.querySelector('[data-surprise-again]').addEventListener('click', () => btn.click());
      slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }),
  );
}
