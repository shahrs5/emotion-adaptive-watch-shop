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

const params = new URLSearchParams(location.search);

// How often the mood is re-checked. `?every=10` overrides it (handy for demos).
const RESCAN_SECONDS = Math.max(5, Number(params.get('every')) || 30);
const BANNER_MS = 2200; // how long "mood change detected" shows before the UI switches

const $ = (sel, root = document) => root.querySelector(sel);
const gate = $('#gate');
const store = $('#store');
const bar = $('#moodbar');
const panel = $('#mb-panel');
const panelToggle = $('#mb-toggle');
const autoToggle = $('#auto-toggle');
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
  source: null, // 'camera' | 'manual' | 'link'
  confidence: null,
  run: 0, // bumping this cancels the running calibration / monitor loop
  camLive: false,
  auto: true, // re-check every RESCAN_SECONDS
  monitoring: false,
  checking: false,
  scanNow: false,
  nextAt: 0,
  note: '', // result of the last check, shown in the bar
  version: 0, // bumped on every mood change; stale checks are discarded
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (v) => `${Math.round(v * 100)}%`;
const label = (m) => MOODS[m].label.toLowerCase();

/* ---------------------------------------------------------------- gate -- */

function showGate(step) {
  gate.hidden = false;
  document.body.classList.add('gate-open');
  gate.querySelectorAll('.gate-panel').forEach((p) => (p.hidden = p.dataset.panel !== step));
  closePanel();
  const heading = gate.querySelector(`[data-panel="${step}"] h1, [data-panel="${step}"] h2`);
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function hideGate() {
  gate.hidden = true;
  document.body.classList.remove('gate-open');
}

function showPick(note, suggestion) {
  $('#pick-note').textContent = note;
  document.querySelectorAll('#pick-grid .mood-btn').forEach((b) => b.classList.toggle('suggested', b.dataset.mood === suggestion));
  hideCam();
  showGate('pick');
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
  if (video.srcObject) video.play().catch(() => {});
}

function stopCapture() {
  state.run++;
  state.camLive = false;
  detector.stopCamera(video);
  hideCam();
  clearOverlay();
  bar.classList.remove('live');
}

function clearOverlay() {
  overlay.getContext('2d').clearRect(0, 0, overlay.width, overlay.height);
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
  g.moveTo(x, y + c); g.lineTo(x, y); g.lineTo(x + c, y);
  g.moveTo(x + width - c, y); g.lineTo(x + width, y); g.lineTo(x + width, y + c);
  g.moveTo(x + width, y + height - c); g.lineTo(x + width, y + height); g.lineTo(x + width - c, y + height);
  g.moveTo(x + c, y + height); g.lineTo(x, y + height); g.lineTo(x, y + height - c);
  g.stroke();
}

const CAMERA_ERRORS = {
  NotAllowedError: 'Camera access was blocked',
  SecurityError: 'Camera access was blocked',
  NotFoundError: 'No camera was found',
  NotReadableError: 'The camera is busy in another app',
  InsecureContextError: 'The camera needs a secure page (https or localhost)',
};
const cameraError = (err) => CAMERA_ERRORS[err?.name] || 'The face models couldn’t load';

async function openCamera() {
  await detector.loadModels();
  await detector.startCamera(video);
}

/* ---------------------------------------------------------------- bars -- */

function buildBars(el) {
  el.innerHTML = MOOD_ORDER.map(
    (m) => `<li data-m="${m}"><span class="bar-label">${MOODS[m].emoji} ${MOODS[m].label}</span><span class="bar"><i></i></span><b>0%</b></li>`,
  ).join('');
}

function updateBars(el, expressions) {
  let top = null;
  if (expressions) top = Object.entries(expressions).sort((a, b) => b[1] - a[1])[0][0];
  for (const li of el.children) {
    const v = expressions ? expressions[li.dataset.m] : 0;
    li.querySelector('i').style.width = pct(v);
    li.querySelector('b').textContent = pct(v);
    li.classList.toggle('top', li.dataset.m === top);
  }
}

/* ----------------------------------------------------------- calibrate -- */

// Arrival: start the camera, read the face for ~2.5 s, go straight to the store.
async function calibrate() {
  stopCapture();
  const run = state.run;
  const cancelled = () => run !== state.run;
  const status = $('#scan-status');
  const progress = $('#scan-progress');
  const bars = $('#scan-bars');

  showGate('calibrate');
  updateBars(bars, null);
  progress.style.width = '0%';
  status.textContent = 'Starting the camera… allow access if your browser asks.';

  try {
    await openCamera();
    if (cancelled()) {
      // The visitor switched to choosing manually; keep the stream for the periodic checks.
      state.camLive = !!video.srcObject;
      return;
    }
  } catch (err) {
    if (!cancelled()) showPick(`${cameraError(err)}, so tell us how you’re feeling and we’ll set up the store for you.`);
    return;
  }
  state.camLive = true;
  placeCam('calibrate');
  status.textContent = 'Look at the screen for a moment…';

  const res = await detector.sample(video, {
    cancelled,
    onFrame(r, p) {
      drawFace(r);
      updateBars(bars, r?.expressions);
      progress.style.width = pct(Math.min(p, 1));
      status.textContent = r ? 'Calibrating… hold still for a moment.' : 'Looking for your face… make sure it’s well lit.';
    },
  });
  if (!res || cancelled()) return;
  clearOverlay();

  const later = ` We’ll keep checking every ${RESCAN_SECONDS} seconds.`;
  if (res.samples.length < 5) {
    return showPick(`We couldn’t see your face clearly, so pick how you’re feeling.${later}`);
  }
  const d = detector.decide(res.averages);
  if (d.uncertain) {
    return showPick(`We couldn’t tell for sure (our best guess is highlighted), so pick how you’re feeling.${later}`, d.mood);
  }
  state.note = `Detected ${pct(d.confidence)}`;
  applyMood(d.mood, { source: 'camera', confidence: d.confidence });
  startMonitor();
}

/* ------------------------------------------------------------- monitor -- */

function startMonitor() {
  if (!state.camLive) return;
  placeCam('bar');
  bar.classList.add('live');
  if (state.monitoring) return;
  state.monitoring = true;
  monitorLoop(state.run).finally(() => (state.monitoring = false));
}

async function monitorLoop(run) {
  const alive = () => run === state.run && state.camLive;
  state.nextAt = Date.now() + RESCAN_SECONDS * 1000;
  while (alive()) {
    const due = state.auto && !document.hidden && Date.now() >= state.nextAt;
    if (state.scanNow || due) {
      state.scanNow = false;
      await checkMood(alive);
      state.nextAt = Date.now() + RESCAN_SECONDS * 1000;
      continue;
    }
    if (!state.auto) state.nextAt = Date.now() + RESCAN_SECONDS * 1000;
    renderStatus();
    await sleep(250);
  }
  renderStatus();
}

// One periodic check. Only switches the UI when a different mood is read clearly.
async function checkMood(alive) {
  const version = state.version;
  const stale = () => !alive() || state.version !== version;
  state.checking = true;
  renderStatus();
  const res = await detector.sample(video, { faceFrames: 10, timeout: 6000, cancelled: () => !alive(), onFrame: drawFace });
  state.checking = false;
  clearOverlay();
  // The visitor changed the mood by hand while we were looking: their choice wins.
  if (!res || stale()) return renderStatus();

  const current = state.mood;
  if (res.samples.length < 4) {
    state.note = `Couldn’t see you, kept ${label(current)}`;
    return;
  }
  const d = detector.decide(res.averages);
  if (d.uncertain) {
    state.note = `Not sure, kept ${label(current)}`;
    return;
  }
  if (d.mood === current) {
    state.confidence = d.confidence;
    state.source = 'camera';
    state.note = `No change (${pct(d.confidence)})`;
    updateBar();
    return;
  }

  await announceChange(current, d.mood);
  if (stale()) return hideBanner();
  state.note = `Changed from ${label(current)}`;
  applyMood(d.mood, { source: 'camera', confidence: d.confidence });
  setTimeout(hideBanner, 600);
}

function renderStatus() {
  const status = $('#mb-status');
  const check = $('#mb-check');
  check.textContent = state.camLive ? 'Check now' : 'Turn on camera';
  check.disabled = state.checking;
  if (!state.camLive) {
    status.textContent = state.source === 'link' ? 'Camera off · set by link' : 'Camera off · chosen by you';
    return;
  }
  if (state.checking) {
    status.textContent = 'Checking your mood…';
    return;
  }
  const lead = state.note ? `${state.note} · ` : '';
  if (!state.auto) {
    status.textContent = `${lead}Auto-detect paused`;
    return;
  }
  const secs = Math.max(0, Math.ceil((state.nextAt - Date.now()) / 1000));
  status.textContent = `${lead}Next check in ${secs}s`;
}

/* -------------------------------------------------------------- banner -- */

async function announceChange(from, to) {
  const a = MOODS[from];
  const b = MOODS[to];
  $('#banner-text').textContent = `${a.emoji} ${a.label} → ${b.emoji} ${b.label}. We’re updating the UI…`;
  const banner = $('#mood-banner');
  banner.hidden = false;
  banner.classList.remove('out');
  await sleep(BANNER_MS);
}

function hideBanner() {
  const banner = $('#mood-banner');
  banner.classList.add('out');
  setTimeout(() => (banner.hidden = true), 300);
}

/* --------------------------------------------------------------- store -- */

function applyMood(mood, { source = 'manual', confidence = null } = {}) {
  if (!isMood(mood)) mood = 'neutral';
  const page = PAGES[mood];
  Object.assign(state, { mood, source, confidence });
  state.version++;

  document.body.dataset.mood = mood;
  store.innerHTML = page.render(ctx);
  page.mount?.(store, ctx);
  tickHands(store);
  store.classList.remove('enter');
  void store.offsetWidth; // restart the entrance animation
  store.classList.add('enter');

  updateBar();
  hideGate();
  closePanel();
  window.scrollTo(0, 0);
  store.focus({ preventScroll: true });
  document.title = `${SHOP.name} · ${MOODS[mood].page}`;
}

function updateBar() {
  const m = MOODS[state.mood];
  bar.hidden = false;
  $('#mb-emoji').textContent = m.emoji;
  $('#mb-label').textContent = state.source === 'camera' && state.confidence != null ? `${m.label} · ${pct(state.confidence)}` : m.label;
  $('#mb-rationale').textContent = `${m.page}: ${m.rationale}`;
  bar.querySelectorAll('.mood-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mood === state.mood)));
  autoToggle.checked = state.camLive && state.auto;
  renderStatus();
}

function openPanel() {
  panel.hidden = false;
  panelToggle.setAttribute('aria-expanded', 'true');
}

function closePanel() {
  panel.hidden = true;
  panelToggle.setAttribute('aria-expanded', 'false');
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

// Turn the camera on from the bar (after a manual start or a blocked camera).
async function enableCamera() {
  if (state.camLive) return true;
  $('#mb-status').textContent = 'Starting the camera…';
  try {
    await openCamera();
  } catch (err) {
    toast(`${cameraError(err)}. You can keep choosing your mood yourself.`);
    autoToggle.checked = false;
    renderStatus();
    return false;
  }
  state.camLive = true;
  state.auto = true;
  updateBar();
  startMonitor();
  return true;
}

/* -------------------------------------------------------------- toasts -- */

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
}

/* -------------------------------------------------------------- events -- */

const ACTIONS = {
  calibrate() {
    calibrate();
  },
  pick() {
    // Keep the camera running so the 30-second checks can start after the choice.
    state.run++;
    const live = state.camLive;
    hideCam();
    clearOverlay();
    state.camLive = live && !!video.srcObject;
    showPick(state.camLive ? `Pick how you’re feeling. We’ll keep checking every ${RESCAN_SECONDS} seconds.` : 'Pick how you’re feeling.');
  },
  async 'check-now'() {
    if (!state.camLive) {
      if (await enableCamera()) state.scanNow = true;
      return;
    }
    state.scanNow = true;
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
    const fromBar = !!moodBtn.closest('#moodbar');
    state.note = '';
    applyMood(moodBtn.dataset.mood, { source: 'manual' });
    if (fromBar && state.camLive && state.auto) {
      // A deliberate choice shouldn't be overridden 30 seconds later.
      state.auto = false;
      updateBar();
      toast('Auto-detect paused so your choice sticks. Turn it back on under “Change mood”.');
    }
    startMonitor();
    return;
  }
  const toastEl = e.target.closest('[data-toast]');
  if (toastEl) {
    toast(toastEl.dataset.toast);
    return;
  }
  if (e.target.closest('#mb-toggle')) {
    if (panel.hidden) openPanel();
    else closePanel();
    return;
  }
  if (!e.target.closest('#moodbar')) closePanel();
});

autoToggle.addEventListener('change', async () => {
  if (autoToggle.checked && !state.camLive) {
    await enableCamera();
    return;
  }
  state.auto = autoToggle.checked;
  if (state.auto) state.nextAt = Date.now() + RESCAN_SECONDS * 1000;
  renderStatus();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !panel.hidden) {
    closePanel();
    panelToggle.focus();
  }
});

/* ---------------------------------------------------------------- boot -- */

$('#gate-shop').textContent = SHOP.name;
$('#every-label').textContent = RESCAN_SECONDS;
moodButtons($('#pick-grid'));
moodButtons($('#bar-grid'), true);
buildBars($('#scan-bars'));

// `?mood=sad` opens a page directly without the camera (for demos and screenshots).
if (isMood(params.get('mood'))) applyMood(params.get('mood'), { source: 'link' });
else calibrate();

setInterval(() => tickHands(store), 1000);
