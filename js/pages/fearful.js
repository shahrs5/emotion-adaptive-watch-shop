// Fearful / anxious: reassure. Trust signals, clear process, answers to worries.

const FAQ = [
  ['Is every watch genuine?', 'Yes. Each piece is inspected by a certified watchmaker and comes with a signed certificate of authenticity and its original papers.'],
  ['What if something goes wrong after I buy it?', 'You’re covered by our 2-year warranty, and servicing is done in-house, so it never leaves our hands.'],
  ['Can I change my mind?', 'Yes. Return or exchange any unworn watch within 30 days for a full refund. No questions asked.'],
  ['Is paying safe?', 'Card payments are processed through an encrypted, PCI-compliant terminal. We never store your card details.'],
  ['Can I just ask someone?', `Of course. Call us, message us or drop by. A real person answers, usually within a minute.`],
];

export function render({ shop, pick, price, watch, icon, footer }) {
  const [cert] = pick('heritage');
  const featured = pick('heritage', 'linea', 'atlas');

  return `
<div class="page page-fearful">
  <div class="f-topbar">
    <span>${icon('check', 14)} 100% authentic</span>
    <span>${icon('check', 14)} 2-year warranty</span>
    <span>${icon('check', 14)} 30-day returns</span>
  </div>

  <header class="f-nav">
    <a class="f-brand" href="#top">${shop.name} <small>${shop.sub}</small></a>
    <a class="f-call" href="tel:${shop.phone.replace(/\s/g, '')}">${icon('phone', 16)} <span class="f-call-lead">Questions?</span> ${shop.phone}</a>
  </header>

  <section class="f-hero" id="top">
    <div class="f-hero-copy">
      <h1>You’re in safe hands.</h1>
      <p>Every watch we sell is genuine, inspected by a certified watchmaker and backed by a 2-year warranty. If it isn’t right, you can return it within 30 days.</p>
      <div class="f-actions">
        <a class="f-btn" href="#f-steps">See how buying works</a>
        <button class="f-btn ghost" data-toast="A watchmaker will call you back shortly (demo).">${icon('chat', 18)} Talk to a watchmaker</button>
      </div>
    </div>
    <div class="f-cert" aria-label="Example certificate of authenticity">
      <div class="f-cert-head">${icon('shield', 20)} Certificate of authenticity</div>
      <div class="f-cert-body">
        <div class="f-cert-art">${watch(cert)}</div>
        <ul>
          <li>${icon('check', 14)} Movement inspected</li>
          <li>${icon('check', 14)} Serial number verified</li>
          <li>${icon('check', 14)} Water-resistance tested</li>
          <li>${icon('check', 14)} Original papers included</li>
        </ul>
      </div>
      <p class="f-cert-foot">Ref. ${cert.name} · Signed by our head watchmaker</p>
    </div>
  </section>

  <section class="f-trust">
    ${[
      ['award', 'Certified authentic', 'Inspected and signed off by a watchmaker.'],
      ['shield', '2-year warranty', 'Repairs covered, done in-house.'],
      ['refresh', '30-day returns', 'Full refund on unworn pieces.'],
      ['lock', 'Secure payment', 'Encrypted, card details never stored.'],
      ['wrench', 'Lifetime servicing', 'We look after it for as long as you own it.'],
    ].map(([i, t, d]) => `<div class="f-trust-item">${icon(i, 24)}<h3>${t}</h3><p>${d}</p></div>`).join('')}
  </section>

  <section class="f-steps" id="f-steps">
    <h2>How buying works</h2>
    <ol>
      <li><span>1</span><div><h3>Choose, at your pace</h3><p>Try on as many as you like. Nothing is reserved or charged until you decide.</p></div></li>
      <li><span>2</span><div><h3>We check it in front of you</h3><p>A watchmaker opens the papers, verifies the serial and sets the time and date with you.</p></div></li>
      <li><span>3</span><div><h3>Take it home, covered</h3><p>You leave with the certificate, the warranty card and our direct number.</p></div></li>
    </ol>
  </section>

  <section class="f-featured">
    <h2>Popular, well-reviewed pieces</h2>
    <div class="f-grid">
      ${featured.map((p) => `
        <article class="f-card">
          <div class="f-card-art">${watch(p)}</div>
          <h3>${p.name}</h3>
          <p>${p.line}</p>
          <p class="f-price">${price(p.price)}</p>
          <p class="f-included">${icon('shield', 14)} Certificate & warranty included</p>
        </article>`).join('')}
    </div>
  </section>

  <section class="f-faq">
    <h2>Common questions</h2>
    ${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
  </section>

  <section class="f-contact">
    <h2>Still unsure? Talk to a real person.</h2>
    <div class="f-contact-row">
      <a href="tel:${shop.phone.replace(/\s/g, '')}">${icon('phone', 18)} ${shop.phone}</a>
      <a href="mailto:${shop.email}">${icon('chat', 18)} ${shop.email}</a>
      <a href="#visit">${icon('pin', 18)} Visit us · ${shop.hours}</a>
    </div>
  </section>

  ${footer(shop, 'f-footer')}
</div>`;
}
