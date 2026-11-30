# Emotion-Adaptive Watch Shop

An HCI prototype of a retail watch store (**Meridian Watch House**) whose landing page changes with the visitor's emotion. The webcam reads the visitor's facial expression **on the device**, and the store shows one of seven landing pages, each designed for that emotional state.

## How it works

1. **Calibrate on arrival.** The camera starts as soon as the page opens and the visitor sees *"Give it a second to calibrate."* The face is read for about 2.5 s and the visitor goes straight into the store page for their mood.
2. **Manual fallback.** If the camera is blocked or missing, no face is visible, or the reading isn't clear, the visitor gets a *"How are you feeling?"* picker instead. For an unclear reading, the best guess is highlighted.
3. **Bottom mood bar.** Every page has a bar along the bottom with a live camera thumbnail, *Your mood* (with confidence), the result of the last check and a countdown to the next one, a **Check now** button and **Change mood**.
4. **Re-check every 30 seconds.** If a *different* mood is read clearly, a banner says *"We've detected a mood change. We're updating the UI…"* and the page switches. If the visitor can't be seen, the reading is unsure, or the mood is the same, the current page stays.
5. **The visitor stays in control.** Picking a mood from the bar pauses auto-detect so the choice isn't overridden. It can be switched back on under *Change mood*. A check that is already running is discarded if the visitor changes the mood by hand.

### Emotion detection

- [face-api](https://github.com/vladmandic/face-api) (TensorFlow.js) using the **TinyFaceDetector** and **FaceExpressionNet** models. These are vendored in `vendor/` and `models/`, so the whole app works offline (apart from Google Fonts).
- The model outputs probabilities for 7 expressions: `neutral, happy, sad, angry, fearful, disgusted, surprised`.
- Expression models lean towards *neutral*, so any other emotion that averages **≥ 25 %** wins over neutral (`NON_NEUTRAL_THRESHOLD` in `js/detector.js`).
- A reading below 25 % confidence counts as *unsure* (`MIN_CONFIDENCE`), and the current mood is kept.
- Video frames never leave the browser, and nothing is stored.

## The seven landing pages

| Emotion | Page | Design response |
|---|---|---|
| 😊 Happy | *Celebrate* | Warm yellow/coral, rounded playful type and gentle motion. Rewards (discount code), gifting and crowd favourites. Matches and amplifies the positive state (broaden-and-build). |
| 😐 Neutral | *The Boutique* | Classic ivory/brass, serif display type and a balanced layout. The baseline store. |
| 😮 Surprised | *Discover* | Dark neon, bold contrast and motion. New arrivals, a "Surprise me" reveal and watch facts that feed the curiosity. |
| 😔 Sad | *Take your time* | Soft blue-lavender, gentle serif and slow fades. Only 3 curated pieces (less choice overload), no sales pressure, and copy that never names the mood. |
| 😟 Fearful | *Safe hands* | Navy and reassuring green, with no motion. Trust signals (authenticity, warranty, returns, secure payment), a 3-step buying process, an FAQ and a real person to contact. |
| 😠 Angry | *Straight to it* | Utilitarian slate/teal with no decoration or animation and no red. Search, sort and service actions (repair status, returns, call now) first. Plain-language policies. |
| 😖 Disgusted | *Fresh start* | Crisp white and mint. A "what would you rather see?" style and budget picker that filters the collection, plus "brand new & sealed" reassurance. |

The full rationale for each page is in `js/moods.js`, and visitors can read it in the bottom bar under *Change mood* → *"Why does the page look like this?"*.

## Running it

The camera only works on a **secure origin** (`https://` or `http://localhost`), and ES modules don't load from `file://`, so serve the folder:

```bash
# either
python -m http.server 8000
# or
npx serve .
```

Then open:

- `http://localhost:8000/`: the normal flow (calibrate, then the store, re-checking every 30 s)
- `http://localhost:8000/?every=10`: re-check every 10 s instead (handy for demos)
- `http://localhost:8000/?mood=sad`: open one mood's page directly, without the camera (`happy`, `neutral`, `surprised`, `sad`, `fearful`, `angry`, `disgusted`)

Allow camera access when the browser asks. Good, even lighting in front of the face gives the best results.

**Live version:** https://shahrs5.github.io/emotion-adaptive-watch-shop/ (GitHub Pages, served over https, so the camera works on phones too).

## Project structure

```
index.html            Shell: calibrate + fallback screens, bottom mood bar, banner
css/base.css          Shared styles (calibrate screen, camera, mood bar, banner)
css/moods/*.css       One stylesheet per emotion
js/app.js             Controller: calibration, 30-second re-checks, rendering
js/detector.js        Camera + face-api wrapper, averaging and decision rule
js/moods.js           Emotion list, labels and design rationale
js/data.js            Shop details and watch catalogue (edit me)
js/watch-svg.js       Draws each watch as SVG; hands show the real time
js/ui.js              Icons and shared footer
js/pages/*.js         One landing page per emotion
models/               TinyFaceDetector + FaceExpressionNet weights
vendor/face-api/      face-api ESM bundle (MIT)
```

## Customising

- **Shop name, phone, address, currency:** `js/data.js` → `SHOP`. These are placeholders right now.
- **Watches:** `js/data.js` → `PRODUCTS`. Each watch's `look` controls how it's drawn (case shape, metal, dial, markers, strap, bezel, subdials, moonphase).
- **Detection sensitivity:** `NON_NEUTRAL_THRESHOLD`, `MIN_CONFIDENCE` and `sample()` options in `js/detector.js`. The re-check interval and banner duration are at the top of `js/app.js`.

## Ethics and limitations

- **Consent and transparency.** The browser asks for camera permission, and a manual choice is always one click away. While the camera is on, a live thumbnail in the bottom bar shows it. The detected mood is shown with its confidence, every UI change is announced, and the bar explains why the page looks the way it does.
- **Privacy.** All inference runs locally, and no frames or scores are uploaded or stored.
- **Accuracy.** Facial expression is not the same as felt emotion. Classifiers are less reliable with poor lighting, glasses, head pose, and across cultures and demographics. This is why detection is treated as a suggestion the visitor can override.
- **Sensitive states.** The sad, anxious and frustrated pages never tell visitors how they "look". They just quietly change the experience.

## Credits

- face-api by Vladimir Mandic, MIT licence (`vendor/face-api/LICENSE`)
- Fonts: Google Fonts (Cormorant Garamond, Fredoka, Inter, Lora, Manrope, Space Grotesk)
- Icons: hand-written SVG paths in the style of Feather Icons
