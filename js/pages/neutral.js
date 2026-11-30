// Neutral: the default boutique. Balanced, classic, calm.

export function render({ shop, pick, price, watch, icon, footer }) {
  const [hero] = pick('heritage');
  const featured = pick('heritage', 'atlas', 'linea', 'celeste');
  const collections = [
    { title: 'Dress', text: 'Slim cases and quiet dials for shirt cuffs and big occasions.', p: pick('linea')[0] },
    { title: 'Sport', text: 'Divers, chronographs and field watches built for daily wear.', p: pick('atlas')[0] },
    { title: 'Vintage-inspired', text: 'Warm dials and old-school shapes with modern movements.', p: pick('cushion')[0] },
  ];

  return `
<div class="page page-neutral">
  <header class="n-nav">
    <a class="n-brand" href="#top">${shop.name}<small>${shop.sub}</small></a>
    <nav class="n-links" aria-label="Main">
      <a href="#n-collections">Collections</a><a href="#n-featured">Watches</a><a href="#n-services">Services</a><a href="#visit">Visit</a>
    </nav>
    <button class="n-cta" data-toast="Fitting request noted. We'll call to confirm a time (demo).">Book a fitting</button>
  </header>

  <section class="n-hero" id="top">
    <div class="n-hero-copy">
      <p class="n-eyebrow">Independent watch house · Since ${shop.since}</p>
      <h1>Time, well kept.</h1>
      <p class="n-lede">Hand-picked mechanical and quartz watches, sized and serviced in-house by people who love them.</p>
      <div class="n-actions">
        <a class="n-btn" href="#n-featured">Explore the collection</a>
        <a class="n-btn ghost" href="#visit">Visit the boutique</a>
      </div>
    </div>
    <figure class="n-hero-art">
      ${watch(hero)}
      <figcaption>${hero.name} · ${price(hero.price)}</figcaption>
    </figure>
  </section>

  <section class="n-collections" id="n-collections">
    <h2>Collections</h2>
    <div class="n-col-grid">
      ${collections.map((c) => `
        <article class="n-col">
          <div class="n-col-art">${watch(c.p)}</div>
          <h3>${c.title}</h3>
          <p>${c.text}</p>
          <a href="#n-featured">Browse ${c.title.toLowerCase()} ${icon('arrow', 16)}</a>
        </article>`).join('')}
    </div>
  </section>

  <section class="n-featured" id="n-featured">
    <h2>Selected pieces</h2>
    <div class="n-grid">
      ${featured.map((p) => `
        <article class="n-card">
          <div class="n-card-art">${watch(p)}</div>
          <h3>${p.name}</h3>
          <p class="n-spec">${p.line}</p>
          <p class="n-price">${price(p.price)}</p>
          <button class="n-btn small ghost" data-toast="${p.name} added to your bag (demo).">Add to bag</button>
        </article>`).join('')}
    </div>
  </section>

  <section class="n-services" id="n-services">
    ${[
      ['wrench', 'Servicing', 'Full movement service by our in-house watchmaker.'],
      ['sliders', 'Sizing & straps', 'Bracelets sized and straps fitted while you wait.'],
      ['pen', 'Engraving', 'Case-back engraving for gifts and milestones.'],
      ['award', 'Authentication', 'Every piece inspected and certified.'],
    ].map(([i, t, d]) => `<div class="n-service">${icon(i, 24)}<h3>${t}</h3><p>${d}</p></div>`).join('')}
  </section>

  ${footer(shop, 'n-footer')}
</div>`;
}
