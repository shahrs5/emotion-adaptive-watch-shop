// Draws a watch as an inline SVG from a product's `look` description.
// Hands are tagged with data-hand so tickHands() can keep them on real time.

const CX = 100;
const CY = 140;
let uid = 0;

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const mix = (c) => (amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  const r = clamp(mix((n >> 16) & 255));
  const g = clamp(mix((n >> 8) & 255));
  const b = clamp(mix(n & 255));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function polar(r, deg) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
}

function isDark(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum < 120;
}

function strap(look, id) {
  const c = look.strap;
  const dark = shade(c, -0.25);
  const top = 'M72 0 H128 V86 H72 Z';
  const bottom = 'M72 194 H128 V280 H72 Z';
  let detail = '';

  if (look.strapType === 'bracelet') {
    for (let y = 6; y < 280; y += 16) {
      if (y > 76 && y < 196) continue;
      detail += `<rect x="72" y="${y}" width="17" height="13" rx="2" fill="${shade(c, -0.08)}"/>`;
      detail += `<rect x="91" y="${y}" width="18" height="13" rx="2" fill="${shade(c, 0.18)}"/>`;
      detail += `<rect x="111" y="${y}" width="17" height="13" rx="2" fill="${shade(c, -0.08)}"/>`;
    }
  } else if (look.strapType === 'mesh') {
    detail = `<path d="${top} ${bottom}" fill="url(#${id}-mesh)"/>`;
  } else if (look.strapType === 'nato') {
    detail = `<path d="M96 0 H104 V280 H96 Z" fill="${shade(c, 0.22)}" opacity=".7"/>`;
  } else {
    // leather: stitching
    detail = `<path d="M76 0 V84 M124 0 V84 M76 196 V280 M124 196 V280" stroke="${shade(c, 0.35)}" stroke-width="1" stroke-dasharray="3 3" fill="none"/>`;
  }

  return `<path d="${top} ${bottom}" fill="${c}"/>
    <path d="${top} ${bottom}" fill="url(#${id}-strapshade)"/>
    ${detail}
    <path d="M72 0 V86 M128 0 V86 M72 194 V280 M128 194 V280" stroke="${dark}" stroke-width="1"/>`;
}

function caseShape(look, id) {
  const stroke = shade(look.metal, -0.35);
  const crown = `<rect x="160" y="131" width="11" height="18" rx="3" fill="url(#${id}-metal)" stroke="${stroke}" stroke-width=".8"/>`;
  const lugs = `<rect x="64" y="72" width="72" height="136" rx="10" fill="url(#${id}-metal)" stroke="${stroke}" stroke-width=".8"/>`;
  if (look.shape === 'square' || look.shape === 'cushion') {
    const rx = look.shape === 'square' ? 14 : 34;
    return `${crown}${lugs}<rect x="40" y="80" width="120" height="120" rx="${rx}" fill="url(#${id}-metal)" stroke="${stroke}" stroke-width="1"/>`;
  }
  return `${crown}${lugs}<circle cx="${CX}" cy="${CY}" r="62" fill="url(#${id}-metal)" stroke="${stroke}" stroke-width="1"/>`;
}

function dialShape(look, id, r) {
  if (look.shape === 'square' || look.shape === 'cushion') {
    const rx = look.shape === 'square' ? 8 : 28;
    return `<rect x="${CX - r}" y="${CY - r}" width="${r * 2}" height="${r * 2}" rx="${rx}" fill="url(#${id}-dial)"/>`;
  }
  return `<circle cx="${CX}" cy="${CY}" r="${r}" fill="url(#${id}-dial)"/>`;
}

function bezel(look) {
  if (!look.bezel) return '';
  let ticks = '';
  for (let i = 0; i < 60; i += 5) {
    const [x1, y1] = polar(60, i * 6);
    const [x2, y2] = polar(i === 0 ? 50 : 54, i * 6);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e8e8e8" stroke-width="${i === 0 ? 3 : 1.6}"/>`;
  }
  return `<circle cx="${CX}" cy="${CY}" r="60" fill="${look.bezel}"/>${ticks}`;
}

function markers(look, r) {
  const color = look.markerColor || (isDark(look.dial) ? '#f1ede4' : '#2b2b2b');
  const font = `font-family="Georgia, serif" fill="${color}" text-anchor="middle" dominant-baseline="central"`;
  let out = '';
  for (let i = 0; i < 12; i++) {
    const deg = i * 30;
    const major = i % 3 === 0;
    if (look.markers === 'none') {
      if (i === 0) {
        const [x1, y1] = polar(r - 4, 0);
        const [x2, y2] = polar(r - 12, 0);
        out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2"/>`;
      }
    } else if (look.markers === 'dots') {
      const [x, y] = polar(r - 8, deg);
      out += `<circle cx="${x}" cy="${y}" r="${major ? 3.6 : 2.4}" fill="${color}"/>`;
    } else if ((look.markers === 'numerals' || look.markers === 'roman') && major) {
      const labels = look.markers === 'roman' ? ['XII', 'III', 'VI', 'IX'] : ['12', '3', '6', '9'];
      const [x, y] = polar(r - 12, deg);
      out += `<text x="${x}" y="${y}" font-size="${look.markers === 'roman' ? 9 : 11}" ${font}>${labels[i / 3]}</text>`;
    } else {
      const [x1, y1] = polar(r - 4, deg);
      const [x2, y2] = polar(r - (major ? 14 : 9), deg);
      out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${major ? 3 : 1.6}" stroke-linecap="round"/>`;
    }
  }
  return out;
}

function complications(look, r) {
  let out = '';
  if (look.subdials) {
    for (const dx of [-r * 0.42, r * 0.42]) {
      out += `<circle cx="${CX + dx}" cy="${CY + 4}" r="${r * 0.22}" fill="${look.subdials}"/>`;
      out += `<line x1="${CX + dx}" y1="${CY + 4}" x2="${CX + dx}" y2="${CY + 4 - r * 0.17}" stroke="#f2f2f2" stroke-width="1.2"/>`;
    }
  }
  if (look.moon) {
    const y = CY + r * 0.42;
    out += `<path d="M${CX - 16} ${y} A16 16 0 0 1 ${CX + 16} ${y} Z" fill="#071027" stroke="${look.markerColor || '#e9c39f'}" stroke-width=".8"/>`;
    out += `<circle cx="${CX + 4}" cy="${y - 7}" r="6" fill="#f4e6c3"/>`;
    out += `<circle cx="${CX - 9}" cy="${y - 5}" r=".9" fill="#f4e6c3"/><circle cx="${CX + 12}" cy="${y - 3}" r=".7" fill="#f4e6c3"/>`;
  }
  return out;
}

function hands(look, r) {
  const h = look.hands;
  return `
    <g data-hand="h"><path d="M${CX - 3} ${CY + 6} L${CX} ${CY - r * 0.52} L${CX + 3} ${CY + 6} Z" fill="${h}"/></g>
    <g data-hand="m"><path d="M${CX - 2.2} ${CY + 8} L${CX} ${CY - r * 0.82} L${CX + 2.2} ${CY + 8} Z" fill="${h}"/></g>
    <g data-hand="s"><line x1="${CX}" y1="${CY + 14}" x2="${CX}" y2="${CY - r * 0.88}" stroke="${look.seconds || h}" stroke-width="1"/></g>
    <circle cx="${CX}" cy="${CY}" r="3.6" fill="${look.seconds || h}"/>`;
}

/**
 * @param {object} product item from PRODUCTS
 * @param {object} [opts]
 * @param {string} [opts.brand] text printed on the dial
 */
export function watchSVG(product, { brand = 'MERIDIAN' } = {}) {
  const look = product.look;
  const id = `w${++uid}`;
  const r = look.bezel ? 47 : look.shape === 'round' ? 54 : 52;
  const brandColor = look.markerColor || (isDark(look.dial) ? '#f1ede4' : '#2b2b2b');

  const svg = `<svg class="watch" viewBox="0 0 200 280" role="img" aria-label="${product.name}">
    <defs>
      <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${shade(look.metal, 0.45)}"/>
        <stop offset=".45" stop-color="${look.metal}"/>
        <stop offset="1" stop-color="${shade(look.metal, -0.3)}"/>
      </linearGradient>
      <radialGradient id="${id}-dial" cx=".4" cy=".35" r=".8">
        <stop offset="0" stop-color="${shade(look.dial, 0.12)}"/>
        <stop offset="1" stop-color="${shade(look.dial, -0.12)}"/>
      </radialGradient>
      <linearGradient id="${id}-strapshade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity=".25"/>
        <stop offset=".5" stop-color="#fff" stop-opacity=".06"/>
        <stop offset="1" stop-color="#000" stop-opacity=".25"/>
      </linearGradient>
      <pattern id="${id}-mesh" width="3" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 0 L3 3 M3 0 L0 3" stroke="${shade(look.strap, 0.3)}" stroke-width=".5"/>
      </pattern>
    </defs>
    ${strap(look, id)}
    ${caseShape(look, id)}
    ${bezel(look)}
    ${dialShape(look, id, r)}
    <text x="${CX}" y="${CY - r * 0.42}" font-size="5.5" letter-spacing="1.6" font-family="Georgia, serif" fill="${brandColor}" text-anchor="middle">${brand}</text>
    ${markers(look, r)}
    ${complications(look, r)}
    ${hands(look, r)}
    <ellipse cx="${CX - 18}" cy="${CY - 24}" rx="34" ry="20" fill="#fff" opacity=".07" transform="rotate(-30 ${CX - 18} ${CY - 24})"/>
  </svg>`;
  return svg;
}

/** Point every watch's hands at the current time. */
export function tickHands(root = document) {
  const d = new Date();
  const s = d.getSeconds();
  const m = d.getMinutes() + s / 60;
  const h = (d.getHours() % 12) + m / 60;
  const angle = { h: h * 30, m: m * 6, s: s * 6 };
  root.querySelectorAll('[data-hand]').forEach((el) => {
    el.setAttribute('transform', `rotate(${angle[el.dataset.hand]} ${CX} ${CY})`);
  });
}
