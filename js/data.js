// Shop details and catalogue. Edit these to match the real shop.

export const SHOP = {
  name: 'Meridian',
  sub: 'Watch House',
  since: 2009,
  currency: 'Rs',
  phone: '+92 300 1234567',
  email: 'hello@meridian.example',
  address: 'Shop 12, Main Boulevard',
  hours: 'Mon–Sat · 11am–9pm',
};

// `styles` drives filtering on the "fresh start" page.
// `look` describes how the watch is drawn (see watch-svg.js).
export const PRODUCTS = [
  {
    id: 'heritage',
    name: 'Heritage 38',
    line: '38 mm · Automatic · Calf leather',
    price: 84500,
    styles: ['dress', 'vintage'],
    look: { shape: 'round', metal: '#c9a45c', dial: '#f4efe4', markers: 'index', hands: '#2a2a2a', seconds: '#9a7a3a', strap: '#6b3f22', strapType: 'leather' },
  },
  {
    id: 'atlas',
    name: 'Atlas Diver 42',
    line: '42 mm · Automatic · 200 m water resistant',
    price: 112000,
    styles: ['sport'],
    look: { shape: 'round', metal: '#c4c8cc', dial: '#13294b', bezel: '#0c1a30', markers: 'dots', hands: '#f2f2f2', seconds: '#ff7a45', strap: '#b9bec3', strapType: 'bracelet' },
  },
  {
    id: 'nord',
    name: 'Nord 36',
    line: '36 mm · Quartz · Milanese mesh',
    price: 38900,
    styles: ['minimal'],
    look: { shape: 'round', metal: '#3a3a3d', dial: '#1b1b1d', markers: 'none', hands: '#e8e8e8', seconds: '#e8e8e8', strap: '#3a3a3d', strapType: 'mesh' },
  },
  {
    id: 'aurora',
    name: 'Aurora Chrono 40',
    line: '40 mm · Chronograph · Steel bracelet',
    price: 129000,
    styles: ['sport'],
    look: { shape: 'round', metal: '#c4c8cc', dial: '#f2f2f0', subdials: '#1d1d1f', markers: 'index', hands: '#111111', seconds: '#c8372d', strap: '#b9bec3', strapType: 'bracelet' },
  },
  {
    id: 'cushion',
    name: 'Vintage Cushion 37',
    line: '37 mm · Hand-wound · Suede strap',
    price: 67500,
    styles: ['vintage'],
    look: { shape: 'cushion', metal: '#b9975b', dial: '#efe3c8', markers: 'numerals', hands: '#3b2a1a', seconds: '#3b2a1a', strap: '#3f5a3c', strapType: 'leather' },
  },
  {
    id: 'linea',
    name: 'Linea Rectangular',
    line: '26 × 34 mm · Quartz · Leather',
    price: 72000,
    styles: ['dress', 'minimal'],
    look: { shape: 'square', metal: '#d6d8db', dial: '#eceef1', markers: 'roman', hands: '#1d2a5a', seconds: '#1d2a5a', strap: '#161616', strapType: 'leather' },
  },
  {
    id: 'ranger',
    name: 'Ranger Field 39',
    line: '39 mm · Automatic · Canvas NATO',
    price: 29900,
    styles: ['sport', 'vintage'],
    look: { shape: 'round', metal: '#a9adb0', dial: '#3d4a32', markers: 'numerals', hands: '#f0ead6', seconds: '#e0a33a', strap: '#5c6b47', strapType: 'nato' },
  },
  {
    id: 'celeste',
    name: 'Celeste Moonphase 39',
    line: '39 mm · Automatic · Moonphase',
    price: 245000,
    styles: ['dress'],
    look: { shape: 'round', metal: '#d9a38a', dial: '#0f1d3d', moon: true, markers: 'index', markerColor: '#e9c39f', hands: '#f0c9a8', seconds: '#f0c9a8', strap: '#1a2238', strapType: 'leather' },
  },
  {
    id: 'rosa',
    name: 'Rosa 30',
    line: '30 mm · Quartz · Mother-of-pearl dial',
    price: 54000,
    styles: ['dress', 'minimal'],
    look: { shape: 'round', metal: '#e2b29c', dial: '#fbeef0', markers: 'dots', hands: '#8a5a4c', seconds: '#c9826b', strap: '#d9a894', strapType: 'mesh' },
  },
];

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const pick = (...ids) => ids.map(byId);
export const price = (n) => `${SHOP.currency} ${n.toLocaleString('en-US')}`;
