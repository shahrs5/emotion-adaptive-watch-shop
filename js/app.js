import { SHOP, PRODUCTS, pick, byId, price } from './data.js';
import { MOODS, MOOD_ORDER, isMood } from './moods.js';
import { watchSVG, tickHands } from './watch-svg.js';
import { icon, footer } from './ui.js';
import * as detector from './detector.js';

import * as neutral from './pages/neutral.js';
import * as happy from './pages/happy.js';
import * as surprised from './pages/surprised.js';
import * as sad from './pages/sad.js';
import * as fearful from './pages/fearful.js';
import * as angry from './pages/angry.js';
import * as disgusted from './pages/disgusted.js';

const PAGES = { neutral, happy, surprised, sad, fearful, angry, disgusted };

// Kiosk timings
const KIOSK_READ_FRAMES = 12; // ~2 s of face frames before deciding
const KIOSK_LOST_MS = 1500; // face lost while reading → start over
const KIOSK_IDLE_MS = 8000; // visitor gone this long → back to attract screen

const $ = (sel, root = document) => root.querySelector(sel);
const gate = $('#gate');
const store = $('#store');
const dock = $('#dock');
const dockPanel = $('#dock-panel');
const dockToggle = $('#dock-toggle');
const cam = $('#cam');
const video = $('#cam-video');
const overlay = $('#cam-overlay');

const ctx = {
  shop: SHOP,
  products: PRODUCTS,
  pick,
  byId,
  price,
  icon,
  footer,
  watch: (p) => watchSVG(p, { brand: SHOP.name.toUpperCase() }),
};

const state = {
  mood: null,
  source: null,
  confidence: null,
  pending: null, // camera result awaiting confirmation
  run: 0, // bumping this cancels any running scan/kiosk loop
  kiosk: false,
  kioskRescan: false,
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (v) => `${Math.round(v * 100)}%`;

/* ---------------------------------------------------------------- gate -- */

function showGate(step) {
  gate.hidden = false;
  gate.dataset.step = step;
  document.body.classList.add('gate-open');
  gate.querySelectorAll('.gate-panel').forEach((p) => (p.hidden = p.dataset.panel !== step));
  closeDock();
  const heading = gate.querySelector(`[data-panel="${step}"] h1, [data-panel="${step}"] h2, [data-panel="${step}"] .scan-status`);
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function hideGate() {
  gate.hidden = true;
  document.body.classList.remove('gate-open');
}

/* -------------------------------------------------------------- camera -- */

function placeCam(slotName) {
  const slot = document.querySelector(`[data-cam-slot="${slotName}"]`);
  if (!slot) return;
  slot.appendChild(cam);
  cam.hidden = false;
  // Moving a <video> in the DOM pauses it.
  if (video.srcObject) video.play().catch(() => {});
}

function hideCam() {
  cam.hidden = true;
  document.body.appendChild(cam);
  overlay.getContext('2d').clearRect(0, 0, overlay.width, overlay.height);
}

function stopCapture() {
  state.run++;
  state.kiosk = false;
  detector.stopCamera(video);
  hideCam();
  dock.classList.remove('live');
}

function drawFace(result) {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w) return;
  if (overlay.width !== w || overlay.height !== h) {
    overlay.width = w;
    overlay.height = h;
  }
  const g = overlay.getContext('2d');
  g.clearRect(0, 0, w, h);
  if (!result) return;
  const { x, y, width, height } = result.box;
  const c = Math.min(width, height) * 0.22;
  g.strokeStyle = '#e7c98b';
  g.lineWidth = Math.max(3, w / 160);
  g.lineCap = 'round';
  g.beginPath();
  // corner brackets
  g.moveTo(x, y + c); g.lineTo(x, y); g.lineTo(x + c, y);
  g.moveTo(x + width - c, y); g.lineTo(x + width, y); g.lineTo(x + width, y + c);
  g.moveTo(x + width, y + height - c); g.lineTo(x + width, y + height); g.lineTo(x + width - c, y + height);
  g.moveTo(x + c, y + height); g.lineTo(x, y + height); g.lineTo(x, y + height - c);
  g.stroke();
}

/* ---------------------------------------------------------------- bars -- */

function buildBars(el) {
  el.innerHTML = MOOD_ORDER.map(
    (m) => `<li data-m="${m}"><span class="bar-label">${MOODS[m].emoji} ${MOODS[m].label}</span><span class="bar"><i></i></span><b>0%</b></li>`,
  ).join('');
}

function updateBars(el, expressions, highlight) {
  for (const li of el.children) {
    const v = expressions ? expressions[li.dataset.m] : 0;
    li.querySelector('i').style.width = pct(v);
    li.querySelector('b').textContent = pct(v);
    li.classList.toggle('top', li.dataset.m === highlight);
  }
}

/* ---------------------------------------------------------------- scan -- */

const ERRORS = {
  NotAllowedError: ['Camera access was blocked', 'Your browser didn’t allow the camera. You can allow it from the address bar and try again, or just pick your mood yourself.'],
  SecurityError: ['Camera access was blocked', 'This page isn’t allowed to use the camera. You can still pick your mood yourself.'],
  NotFoundError: ['No camera found', 'We couldn’t find a camera on this device. You can still pick your mood yourself.'],
  NotReadableError: ['The camera is busy', 'Another app seems to be using the camera. Close it and try again.'],
  InsecureContextError: ['The camera needs a secure page', 'Open this site over https or from localhost (see the README), or pick your mood yourself.'],
  NoFace: ['We couldn’t see a face', 'Try facing the camera in good, even light, or pick your mood yourself.'],
};

function showError(err) {
  console.warn('[emotion]', err);
  const [title, text] = ERRORS[err?.name] || ['Something went wrong', `The face models couldn’t load (${err?.message || 'unknown error'}). You can still pick your mood yourself.`];
  $('#error-title').textContent = title;
  $('#error-text').textContent = text;
  showGate('error');
}

async function runScan() {
  stopCapture();
  const run = state.run;
  const cancelled = () => run !== state.run;
  const status = $('#scan-status');
  const progress = $('#scan-progress');
  const bars = $('#scan-bars');

  showGate('scan');
  updateBars(bars, null);
  progress.style.width = '0%';
  status.textContent = 'Loading face models…';

  try {
    await detector.loadModels();
    if (cancelled()) return;
    status.textContent = 'Starting the camera… allow access if your browser asks.';
    await detector.startCamera(video);
    if (cancelled()) return detector.stopCamera(video);
    placeCam('scan');
  } catch (err) {
    if (!cancelled()) showError(err);
    return;
  }

  status.textContent = 'Look at the camera…';
  const res = await detector.sample(video, {
    cancelled,
    onFrame(r, p) {
      drawFace(r);
      updateBars(bars, r?.expressions);
      progress.style.width = pct(Math.min(p, 1));
      status.textContent = r ? 'Reading your expression… hold still' : 'Looking for your face… make sure it’s well lit';
    },
  });
  if (!res || cancelled()) return;

  stopCapture();
  if (res.samples.length < 5) return showError({ name: 'NoFace' });

  const d = detector.decide(res.averages);
  state.pending = { mood: d.mood, confidence: d.confidence, source: 'camera' };
  const m = MOODS[d.mood];
  $('#result-emoji').textContent = m.emoji;
  $('#result-title').textContent = `You look ${m.label.toLowerCase()} (${pct(d.confidence)})`;
  $('#result-text').textContent = `We’ll open our “${m.page}” store for you: ${m.blurb.toLowerCase()}. Not right? Pick another one.`;
  updateBars($('#result-bars'), res.averages, d.mood);
  showGate('result');
}

/* --------------------------------------------------------------- kiosk -- */

function attract(title, text, progress = 0) {
  $('#attract-title').textContent = title;
  $('#attract-text').textContent = text;
  $('#attract-progress').style.width = pct(progress);
}

function attractIdle() {
  attract('Step up to the screen', 'The store will adapt to you automatically. Processing happens on this device; nothing is recorded.');
}

function setParam(key, value) {
  const url = new URL(location.href);
  if (value == null) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  history.replaceState(null, '', url);
}

async function startKiosk() {
  stopCapture();
  state.kiosk = true;
  const run = state.run;
  const cancelled = () => run !== state.run;
  setParam('kiosk', '1');
  showGate('attract');
  attract('Getting ready…', 'Loading face models and starting the camera.');

  try {
    await detector.loadModels();
    if (cancelled()) return;
    await detector.startCamera(video);
    if (cancelled()) return detector.stopCamera(video);
    placeCam('attract');
  } catch (err) {
    state.kiosk = false;
    setParam('kiosk', null);
    if (!cancelled()) showError(err);
    return;
  }

  attractIdle();
  let phase = 'waiting';
  let samples = [];
  let lastFace = 0;

  const toAttract = () => {
    phase = 'waiting';
    samples = [];
    dock.hidden = true;
    dock.classList.remove('live');
    showGate('attract');
    placeCam('attract');
    attractIdle();
  };

  while (!cancelled()) {
    if (state.kioskRescan) {
      state.kioskRescan = false;
      toAttract();
    }
    const r = await detector.detectOnce(video);
    if (cancelled()) break;
    const now = performance.now();
    drawFace(r);

    if (r) {
      lastFace = now;
      if (phase === 'waiting') {
        phase = 'reading';
        samples = [];
        attract('Hi there! 👋', 'Reading your expression… one moment.');
      }
      if (phase === 'reading') {
        samples.push(r.expressions);
        $('#attract-progress').style.width = pct(samples.length / KIOSK_READ_FRAMES);
        if (samples.length >= KIOSK_READ_FRAMES) {
          const d = detector.decide(detector.average(samples));
          applyMood(d.mood, { source: 'kiosk', confidence: d.confidence });
          placeCam('dock');
          dock.classList.add('live');
          phase = 'showing';
        }
      }
    } else if (phase === 'reading' && now - lastFace > KIOSK_LOST_MS) {
      phase = 'waiting';
      attractIdle();
    } else if (phase === 'showing' && now - lastFace > KIOSK_IDLE_MS) {
      toAttract();
    }
    await sleep(phase === 'showing' ? 400 : 150);
  }
}

/* --------------------------------------------------------------- store -- */

function applyMood(mood, { source = 'manual', confidence = null } = {}) {
  if (!isMood(mood)) mood = 'neutral';
  const page = PAGES[mood];
  Object.assign(state, { mood, source, confidence });

  document.body.dataset.mood = mood;
  store.innerHTML = page.render(ctx);
  page.mount?.(store, ctx);
  tickHands(store);
  store.classList.remove('enter');
  void store.offsetWidth; // restart the entrance animation
  store.classList.add('enter');

  updateDock();
  hideGate();
  window.scrollTo(0, 0);
  store.focus({ preventScroll: true });
  document.title = `${SHOP.name} · ${MOODS[mood].page}`;
  setParam('mood', mood);
}

function updateDock() {
  const m = MOODS[state.mood];
  dock.hidden = false;
  $('#dock-emoji').textContent = m.emoji;
  $('#dock-label').textContent = m.label;
  $('#dock-rationale').textContent = m.rationale;
  const sources = {
    camera: `Detected by camera · ${pct(state.confidence ?? 0)} confidence`,
    kiosk: `Kiosk · detected ${pct(state.confidence ?? 0)} · camera on`,
    manual: 'Chosen by you',
    link: 'Set by link',
    default: 'Default store',
  };
  $('#dock-source').textContent = `${m.page} · ${sources[state.source] || ''}`;
  dock.querySelectorAll('.mood-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mood === state.mood)));
}

function openDock() {
  dockPanel.hidden = false;
  dockToggle.setAttribute('aria-expanded', 'true');
}

function closeDock() {
  dockPanel.hidden = true;
  dockToggle.setAttribute('aria-expanded', 'false');
}

function moodButtons(el, compact) {
  el.innerHTML = MOOD_ORDER.map((m) => {
    const d = MOODS[m];
    return `<button class="mood-btn" data-mood="${m}" aria-pressed="false">
      <span class="mood-emoji" aria-hidden="true">${d.emoji}</span>
      <span class="mood-text"><strong>${d.label}</strong>${compact ? '' : `<small>${d.blurb}</small>`}</span>
    </button>`;
  }).join('');
}

function goHome() {
  stopCapture();
  setParam('kiosk', null);
  setParam('mood', null);
  Object.assign(state, { mood: null, source: null, confidence: null, pending: null });
  dock.hidden = true;
  store.innerHTML = '';
  document.body.dataset.mood = 'none';
  document.title = `${SHOP.name} ${SHOP.sub}`;
  showGate('welcome');
}

/* -------------------------------------------------------------- toasts -- */

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* -------------------------------------------------------------- events -- */

const ACTIONS = {
  scan() {
    closeDock();
    if (state.kiosk) state.kioskRescan = true;
    else runScan();
  },
  pick() {
    stopCapture();
    showGate('pick');
  },
  skip() {
    stopCapture();
    applyMood('neutral', { source: 'default' });
  },
  back() {
    showGate('welcome');
  },
  cancel() {
    stopCapture();
    if (state.mood) hideGate();
    else showGate('welcome');
  },
  accept() {
    if (state.pending) applyMood(state.pending.mood, state.pending);
  },
  kiosk() {
    startKiosk();
  },
  'exit-kiosk'() {
    goHome();
  },
  home() {
    goHome();
  },
};

document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-action]');
  if (action) {
    ACTIONS[action.dataset.action]?.();
    return;
  }
  const moodBtn = e.target.closest('.mood-btn');
  if (moodBtn) {
    if (!state.kiosk) stopCapture();
    applyMood(moodBtn.dataset.mood, { source: 'manual' });
    closeDock();
    return;
  }
  const toastEl = e.target.closest('[data-toast]');
  if (toastEl) {
    toast(toastEl.dataset.toast);
    return;
  }
  if (e.target.closest('#dock-toggle')) {
    if (dockPanel.hidden) openDock();
    else closeDock();
    return;
  }
  if (!e.target.closest('#dock')) closeDock();
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!dockPanel.hidden) {
    closeDock();
    dockToggle.focus();
  } else if (!gate.hidden && state.mood && !state.kiosk) {
    ACTIONS.cancel();
  }
});

/* ---------------------------------------------------------------- boot -- */

$('#gate-shop').textContent = SHOP.name;
moodButtons($('#pick-grid'));
moodButtons($('#dock-grid'), true);
buildBars($('#scan-bars'));
buildBars($('#result-bars'));

const params = new URLSearchParams(location.search);
if (params.has('kiosk')) startKiosk();
else if (isMood(params.get('mood'))) applyMood(params.get('mood'), { source: 'link' });
else showGate('welcome');

setInterval(() => tickHands(store), 1000);
