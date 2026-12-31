<div align="center">

<p align="center">
  <img src="Assets/Banner/Bornotoron-Banner.png" alt="Bornotoron – A small bridge from Banglish to Bangla" width="100%">
</p>

# [বর্ণতরণ](https://bornotoron.vercel.app) · Bornotoron

### বাংলা লেখার সহজ পথ

Banglish-এ লিখুন, মুহূর্তেই দেখুন বাংলায়

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square)

**Language:** [English](README.md) | [বাংলা](README.bn.md)

**5000+ spelling entries. Zero frameworks. Your words stay yours.**

</div>

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

## 📌 Table of Contents

- [📑 Overview](#overview)
- [💡 Why Bornotoron?](#why-bornotoron)
- [✨ Key Features](#key-features)
- [🛠️ Built With](#built-with)
- [🌗 Theming & Brand](#theming)
- [🚀 Getting Started](#getting-started)
- [🌐 Browser Support](#browser-support)
- [🧩 Browser extension](#browser-extension)
- [📁 Project Structure](#project-structure)
- [🧠 How the Engine Works](#engine)
- [⌨️ Phonetic Quick Reference](#phonetic-reference)
- [💾 Privacy & Local Storage](#local-storage)
- [🧪 Tests & Accessibility](#tests)
- [🌐 Routes & Deployment](#deployment)
- [🗺️ Known Limits & Next Steps](#roadmap)
- [🤝🏼 Contributing](#contributing)
- [📜 License](#license)
- [⭐ Support](#support)

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="overview"></a>
## 📑 Overview

**Bornotoron** is a static, framework-free Banglish-to-Bangla phonetic writing tool. Write the way you speak, and receive Bangla Unicode in real time:

```text
Ami banglay likhchi    →  আমি বাংলায় লিখছি
shubho shokal          →  শুভ সকাল
amar bon bhalo ache    →  আমার বন ভালো আছে
                                 ↳ Choose বোন if you mean “Sister”
```

**বর্ণ** means letter. **তরণ** means crossing. Bornotoron is a small bridge between the way you type and the script you love.

It combines phonetic rules, a bundled spelling dictionary, explicit homophone choices, and your own learned corrections. This is an **independent Avro-inspired implementation**, not the official Avro engine or a translation service.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="why-bornotoron"></a>
## 💡 Why Bornotoron?

| | A basic transliteration box | Bornotoron |
|---|---|---|
| **Spelling** | One phonetic rule for everything | Dictionary-first spelling with greedy-rule fallback |
| **Ambiguity** | Silently chooses one spelling | Dotted words offer genuine alternatives |
| **Your preferences** | Correct the same word repeatedly | Explicitly remember your own spellings |
| **Workflow** | Type, submit, wait | Live conversion, copy, download, and restore |
| **Privacy** | May send text to a service | All conversion and personal data stay in your browser |
| **Design** | Fixed theme or cramped controls | Silver-water light theme, neutral dark theme, mobile navigation |
| **Setup** | Install a keyboard or app | Open `index.html` – no installation or build step |

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="key-features"></a>
## ✨ Key Features

### ✍🏼 Write naturally

- ⚡ **Live conversion** – Updates as you type, with no submit button.
- 📚 **5000+ spelling entries** – Frequent words, inflections, and common Banglish aliases; 4650+ differ from the raw phonetic fallback.
- 🔀 **36 ambiguity groups** – Including `bon → বন / বোন`, `bhor → ভর / ভোর` and so on.
- 🧾 **13 abbreviations** – `Dr.` → ড. / ডা., `Md.` → মো., `Engr.` → ইঞ্জি.; a known `X.` keeps its stop instead of turning into দাঁড়ি (।).
- ✒️ **Smart punctuation & দাঁড়ি** – Sentence-ending periods (`.`) convert to দাঁড়ি (`।`), while decimals (`123.45`) and abbreviations preserve periods.
- 🧠 **Learned corrections** – Click an output word, edit its Bangla spelling, and choose whether to remember it.
- 🔢 **Bangla digits** – Optional `0123456789 → ০১২৩৪৫৬৭৮৯`, with a saved preference.
- 🧩 **Unicode support** – Vowels, kar(কার), aspirates, conjuncts, diacritics, and preserved whitespace, punctuation, existing Bangla, and emoji.

### 🧰 Keep your flow

- 📋 **Copy** – Success animation and `Ctrl/Cmd + Enter` from the input; fallback when clipboard permission is unavailable.
- 📄 **Download** – One menu, three formats, all generated in the browser: a PNG share card, an **A4 PDF document**, and UTF-8 `.txt`. No server endpoint, no library.
- 🧹 **Clear** – Reset the current input without deleting your saved history.
- 💾 **History & drafts** – Restore the last 10 conversions and recover your draft on reload.
- 📊 **Live counts** – Letter counts by grapheme (a যুক্তবর্ণ counts once; spaces, punctuation and emoji are excluded) plus word counts; the counter's tooltip shows the full total including spaces.
- 📖 **Phonetic guide** – Collapsible, keyboard-navigable reference tabs.
- 📲 **Installable PWA** – Manifest with 192/512 and maskable icons, service worker, app-shell caching, and offline reopening on HTTPS or localhost.

### 🎨 A considered interface

- 🌗 **Two complete themes** – Forest green on silver-grey in light mode; GitHub-inspired near-black/slate with green text/icons in dark mode.
- 📱 **Responsive navigation** – A smooth animated hamburger contains নিয়ম, ইতিহাস, গিটহাব, and the theme switch on mobile.
- ♿ **Accessible controls** – Labels, visible focus, keyboard navigation, inert closed-menu content, Escape/outside-click dismissal, and reduced-motion support.
- 🌿 **User-supplied Bengali logo** – A reconstructed true-vector SVG brand mark for the navbar, a transparent PNG of the user-supplied artwork for PNG/PDF exports, and a matching vector favicon; plus the **3:1 PNG brand banner** (2000 × 666).
- 🪡 **Subtle alpona-inspired texture** – SVG pattern, not a raster image.
- 🐛 **Issue reporting** – Copy or download a prepared report, or open GitHub with it prefilled; editor text and history stay excluded.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="built-with"></a>
## 🛠️ Built With

| Layer | Technology |
|---|---|
| **Structure** | Semantic HTML5 and native dialogs, with a modal shim for engines without `showModal` |
| **Styling** | CSS custom properties, Grid, Flexbox, media queries, with legacy fallbacks |
| **Logic** | Vanilla JavaScript – classes, closures, event delegation, feature-detected shims |
| **Conversion** | Dictionary lookup, longest-match-first rules, incremental token reuse |
| **Persistence** | `localStorage` for user data; versioned Cache Storage app shell |
| **Offline** | Web App Manifest, service worker, network-first app-shell cache, runtime webfont cache |
| **Text measurement** | `Intl.Segmenter` with Unicode code-point fallback; `\p{…}`-free word counter on older engines |
| **Export** | Clipboard API, Blob, object URLs, canvas share card, built-in PDF 1.4 writer |
| **Motion** | CSS transitions/keyframes and Intersection Observer |
| **Typography** | Optional Google Fonts: Inter and Hind Siliguri |
| **Brand assets** | Transparent vector/PNG logos, vector favicon and app icons, PNG banner |
| **Testing** | Framework-free browser regression runner |

**No React, Vue, Tailwind, Bootstrap, npm, bundler, backend, database, API key, or analytics.**

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="theming"></a>
## 🌗 Theming & Brand

The active theme is read **before first paint**, defaults to `prefers-color-scheme`, and is saved after an explicit choice. Switching themes crossfades over roughly 300 ms. The icon displays the current state: **sun in light mode, moon in dark mode**; its accessible label describes the switch action. Reduced-motion preferences are respected. Footer copyright and links use a more readable 12px size.

| Token / role | Light | Dark |
|---|:---:|:---:|
| **Page background** | `#EDF0F2` – cool silver-water | `#0D1117` – GitHub-inspired near-black |
| **Surface** | `#FAFCFD` | `#161B22` |
| **Output / secondary surface** | `#E6ECEE` | `#161B22` |
| **Primary accent** | **`#04684c`** | **`#52CC9D`** |
| **Text** | `#202629` | `#E6EDF3` |
| **Muted text** | `#59646B` | `#A7B0BA` |
| **Primary button fill** | `#04684c` | `#21262D` |

Dark-mode cards, dialogs, hover fills, and button backgrounds use **GitHub-inspired near-black and slate**, not green-tinted surfaces. The green remains in typography, icons, and small interaction indicators.

The editor arrow occupies its own grid column on desktop and its own row on mobile, with clearance on both sides. It remains separated from the cards even after resizing the input. The default example is **“Ami banglay likhchi” → “আমি বাংলায় লিখছি”**, under **“মনের কথা, বাংলা অক্ষরে”**. Existing user drafts are preserved; the new default appears when no saved draft exists.

### Brand files

- **Banner:** [`Assets/Banner/Bornotoron-Banner.png`](Assets/Banner/Bornotoron-Banner.png).
- **Logo:** [`Assets/Logos/Bornotoron-Logo.svg`](Assets/Logos/Bornotoron-Logo.svg) – reconstructed true-vector brand logo used in the header, accompanied by the user's background-removed [`Assets/Logos/Bornotoron-Logo.png`](Assets/Logos/Bornotoron-Logo.png) used for PNG/PDF exports and shared-card artwork.
- **Favicon:** [`Assets/Icons/Bornotoron-Favicon-SVG.svg`](Assets/Icons/Bornotoron-Favicon-SVG.svg) – primary vector SVG favicon (self-contained, no embedded raster image), derived from the new logo on a white rounded tile; plus `Favicon.ico`, `Favicon-96x96.png`, `Apple_Touch_Icon.png`, `Web_App_Manifest-192x192.png`, `Web_App_Manifest-512x512.png`, `Web_App_Manifest-Maskable-512x512.png`, and `site.webmanifest` for full platform coverage.
- **Pattern:** tileable SVG data URI in `style.css`.

The header logo frame is **36px** (28px on mobile), balanced against the 28px Bangla wordmark. Its container has **no white fill**, and both logo files have genuine alpha transparency, including the inner triangular cutout. CSS does not redraw the mark. The favicon variants place the same vector mark on a white tile.

The 3:1 banner (`Assets/Banner/Bornotoron-Banner.png`) is used by both READMEs and the regression runner (`tests.html`); the application does not load it at runtime.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="getting-started"></a>
## 🚀 Getting Started

### Prerequisites

A browser from about the last decade: **Chrome or Edge 55+, Firefox 52+ (Firefox ESR 91 and newer are the tested family), or Safari 10.1+ / iOS 10.3+**. Current browsers get the full experience; older engines fall back automatically – see [Browser Support](#browser-support). That's it.

### Open locally

```bash
git clone https://github.com/TajkirHossen-14/Bornotoron.git
cd Bornotoron
```

1. Download/clone the repository, retaining the directory structure.
2. Open **`index.html`**.
3. Type, choose a suggestion, or try an example chip.

Unlike an ES-module application, Bornotoron uses ordered classic `defer` scripts and works directly over **`file://`**. Conversion requires no internet connection. Google Fonts is optional; installed system fonts provide a fallback. PWA installation and service-worker caching require HTTPS or localhost; `file://` remains available for conversion only.

### Optional local server

A static server provides a stable browser storage origin, enables PWA/service-worker testing, and runs the full iframe integration suite:

```bash
# From the project root, if Python is already installed:
python3 -m http.server 8000
```

Then open `http://localhost:8000`. This is optional static-file serving, not an application backend.

> Local file storage and clipboard permissions vary by browser. For predictable persistence and deployment behavior, use a static HTTP/HTTPS origin.

<a id="browser-support"></a>
## 🌐 Browser Support

Bornotoron is a plain static app with **no build step and no polyfill bundle**. It is written so engines from roughly **Chrome/Edge 55+, Firefox 52+, Safari 10.1+ / iOS 10.3+** can parse and run it, while current browsers get the full animated experience. Everything below is built into `js/main.js`, `style.css` and `sw.js` – there is nothing extra to load.

### What is verified

- The complete regression suite gives **matching results in Chromium and Firefox** (Firefox can differ by one subpixel opacity assertion in dark mode).
- The same UI suite is re-run with `PointerEvent`, `inert`, `HTMLDialogElement.showModal/close`, `Element.replaceChildren`, `Intl.Segmenter`, `Array.prototype.flatMap` and `Object.hasOwn` removed from the page before any script runs. Every dialog, menu, pointer and PWA check still passes, so the fallback paths are exercised, not just written.
- Shipped scripts contain no ES2018+ syntax: no `?.`, `??`, object/array spread, `flatMap`, `\p{…}` regex literals or lookbehind, and no `Object.hasOwn`, `replaceChildren`, `replaceAll` or `matchAll` calls. `\p{…}` is built through `new RegExp` inside `try/catch` with a Bangla/Latin range fallback.
- Real devices running iOS 12–14, Safari 14 or legacy Edge were **not** available in this environment; they remain recommended manual checks (see [Recommended development](#roadmap)).

### Feature fallbacks

| Feature | Native from | Fallback used here |
|---|---|---|
| Flex `gap` | Chrome 84 · Safari 14.1 · Firefox 63 | margins switched on by a runtime probe (`.no-flex-gap`) |
| `min()` | Chrome 79 · Safari 11.1 · Firefox 75 | `calc()` width + `max-width` |
| `inset`, logical `padding`/`border` | Chrome 87 · Safari 14.1 · Firefox 66 | physical longhands declared before the logical value |
| `position: sticky` | Chrome 56 · Safari 7.1 | `-webkit-sticky` prefix |
| `dvh` units | Chrome 108 · Safari 15.4 · Firefox 101 | `vh` value declared first |
| `rgb(r g b / a)` colours | Chrome 65 · Safari 12.1 | legacy `rgba()` syntax |
| `<dialog>.showModal()` | Chrome 37 · Safari 15.4 · Firefox 98 | modal shim: `open` attribute, backdrop, Escape, focus trap, `<form method="dialog">`, focus restore |
| `inert` | Chrome 102 · Safari 15.5 · Firefox 112 | `inert` attribute + focus/click guard (synthetic `.click()` still behaves like native inert) |
| Pointer Events | Safari 13 / iOS 13 | `mousedown` + `touchstart` for press-outside; `mouseover` for hover suggestions |
| `replaceChildren()` | Chrome 86 · Safari 14 · Firefox 78 | `removeChild` loop |
| `Intl.Segmenter` | Chrome 87 · Safari 14.1 · Firefox 125 | letter/digit code-point counting |
| `MediaQueryList.addEventListener` | Safari 14 | `addListener` |
| `window.scrollTo({ behavior })` | Chrome 61 · Safari 14 | `scrollTo(0, y)` |
| `navigator.clipboard` | Chrome 66 · Safari 13.1 · Firefox 63 | `execCommand('copy')`, then a select-and-press-Ctrl/Cmd+C message |
| Service worker / Cache Storage | Chrome 40 · Safari 11.1 · Firefox 44 | registration skipped when unavailable; online use is unaffected |
| `backdrop-filter`, `mask-image` | Safari 9 / 15.4 | `-webkit-` prefixes and solid backgrounds |
| `overflow-wrap: anywhere` | Chrome 80 · Safari 15.4 · Firefox 65 | `overflow-wrap: break-word` |

### Older-engine differences that remain

These are cosmetic and intentional; functionality is unchanged.

- Smooth scrolling becomes an instant jump (`scroll-behavior` and `scrollIntoView` options are ignored).
- `scroll-padding-top` is ignored before Safari 14.1, so an anchor target can sit under the sticky header by the header's height.
- Collapsible sections open without the `grid-template-rows` animation (Chrome < 107, Safari < 16).
- `:focus-visible` rings fall back to the browser's default outline.
- IE11 and other ES5-only engines are not supported.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="browser-extension"></a>
## 🧩 Browser extension

Bornotoron is also a Manifest V3 browser extension for **Firefox, Microsoft Edge, Opera, Chrome and Brave**. Clicking the toolbar icon opens a compact popup; the full app stays one click away with the popup's full-page button (top-right).

<p align="center">
  <img src="store-assets/popup-light.png" alt="Bornotoron popup in light mode: Ami banglay likhchi becomes আমি বাংলায় লিখছি" width="290">
  <img src="store-assets/popup-dark.png" alt="Bornotoron popup in dark mode: Ami banglay likhchi becomes আমি বাংলায় লিখছি" width="290">
</p>

- **Default example** – a new popup opens with **“Ami banglay likhchi” → “আমি বাংলায় লিখছি”**. It is not saved as a draft until you edit.
- **Shared local data** – the popup and the full page share the same draft, history, learned spellings, number toggle and theme.
- **Store listings** – Microsoft Edge Add-ons, Firefox Add-ons (AMO) and Opera add-ons. Chrome and Brave users install the Chromium zip from [GitHub Releases](https://github.com/TajkirHossen-14/Bornotoron/releases). Store links will be added here when each listing is live.
- **Store upload guide** – [UPLOAD_GUIDE.md](UPLOAD_GUIDE.md) lists which file goes to which store and the checks to run before submitting.
- **No extra permissions** – the extension requests no permissions and no host permissions.

### Chromium zip: Chrome, Brave, Edge or Opera

1. Download `bornotoron-chromium-1.0.0.zip` from the [GitHub Releases](https://github.com/TajkirHossen-14/Bornotoron/releases) page.
2. Extract the zip to a folder you keep.
3. Open the extensions page (`chrome://extensions`, `brave://extensions`, `edge://extensions` or `opera://extensions`).
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the extracted folder (the one that contains `manifest.json`).

> A build loaded this way does **not** auto-update. Download the new zip and load it again after each release.

### Build from source

```bash
pip install pillow
python build_extension.py
```

The script writes the unpacked extension to `extension/` and creates `bornotoron-chromium-<version>.zip` and `bornotoron-firefox-<version>.zip`. `extension/` and the zips are generated and ignored by git. The popup source lives in `extension-src/`. The extension reuses the website's `js/rules.js`, `js/dictionary.js` and `js/transliterate.js`; the engine and dictionary are not copied or forked.

Privacy details: [PRIVACY.md](PRIVACY.md).

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="project-structure"></a>
## 📁 Project Structure

```text
Bornotoron/
│
├── index.html              # App, image logo/favicon links, dialogs
│
├── style.css               # Themes, responsive layout, motion, legacy fallbacks
│
├── sw.js                   # App-shell cache and offline fallback
│
├── build_extension.py      # Builds extension/ and the Chromium/Firefox zips
│
├── extension-src/          # Popup source (popup.html, popup.css, popup.js)
│
├── js/
│   ├── main.js             # UI, menu, local persistence, exports and compatibility shims
│   ├── rules.js            # Phonetic and boundary-rule data
│   ├── dictionary.js       # Overrides, homophones, regression data
│   ├── transliterate.js    # Pure conversion engine
│   └── tests.js            # Engine/UI/contrast regression suite
│
├── Assets/
│   ├── Banner/             # Brand banners (PNG & SVG)
│   ├── Icons/              # Brand favicon, PWA & touch icons
│   └── Logos/              # Transparent vector & PNG brand logos
│
├── tests.html
│
├── store-assets/           # Store screenshots, popup images and 300x300 icon
│
├── STORE_LISTING.md        # Store listing copy, search terms and checklists
│
├── UPLOAD_GUIDE.md         # Upload steps and self-check guide (Bangla)
│
├── PRIVACY.md              # Privacy policy for the web app and extension
│
├── LICENSE
├── README.md               # English documentation
└── README.bn.md            # Bangla documentation
```

Redundant quick-start/asset-only README files and temporary dark-mode/navigation preview helpers have been removed. The app loads only the assets listed above; alternate/duplicate brand files (`Bornotoron_Banner_2.svg`, `Bornotoron_Banner_3.png`, and the logo-identical `Bornotoron_Favicon.png`) were also removed, so every file left under `Assets/` is actually used at runtime or by the README and test banner.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="engine"></a>
## 🧠 How the Engine Works

### Dictionary-first resolution

Every Latin word follows this order:

```text
Personal spelling → Built-in override → Homophone preview → Phonetic fallback
```

Dictionary lookups are case-insensitive; phonetic patterns retain meaningful case (`o` and `O` differ). Homophone previews keep their alternatives available, rather than pretending to infer sentence context. Capitals-only acronyms and recognized abbreviations resolve before personal spellings (`PH` → পিএইচ, while `ph` → ফ; `Dr.` keeps its stop). Hyphenated words resolve part by part with suffix handling (`mobile-ta` → মোবাইলটা, `tumi-o` → তুমিও).

`doNotOverride` is test data, **not another hidden override layer**. The original 14 regression words remain protected. Some everyday dictionary aliases deliberately agree with the fallback; all protected regression keys stay outside overrides.

### Longest-match-first phonetics

Patterns are sorted by length once: `chh` wins over `ch`, and `kh` wins over `k`. A pending-consonant state chooses an independent vowel or attached kar; consonant collisions normally insert হসন্ত (`্`).

Lowercase `o` consumes the inherent vowel without inserting `ো`. Uppercase `O` explicitly adds it. A small data-driven verb-boundary rule handles future forms such as `kor + bo → করবো` without breaking genuine conjuncts such as `tri → ত্রি`.

The text tokenizer distinguishes sentence periods from decimal points and abbreviations. Periods at word or sentence boundaries convert to দাঁড়ি (`।`), while decimal points between numbers (e.g. `123.45`) and stops in recognized abbreviations (e.g. `Dr.`, `Md.`) are strictly preserved.

### Incremental updates

- Memoized resolution avoids converting unchanged words again.
- Common prefix/suffix tokens retain their IDs and occurrence-specific corrections.
- DOM reconciliation replaces the changed token range rather than the whole output.
- `requestAnimationFrame` batches live UI updates; composition events respect IME input.
- Tokenization and counters still scan the text: this is **not** a claim of sublinear total work for every edit.
- Animation operates on Bangla shaping runs/words, not isolated combining characters, preserving conjunct shaping.

### Engine API

```javascript
const engine = new BornotoronEngine({ bon: 'বোন' });
const tokens = engine.convert('ami banglay likhchi. 2026', true);
console.log(engine.text()); // আমি বাংলায় লিখছি। ২০২৬

const word = tokens.find(token => token.isWord);
engine.choose(word.id, 'আমিই');  // One occurrence only
engine.setPersonal({ bon: 'বোন' }); // Replace preferences and clear caches
```

### JavaScript concepts worth a look

- **Classes & closures** – Pure conversion state isolated from the DOM.
- **Maps & memoization** – Cached phonetic/dictionary results.
- **Greedy matching** – Longest patterns resolve first.
- **Stable token identity** – Preserve edits through unchanged suffixes.
- **Event delegation** – Dynamic word controls and mobile navigation.
- **Debouncing** – History saves after a pause instead of on every keystroke.
- **Async/await** – Clipboard handling with explicit failure fallback.
- **Blob lifecycle** – Browser-only downloads and delayed URL revocation.
- **MediaQueryList** – Theme and navigation respond to system/viewport changes.
- **WCAG relative luminance** – Numerical contrast verification, not visual guesswork.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="phonetic-reference"></a>
## ⌨️ Phonetic Quick Reference

| Input | Bangla / behavior |
|---|---|
| `o`, `O`, `w` | অ, ও |
| `ko`, `kO` | ক, কো |
| `a / aa`, `i`, `I / ee`, `u`, `U` | আ, ই, ঈ, উ, ঊ; kar after consonants |
| `e`, `oi`, `ou`, `rri` | এ, ঐ, ঔ, ঋ |
| `c`, `ch / chh` | চ, ছ |
| `kh`, `gh`, `jh`, `th`, `dh`, `ph`, `bh` | খ, ঘ, ঝ, থ, ধ, ফ, ভ |
| `T / Th`, `D / Dh`, `N` | ট / ঠ, ড / ঢ, ণ |
| `sh`, `Sh / S` | শ, ষ |
| `R` | ড় |
| `rr` | র + হসন্ত (রেফ/রহসন্ত) |
| `Rh / rh` | ঢ় |
| `Ng / NG`, `NY / ny`, `ng` | ঙ, ঞ, ং |
| `H`, `^` | ঃ, ঁ |
| `y` | য় normally; য-ফলা after a pending consonant |
| `kkh / kSh / ksh`, `gg` | ক্ষ, জ্ঞ |
| Backtick | Explicit হসন্ত; `t` followed by backtick gives ৎ |
| `PH` (capitals only) | পিএইচ (`ph` alone is ফ) |
| `.` (period) | । (দাঁড়ি); preserved in decimal numbers (e.g. `123.45`) and abbreviations (e.g. `Dr.`) |
| `0123456789` | ০১২৩৪৫৬৭৮৯ with Bangla digits enabled |

Click any output word to correct it. The output is read-only by default; word-level editing happens in the suggestion popover.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="local-storage"></a>
## 💾 Privacy & Local Storage

No text is sent to a transliteration API. There is no server-side persistence, Table API, D1 database, analytics, or cross-device sync.

| Key | Structure |
|---|---|
| `bornotoron.theme` | Raw `light` / `dark` string |
| `bornotoron.digits` | JSON boolean |
| `bornotoron.personal` | `{ lowercaseBanglish: banglaSpelling }` |
| `bornotoron.draft` | `{ input, choices: [{ index, raw, text }] }` |
| `bornotoron.history` | Up to 10 `{ input, output, choices, digits, time }` records |

- History saves after **1.8 seconds** of inactivity and on copy/download. The untouched demo is not saved on initial load.
- Exact word snapshots restore earlier choices even after learned preferences change.
- Identical conversions are deduplicated. Text over **50,000 input characters** is editable/exportable but excluded from history to bound storage use; draft storage is still attempted.
- Personal corrections are limited to 100 characters each; initialization accepts up to 3,000 valid learned entries.
- Storage errors do not break conversion. Private mode, browser quota, and file origins may prevent persistence.
- Local data is **not encrypted**. Use **Privacy & Local Data** to clear history, forget corrections, or delete all app data after confirmation.
- The service worker caches the static app shell plus the optional Google webfonts at runtime. Drafts, history, learned spellings, and editor text are never placed in any cache.
- Issue reports contain only the description you type and a timestamp when downloaded. They can be copied or prefilled into GitHub; editor text and history are never included.

**External resources:** the app optionally requests Google Fonts from `fonts.googleapis.com` and `fonts.gstatic.com`. README badges separately use Shields.io; they are not part of the application. README divider graphics separately use capsule-render.vercel.app; they are not loaded by the application. Font requests do not contain your editor text.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="tests"></a>
## 🧪 Tests & Accessibility

Open **`tests.html`** to run the browser suite.

### What's covered

- Dictionary entries, case behavior, homophones, and protected fallback regressions.
- Vowels, kar, aspirates, conjuncts, special signs, digits, whitespace, emoji, and existing Bangla.
- Override precedence, cache invalidation, stable token IDs and a **57,500-character** conversion plus append.
- Real UI typing, word choices, learned spellings, history, guide tabs, copy state, download contents and reload persistence.
- Download menu with image, PDF and text choices; the PDF blob is checked for the `%PDF-1.4` header, `application/pdf` type, A4 MediaBox, an embedded page image (`/DCTDecode`) and the `%%EOF` terminator.
- Exact light accent, GitHub-dark card/button colors, theme icons, footer/title content.
- Alpha and green-mark checks for the transparent PNG and SVG logos plus the vector favicon (rounded tile with transparent corners), no white logo tile in the header, and the revised interface copy.
- Arrow clearance on desktop, mobile, and after resizing the input; the new default sentence.
- Hamburger open/close, inert closed content, theme switch inside the menu, Escape focus restoration, outside press, link selection, and desktop breakpoint recovery.
- Issue dialog copy/download and GitHub prefill without editor text or history leakage.
- PWA manifest, icon paths, service-worker registration, offline app-shell cache, and stale-cache cleanup.
- Compatibility: the same suite passes with `PointerEvent`, `inert`, `showModal`/`close`, `replaceChildren`, `Intl.Segmenter`, `flatMap` and `Object.hasOwn` removed before scripts run, exercising every fallback path.

Clipboard transport is stubbed for the automated UI check. Real permissions, the fallback copy path, native downloads, and assistive technology still deserve testing on supported devices.

> **Run tests with other Bornotoron tabs closed.** The runner temporarily backs up the five storage keys, tests against clean values, and restores your data. Let it finish. On `file://`, engine/contrast checks run, but same-origin iframe UI and PWA tests are skipped.

Visual QA checked the **real page** at desktop (1280px) and phone (390px) widths in both themes, including the arrow's clearance from the editor cards. Hamburger opening, keyboard behavior, link selection, and responsive state are covered by the real-UI regression suite. Temporary preview helpers were removed after review.

### Verified contrast pairs

| Pair | Contrast |
|---|:---:|
| `#04684c` / silver background | **5.94:1** |
| `#04684c` / output panel | **5.70:1** |
| `#04684c` / light surface | **6.61:1** |
| White / primary green button | **6.80:1** |
| Light muted text / output panel | **5.09:1** |
| Dark accent / dark card | **8.64:1** |
| Dark muted text / dark card | **7.88:1** |
| Dark accent / neutral button | **7.60:1** |

All listed pairs meet WCAG AA for normal text. This is not a claim of a third-party accessibility certification.

---

<a id="deployment"></a>
## 🌐 Routes & Deployment

### Functional entry points

| Path | Function |
|---|---|
| `/` or `/index.html` | Main app; no query parameters required |
| `/index.html#writing-workspace` | Editor |
| `/index.html#cheat-sheet` | Opens the guide |
| `/index.html#recent-history` | Opens history |
| `/index.html#navigation` | Opens the hamburger at mobile widths |
| `/tests.html` | Regression suite and banner preview |
| `/sw.js` | Service worker and offline app-shell cache |
| `/Assets/Banner/Bornotoron-Banner.png` | Standalone 3:1 PNG banner |
| `/Assets/Logos/Bornotoron-Logo.svg` | Transparent vector brand logo (header) |
| `/Assets/Logos/Bornotoron-Logo.png` | Transparent PNG brand artwork (PNG/PDF exports) |
| `/Assets/Icons/Bornotoron-Favicon-SVG.svg` | Primary vector SVG favicon (no embedded raster) |
| `/Assets/Icons/Favicon.ico` | Legacy browser favicon (16×16, 32×32, 48×48) |
| `/Assets/Icons/Favicon-96x96.png` | Android/Chrome favicon |
| `/Assets/Icons/Apple_Touch_Icon.png` | iOS home screen icon (180×180) |
| `/Assets/Icons/Web_App_Manifest-192x192.png` | PWA icon (192×192) |
| `/Assets/Icons/Web_App_Manifest-512x512.png` | PWA icon (512×512) |
| `/Assets/Icons/Web_App_Manifest-Maskable-512x512.png` | Maskable Android adaptive icon (512×512) |
| `/Assets/Icons/site.webmanifest` | PWA manifest |

Privacy, About, and Report an Issue are in-page dialogs. Navbar, mobile-menu, footer, and About GitHub links open the actual repository in a new tab with `noopener noreferrer`. The report dialog can copy or download a prepared report and can prefill GitHub's new-issue page when the URL length allows. Editor text and history are never included. Final submission happens on GitHub, not silently inside this app.

### Public URLs

- **Production:** https://bornotoron.vercel.app
- **GitHub repository:** https://github.com/TajkirHossen-14/Bornotoron
- **Issue tracker:** https://github.com/TajkirHossen-14/Bornotoron/issues
- **New issue:** https://github.com/TajkirHossen-14/Bornotoron/issues/new (GitHub sign-in and repository permissions may apply).
- **Application API endpoints:** None.

### Static hosting

| Platform | Configuration |
|---|---|
| **Vercel** | Static/Other preset, no build command; output directory `.` (current: https://bornotoron.vercel.app) |
| **Netlify** | No build command; publish directory `.` |
| **GitHub Pages** | Deployment branch, source `/ (root)` |

Relative paths support repository subdirectories. No rewrite rules are needed. The app needs `index.html`, `style.css`, `sw.js`, its four primary JavaScript files, and the PNG/icon assets in `Assets/Logos/` and `Assets/Icons/`, plus `Assets/Icons/site.webmanifest`. The regression runner (`tests.html` and `js/tests.js`) may be excluded from a production upload.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="roadmap"></a>
## 🗺️ Known Limits & Next Steps

### Not implemented / intentionally limited

- Full official Avro compatibility or a complete linguistic dictionary.
- Automatic contextual disambiguation, AI translation, reverse transliteration, or speech input.
- Rich-text output editing; corrections are word-level.
- Cloud accounts, collaboration, encrypted local data, or cross-device sync.
- Bundled webfonts. The app shell and the optional Google webfonts are cached after the first online visit, so offline keeps the Bangla typography; before a font is cached (or if it is blocked) installed system fonts are the fallback.
- Selectable text in the PDF. Bangla conjuncts are shaped by the browser's text engine, so each A4 page is embedded as a 150 DPI image to keep every যুক্তবর্ণ and কার exact; the PDF is print- and share-ready, but its text cannot be selected or searched. Very long texts stop at 80 pages with an ellipsis; use the `.txt` download for the complete plain text.
- Direct authenticated issue submission inside the app. Reports can be copied, downloaded, or prefilled into GitHub; final submission happens on GitHub.
- ES5-only browsers such as IE11. The scripts use `const`/`let`, arrow functions, classes and `async`/`await` without a transpiler; the practical floor is Chrome/Edge 55+, Firefox 52+, Safari 10.1+ / iOS 10.3+ (see [Browser Support](#browser-support)).
- Older-engine polish: on those engines smooth scrolling and collapsible animations become instant, `scroll-padding-top` is ignored before Safari 14.1, and `:focus-visible` rings use the browser default. Dialogs, menus, offline caching and conversion behave the same.

### Recommended development

1. Review spellings and ambiguities with a native Bangla editor; automated consistency tests are not independent linguistic proof.
2. Expand tested contextual rules and inflection coverage.
3. Test clipboard, downloads, IME input and screen readers across the supported browser/device matrix.
4. Keep the production URL documented and confirm the repository's Issues feature remains enabled.
5. Add versioned learned-dictionary import/export and storage migrations if needed.
6. Consider licensed local fonts if you want guaranteed offline typography without a first online visit; the service worker already caches the app shell and webfonts after the first load.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="contributing"></a>
## 🤝🏼 Contributing

Have a better spelling, a reproducible bug, or an accessibility improvement?

1. Run the regression suite before making changes.
2. Keep spelling data in `dictionary.js` and phonetic data in `rules.js`.
3. Add regression cases for new behavior; never silently override a protected default word.
4. Keep dark surfaces free of green tint and verify both themes at mobile and desktop widths.
5. Include a short explanation and test results when sharing a proposed patch with the maintainer.

Visit the [repository](https://github.com/TajkirHossen-14/Bornotoron) to propose a patch, or [open an issue](https://github.com/TajkirHossen-14/Bornotoron/issues/new) with reproduction steps. The footer's **Report an Issue** dialog also offers a local report download; the app itself does not upload your data.

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>


<a id="license"></a>
## 📜 License

This project is licensed under the [MIT License](LICENSE).

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&color=04684c&height=2&section=header"/>

<a id="support"></a>
## ⭐ Support

If Bornotoron helps you write more naturally, share it, send useful spelling or usability feedback, and consider giving the [repository](https://github.com/TajkirHossen-14/Bornotoron) a star ⭐.

<br>

<div align="center">

**বাংলিশ থেকে বাংলা অক্ষরে – আপনার কথা, আরও সহজে।**

</div>
