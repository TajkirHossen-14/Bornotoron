# Bornotoron – browser extension store listing

Version: **1.0.0**
Packages: `bornotoron-chromium-1.0.0.zip` (Edge, Opera, Chrome, Brave) and `bornotoron-firefox-1.0.0.zip` (Firefox).

## Store copy

### Name

Bornotoron - Banglish to Bangla

### Short description (English)

Type in Banglish, get Bangla instantly. Your text stays in your browser.

### Short description (Bangla)

Banglish-এ লিখুন, সঙ্গে সঙ্গে বাংলায় পান। আপনার লেখা আপনার ব্রাউজারেই থাকে।

### Long description (English)

Bornotoron is a private Banglish-to-Bangla phonetic writer for your browser. Click the toolbar icon, type Banglish in the popup, and read Bangla at once. Open the full page when you want downloads, history, themes, and the built-in spelling guide.

- Live conversion as you type, with Bangla digits and an optional Bangla number toggle.
- Dotted words show alternatives. Choose the spelling you mean, or save your own correction for later.
- Copy with one click or Ctrl/Cmd + Enter. The popup and the full page share the same draft, history, learned spellings, and theme.
- Download the result as a PNG card, an A4 PDF, or a UTF-8 text file from the full page.
- No accounts, no ads, no analytics, and no permissions. All conversion happens on your device; the text you type is never sent to a server.
- Open source under the MIT License.

The popup opens with a short example, "Ami banglay likhchi" → "আমি বাংলায় লিখছি". It is not saved as a draft until you edit it.

### Long description (Bangla)

বর্ণতরণ একটি ব্যক্তিগত Banglish-থেকে-বাংলা ফোনেটিক লেখার এক্সটেনশন। টুলবারের আইকনে ক্লিক করে পপআপে Banglish লিখুন, সঙ্গে সঙ্গে বাংলা পড়ুন। ডাউনলোড, ইতিহাস, থিম ও বানানের সহায়িকা দরকার হলে পুরো পেজ খুলুন।

- টাইপ করার সঙ্গে সঙ্গে লাইভ কনভার্শন; বাংলা সংখ্যা চালু বা বন্ধ করার সুবিধা।
- বিন্দু দেওয়া শব্দে বিকল্প বানান দেখা যায়। পছন্দের বানান বেছে নিন, অথবা নিজের বানান পরে ব্যবহারের জন্য শিখিয়ে রাখুন।
- এক ক্লিকে বা Ctrl/Cmd + Enter দিয়ে কপি করুন। পপআপ ও পুরো পেজ একই খসড়া, ইতিহাস, শেখা বানান ও থিম ব্যবহার করে।
- পুরো পেজ থেকে ফলাফল PNG কার্ড, A4 PDF বা UTF-8 টেক্সট ফাইল হিসেবে ডাউনলোড করুন।
- কোনো অ্যাকাউন্ট, বিজ্ঞাপন, অ্যানালিটিকস বা অনুমতি নেই। সব কনভার্শন আপনার ডিভাইসেই হয়; আপনার লেখা কোনো সার্ভারে পাঠানো হয় না।
- MIT লাইসেন্সের অধীনে ওপেন সোর্স।

নতুন পপআপে একটি ছোট উদাহরণ দেখা যায়: "Ami banglay likhchi" → "আমি বাংলায় লিখছি"। আপনি এডিট না করলে এটি খসড়া হিসেবে সেভ হয় না।

### Single purpose statement (English)

Convert Banglish (Latin-script Bangla) text into Bangla Unicode as you type, privately in the browser.

### Single purpose statement (Bangla)

ব্রাউজারের ভেতরে Banglish (ল্যাটিন হরফে লেখা বাংলা) লেখাকে টাইপের সঙ্গে সঙ্গে বাংলা ইউনিকোডে রূপান্তর করা।

### Category

- Microsoft Edge Add-ons: **Productivity**
- Firefox Add-ons (AMO): **Language Support** (up to 2 categories allowed; use only this one)
- Opera add-ons: **Productivity**

### Links

- Privacy policy: https://github.com/TajkirHossen-14/Bornotoron/blob/Main/PRIVACY.md
- Website: https://bornotoron.vercel.app
- Repository: https://github.com/TajkirHossen-14/Bornotoron
- Support / issues: https://github.com/TajkirHossen-14/Bornotoron/issues
- License: MIT (`LICENSE`)

### Permissions and data

- Permissions: **none**
- Host permissions: **none**
- Remote code: **no**
- Data collection: **none** (no accounts, analytics, ads, cookies, or tracking; editor text, drafts, and history stay in local browser storage)
- External requests: the pages request Google Fonts CSS and font files from `fonts.googleapis.com` and `fonts.gstatic.com`. The request sends the browser's IP address and basic HTTP details to Google, never the editor text. If offline, system fonts are used.

### Search terms (optional, Edge: up to 7 terms, 21 words total, 30 characters each)

`banglish`, `bangla typing`, `bangla keyboard`, `bornotoron`, `transliteration`, `avro`, `bangla`

### Notes for reviewers (all stores)

- No permission or host permission is requested. The popup only stores local data (`bornotoron.*` keys in `localStorage`).
- No remote code is loaded or executed. All JavaScript is inside the package. Google Fonts supplies CSS and font files only; conversion works without it.
- The popup works offline after install because the rules, dictionary, and engine are bundled.
- The default popup example is not saved as a draft until the user edits it.
- Full app: open the popup, then click the top-right full-page button.

## Assets

All screenshots are real captures of the built extension (extension full page) in Chromium, not mockups. They are checked into `store-assets/`.

| File | Size | Use |
|---|---|---|
| `store-assets/light-1280x800.png` | 1280×800 | Edge, Firefox (light) |
| `store-assets/dark-1280x800.png` | 1280×800 | Edge, Firefox (dark) |
| `store-assets/light-612x408.png` | 612×408 | Opera (light) |
| `store-assets/dark-612x408.png` | 612×408 | Opera (dark) |
| `store-assets/icon-300x300.png` | 300×300 | Edge extension logo |
| `store-assets/popup-light.png` | 760×1120 | README popup image (light); not for stores |
| `store-assets/popup-dark.png` | 760×1120 | README popup image (dark); not for stores |

## Upload checklist – Microsoft Edge Add-ons

Official docs checked (December 2026):
- Publish a Microsoft Edge extension: https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/publish-extension
- Register as a Microsoft Edge extension developer: https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/create-dev-account

- [ ] Sign in to Partner Center with a Microsoft account and register for the Microsoft Edge program. Open the Edge workspace → **Create new extension**.
- [ ] Upload `bornotoron-chromium-1.0.0.zip` and fix any package validation error.
- [ ] **Availability**: choose Public and the markets.
- [ ] **Properties**: Category = Productivity; add the website or support URL if wanted.
- [ ] **Privacy** page:
  - [ ] Single Purpose text (use the statement above).
  - [ ] Permission justification: the manifest has no permissions, so no justification is needed. Remove any permission the form lists only if it is not in the manifest.
  - [ ] Remote code: choose **No, I am not using remote code** (Manifest V3 does not allow remote code).
  - [ ] Data usage: declare no collected user data and certify the statements. Disclose the Google Fonts request in the notes/privacy policy.
  - [ ] Privacy Policy URL: use the GitHub `PRIVACY.md` link above. The docs require a privacy policy URL if the extension collects or transmits personal information; we provide it for transparency and it describes the Google Fonts request.
- [ ] **Store listing (for each language)**:
  - [ ] Extension name comes from the manifest: `Bornotoron - Banglish to Bangla`.
  - [ ] Short description comes from the manifest `description` field: `Type in Banglish, get Bangla instantly. Your text stays in your browser.`
  - [ ] Description: 250–10,000 characters. Paste the long description above.
  - [ ] Extension logo: required, 1:1, recommended 300×300 (minimum 128×128). Upload `store-assets/icon-300x300.png`.
  - [ ] Screenshots: optional, up to 6; sizes must be **640×480 or 1280×800**. Upload `store-assets/light-1280x800.png` and `store-assets/dark-1280x800.png`.
  - [ ] Optional promo tiles: small 440×280, large 1400×560.
  - [ ] Search terms: up to 7 terms, up to 21 words total, 30 characters per term.
- [ ] **Notes for certification**: mention no permissions, no remote code, local-only conversion, and that the Google Fonts request contains no user text.
- [ ] Submit. Certification can take **up to 7 business days** per the official docs. The extension appears in the store after it passes.
- [ ] After approval, add the Edge listing URL to `README.md` and `README.bn.md`.

## Upload checklist – Firefox Add-ons (AMO)

Official docs checked (December 2026):
- Submitting an add-on: https://extensionworkshop.com/documentation/publish/submitting-an-add-on/
- Add-on policies: https://extensionworkshop.com/documentation/publish/add-on-policies/
- Create an appealing listing: https://extensionworkshop.com/documentation/develop/create-an-appealing-listing/
- `browser_specific_settings` (including `data_collection_permissions`): https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings

- [ ] Sign in to AMO with a Mozilla Account (or register) → Add-ons Developer Hub → **Submit a New Add-on** → **On this site**.
- [ ] Upload `bornotoron-firefox-1.0.0.zip`. The AMO file limit is 200 MB; this package is under 1 MB. Fix any validator error or warning. (`web-ext lint` reported 0 errors, 0 warnings, 0 notices for this package.)
- [ ] Compatible platforms: select Firefox desktop. Add Firefox for Android only after a real Android test.
- [ ] Source code submission: **not needed** — the JavaScript is plain, unminified, and unobfuscated. If asked, link the public repository.
- [ ] **Describe Add-on**:
  - [ ] Name: `Bornotoron - Banglish to Bangla`; edit the Add-on URL if desired.
  - [ ] Summary: limit is 250 characters. Use the short description above.
  - [ ] Description: paste the long description above.
  - [ ] Categories: up to 2. Choose **Language Support** only.
  - [ ] Support email and support website (use the GitHub Issues URL; add a contact email if the form requires one).
  - [ ] License: select **MIT**.
  - [ ] Privacy policy: check the box and enter the GitHub `PRIVACY.md` URL. AMO requires a privacy policy if data is transmitted from the user's device; ours also covers the Google Fonts request.
  - [ ] Notes for reviewers: no permissions, no remote code, Google Fonts request only loads fonts and carries no user text, and offline conversion works.
- [ ] Check the manifest: `browser_specific_settings.gecko.id` is `bornotoron@tajkirhossen`, and `data_collection_permissions.required` is `["none"]`. Mozilla requires `data_collection_permissions` in `browser_specific_settings` for new AMO submissions (since November 3, 2025).
- [ ] Submit Version. AMO may publish the add-on and review it afterward; the official docs state no fixed review time. Check the confirmation email and the developer hub for review status.
- [ ] After approval, add the Firefox listing URL to `README.md` and `README.bn.md`.

## Upload checklist – Opera add-ons

Official docs checked (December 2026):
- Publishing guidelines: https://help.opera.com/en/extensions/publishing-guidelines/
- Acceptance criteria: https://help.opera.com/en/extensions/acceptance-criteria/
- Developer portal / upload form: https://addons.opera.com/developer/ and https://addons.opera.com/developer/upload/

- [ ] Sign in at the Opera extensions developer portal and open the **Upload Extensions** form.
- [ ] Upload `bornotoron-chromium-1.0.0.zip`. Name and version come from the manifest (`1.0.0`: one to four dot-separated integers, valid).
- [ ] Category: **Productivity** (from Opera's category list).
- [ ] License: choose **MIT**. Opera's docs state that without your own EULA, content is licensed under CC BY-NC-ND 4.0.
- [ ] Summary: one clear sentence (use the short description above).
- [ ] Description: paste the long description above.
- [ ] Screenshots: **612×408 preferred**, maximum 800×600, white background recommended, show the extension in action and its place in the browser UI. Upload `store-assets/light-612x408.png` (light is the better match for Opera's white-background guidance) and `store-assets/dark-612x408.png`.
- [ ] Icon: the manifest includes 16/32/48/128 icons; upload `store-assets/icon-300x300.png` (or the 128 icon) if the form asks for a larger icon.
- [ ] Acceptance criteria check for this package:
  - [ ] Manifest values are valid (MV3, no permissions, no host permissions).
  - [ ] No external JavaScript; all JS is inside the package (Google Fonts supplies CSS/fonts only).
  - [ ] Code is readable: no obfuscation or minification.
  - [ ] No unused files; no redundant permissions or manifest entries.
  - [ ] Popup fits its size with no horizontal scrolling.
  - [ ] No private data is sent to an external store or server.
- [ ] Submit for review. Opera moderators test the extension against the acceptance criteria; no fixed review time is stated in the official docs. Track the status on the Submitted extensions page.
- [ ] After approval, add the Opera listing URL to `README.md` and `README.bn.md`.
