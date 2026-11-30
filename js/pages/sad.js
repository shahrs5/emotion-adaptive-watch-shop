// Sad: slow down. Soft colours, few choices, no pressure. Never names the mood.

export function render({ shop, pick, price, watch, icon, footer }) {
  const curated = pick('heritage', 'cushion', 'rosa');

  return `
<div class="page page-sad">
  <header class="sd-nav">
    <a class="sd-brand" href="#top">${shop.name}</a>
    <nav aria-label="Main"><a href="#sd-curated">A few favourites</a><a href="#visit">Visit</a></nav>
  </header>

  <section class="sd-hero" id="top">
    <h1>Take your time.</h1>
    <p>There’s no rush here. Look around quietly, or come and sit with us for a while. The tea is on the house.</p>
    <div class="sd-actions">
      <a class="sd-btn" href="#sd-curated">Browse gently</a>
      <button class="sd-btn ghost" data-toast="Thank you. Someone will reach out whenever suits you (demo).">Talk to someone</button>
    </div>
  </section>

  <blockquote class="sd-quote">
    <p>“Some moments are worth keeping close.”</p>
  </blockquote>

  <section class="sd-curated" id="sd-curated">
    <h2>Three pieces we keep coming back to</h2>
    <div class="sd-grid">
      ${curated.map((p) => `
        <article class="sd-card">
          <div class="sd-card-art">${watch(p)}</div>
          <h3>${p.name}</h3>
          <p>${p.line}</p>
          <p class="sd-price">${price(p.price)}</p>
          <p class="sd-note">${icon('pen', 14)} Free personal engraving</p>
        </article>`).join('')}
    </div>
  </section>

  <section class="sd-comforts">
    ${[
      ['pen', 'Engraving, on us', 'A date, a name, a few words. Make it yours.'],
      ['gift', 'Wrapped with care', 'Gift wrapping and a card, at no cost.'],
      ['coffee', 'Visit without pressure', 'Come in, sit down, try things on. No sales pitch.'],
    ].map(([i, t, d]) => `<div class="sd-comfort">${icon(i, 22)}<h3>${t}</h3><p>${d}</p></div>`).join('')}
  </section>

  ${footer(shop, 'sd-footer')}
</div>`;
}
