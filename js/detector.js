// On-device facial expression detection with face-api (TensorFlow.js).
// Video frames are processed in the browser and never stored or uploaded.

const MODEL_URL = new URL('../models/', import.meta.url).href;

export const EXPRESSIONS = ['neutral', 'happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised'];

// Expression models lean heavily towards "neutral". If another emotion
// averages at least this much, it wins over neutral.
const NON_NEUTRAL_THRESHOLD = 0.25;

// Below this, the reading is treated as "can't tell" and the current mood is kept.
const MIN_CONFIDENCE = 0.25;

let faceapi = null;
let loading = null;
let stream = null;
let options = null;

export function loadModels() {
  if (!loading) {
    loading = (async () => {
      faceapi = await import('../vendor/face-api/face-api.esm.js');
      const ok = await faceapi.tf.setBackend('webgl').catch(() => false);
      if (!ok) await faceapi.tf.setBackend('cpu');
      await faceapi.tf.ready();
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);
      options = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
    })().catch((err) => {
      loading = null; // allow a retry
      throw err;
    });
  }
  return loading;
}

export async function startCamera(video) {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    const err = new Error('Camera access needs a secure page (https or localhost).');
    err.name = 'InsecureContextError';
    throw err;
  }
  if (!stream) {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
  }
  video.srcObject = stream;
  await video.play();
  if (!video.videoWidth) {
    await new Promise((resolve) => video.addEventListener('loadeddata', resolve, { once: true }));
  }
}

export function stopCamera(video) {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  if (video) video.srcObject = null;
}

export const cameraOn = () => !!stream;

/** One detection pass. Returns { box, expressions } or null when no face is visible. */
export async function detectOnce(video) {
  if (!faceapi || !video.videoWidth) return null;
  const result = await faceapi.detectSingleFace(video, options).withFaceExpressions();
  if (!result) return null;
  const expressions = {};
  for (const key of EXPRESSIONS) expressions[key] = result.expressions[key] ?? 0;
  return { box: result.detection.box, expressions };
}

export function average(samples) {
  const avg = Object.fromEntries(EXPRESSIONS.map((k) => [k, 0]));
  if (!samples.length) return avg;
  for (const s of samples) for (const k of EXPRESSIONS) avg[k] += s[k];
  for (const k of EXPRESSIONS) avg[k] /= samples.length;
  return avg;
}

/** Pick a mood from averaged expression scores. */
export function decide(avg) {
  const ranked = Object.entries(avg).sort((a, b) => b[1] - a[1]);
  let [mood, confidence] = ranked[0];
  if (mood === 'neutral' && ranked[1][1] >= NON_NEUTRAL_THRESHOLD) {
    [mood, confidence] = ranked[1];
  }
  return { mood, confidence, ranked, uncertain: confidence < MIN_CONFIDENCE };
}

/**
 * Collect expression readings until `faceFrames` frames with a face have
 * been seen (about 2.5 s), or `timeout` ms pass.
 */
export async function sample(video, { faceFrames = 15, interval = 120, timeout = 12000, onFrame, cancelled }) {
  const samples = [];
  const start = performance.now();
  while (samples.length < faceFrames && performance.now() - start < timeout) {
    if (cancelled?.()) return null;
    const r = await detectOnce(video);
    if (cancelled?.()) return null;
    if (r) samples.push(r.expressions);
    onFrame?.(r, samples.length / faceFrames);
    await new Promise((res) => setTimeout(res, interval));
  }
  return { samples, averages: average(samples) };
}
