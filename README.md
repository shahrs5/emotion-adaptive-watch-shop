# Emotion-Adaptive Watch Shop

An HCI prototype of a retail watch store (**Meridian Watch House**) whose landing page changes with the visitor's emotion. The webcam reads the visitor's facial expression **on the device**, and the store shows one of seven landing pages, each designed for that emotional state.

## How it works

1. **Welcome screen.** The visitor chooses how the mood is set:
   - **Read my mood (camera):** about 2.5 s of webcam frames go through a face detector and a facial-expression classifier. The scores are averaged, and the visitor confirms the result or picks another mood.
   - **I'll choose myself:** pick a mood manually (no camera).
   - **Skip:** go straight to the default (neutral) store.
2. **The store** renders the landing page for that emotion.
3. A floating **mood dock** (bottom right) shows the current mood and lets the visitor switch moods, rescan or start over. It also explains *why the page looks this way*.
4. **Kiosk mode** is for an in-store screen. The camera stays on. When someone walks up, their mood is read and the store adapts automatically. When they leave for 8 s, the screen goes back to the welcome screen. While the camera is on, a small live preview stays visible.

### Emotion detection

- [face-api](https://github.com/vladmandic/face-api) (TensorFlow.js) using the **TinyFaceDetector** and **FaceExpressionNet** models. These are vendored in `vendor/` and `models/`, so the whole app works offline (apart from Google Fonts).
- The model outputs probabilities for 7 expressions: `neutral, happy, sad, angry, fearful, disgusted, surprised`.
- Expression models lean towards *neutral*, so any other emotion that averages **≥ 25 %** wins over neutral (`NON_NEUTRAL_THRESHOLD` in `js/detector.js`).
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

The full rationale for each page is in `js/moods.js`, and visitors can read it in the dock under *"Why does the page look like this?"*.

## Running it

The camera only works on a **secure origin** (`https://` or `http://localhost`), and ES modules don't load from `file://`, so serve the folder:

```bash
# either
python -m http.server 8000
# or
npx serve .
```

Then open:

- `http://localhost:8000/`: the welcome screen
- `http://localhost:8000/?mood=sad`: jump straight to a mood (`happy`, `neutral`, `surprised`, `sad`, `fearful`, `angry`, `disgusted`)
- `http://localhost:8000/?kiosk=1`: start in kiosk mode

Allow camera access when the browser asks. Good, even lighting in front of the face gives the best results.

## Project structure

```
index.html            Shell: welcome/scan screens, mood dock, toast
css/base.css          Shared styles (welcome screen, camera, dock)
css/moods/*.css       One stylesheet per emotion
js/app.js             Controller: flow, scanning, kiosk loop, rendering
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
- **Detection sensitivity:** `NON_NEUTRAL_THRESHOLD` and `sample()` options in `js/detector.js`. For kiosk timings, see the top of `js/app.js`.

## Ethics and limitations

- **Consent and transparency.** The camera is opt-in, and a manual choice is always available. The detected result is shown with its confidence and must be confirmed. The dock explains why the page changed. In kiosk mode the live preview stays visible.
- **Privacy.** All inference runs locally, and no frames or scores are uploaded or stored.
- **Accuracy.** Facial expression is not the same as felt emotion. Classifiers are less reliable with poor lighting, glasses, head pose, and across cultures and demographics. This is why detection is treated as a suggestion the visitor can override.
- **Sensitive states.** The sad, anxious and frustrated pages never tell visitors how they "look". They just quietly change the experience.

## Credits

- face-api by Vladimir Mandic, MIT licence (`vendor/face-api/LICENSE`)
- Fonts: Google Fonts (Cormorant Garamond, Fredoka, Inter, Lora, Manrope, Space Grotesk)
- Icons: hand-written SVG paths in the style of Feather Icons
