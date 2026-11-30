// Happy: match the energy. Warm colour, playful type, rewards and gifting.

export function render({ shop, pick, price, watch, icon, footer }) {
  const [hero] = pick('rosa');
  const favourites = pick('ranger', 'atlas', 'rosa', 'aurora');
  const tints = ['#ffe08a', '#ffc2b4', '#bfe8d6', '#c9d7ff'];

  return `
<div class="page page-happy">
  <div class="h-ribbon">${icon('gift', 16)} Good-mood bonus: 10% off anything today with code <strong>SMILE10</strong></div>

  <header class="h-nav">
    <a class="h-brand" href="#top">${shop.name}</a>
    <nav aria-label="Main"><a href="#h-favs">Favourites</a><a href="#h-gifts">Gifts</a><a href="#visit">Visit us</a></nav>
    <button class="h-bag" data-toast="Your bag is empty, for now 😉">${icon('bag', 18)} Bag</button>
  </header>

  <section class="h-hero" id="top">
    <div class="h-hero-copy">
      <p class="h-hello">Hey, great to see you smiling!</p>
      <h1>Let’s find a watch as bright as your day.</h1>
      <p class="h-lede">Fresh colours, fun straps and crowd favourites, plus a little something extra because you’re in a good mood.</p>
      <div class="h-actions">
        <a class="h-btn" href="#h-favs">Treat myself ${icon('arrow', 18)}</a>
        <a class="h-btn alt" href="#h-gifts">Find a gift</a>
      </div>
    </div>
    <div class="h-hero-art" aria-hidden="true">
      <span class="h-blob"></span>
      <span class="h-confetti c1"></span><span class="h-confetti c2"></span><span class="h-confetti c3"></span>
      <span class="h-confetti c4"></span><span class="h-confetti c5"></span><span class="h-confetti c6"></span>
      <div class="h-hero-watch">${watch(hero)}</div>
    </div>
  </section>

  <section class="h-favs" id="h-favs">
    <h2>Crowd favourites</h2>
    <div class="h-grid">
      ${favourites.map((p, i) => `
        <article class="h-card" style="--tint:${tints[i % tints.length]}">
          <button class="h-heart" aria-label="Save ${p.name}" data-toast="Saved ${p.name} to your favourites 💛">${icon('heart', 18)}</button>
          <div class="h-card-art">${watch(p)}</div>
          <h3>${p.name}</h3>
          <p>${p.line}</p>
          <div class="h-card-foot">
            <span class="h-price">${price(p.price)}</span>
            <button class="h-add" data-toast="${p.name} is in your bag! 🎉">Add</button>
          </div>
        </article>`).join('')}
    </div>
  </section>

  <section class="h-tiles" id="h-gifts">
    <article class="h-tile sun">
      ${icon('star', 28)}
      <h3>Treat yourself</h3>
      <p>Good days deserve a souvenir. Free strap swap with any watch this week.</p>
      <a href="#h-favs">Pick a watch</a>
    </article>
    <article class="h-tile coral">
      ${icon('gift', 28)}
      <h3>Make someone’s day</h3>
      <p>Free gift wrap and a handwritten card on every order.</p>
      <a href="#h-favs">Shop gifts</a>
    </article>
  </section>

  <section class="h-share">
    <div>
      <h2>Share the good vibes</h2>
      <p>Bring a friend in and you both get ${shop.currency} 2,000 off your next strap or service.</p>
    </div>
    <button class="h-btn" data-toast="Invite link copied! (demo)">${icon('share', 18)} Invite a friend</button>
  </section>

  ${footer(shop, 'h-footer')}
</div>`;
}
