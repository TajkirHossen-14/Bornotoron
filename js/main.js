/* Bornotoron UI. DOM is built with textContent/createElement (never user HTML).
 * All persistence is local, optional and quota/error tolerant. No network API. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  // MediaQueryList.addEventListener exists from Safari 14; older Safari only has addListener.
  const onMediaChange = (mql, handler) => {
    if (typeof mql.addEventListener === 'function') mql.addEventListener('change', handler);
    else if (typeof mql.addListener === 'function') mql.addListener(handler);
  };
  // Pointer Events start at Safari 13 / iOS 13. Older engines use mouse + touch events.
  const hasPointerEvents = typeof window.PointerEvent === 'function';
  const onPress = (target, handler) => {
    if (hasPointerEvents) target.addEventListener('pointerdown', handler);
    else {
      target.addEventListener('mousedown', handler);
      target.addEventListener('touchstart', handler, { passive: true });
    }
  };
  // replaceChildren() needs Chrome 86 / Safari 14 / Firefox 78; this works everywhere.
  const clearChildren = element => { while (element.firstChild) element.removeChild(element.firstChild); };
  // `inert` is native from Chrome 102, Firefox 112 and Safari 15.5. Older engines get
  // the attribute plus a focus/click guard so collapsed or hidden controls stay unusable.
  const nativeInert = 'inert' in HTMLElement.prototype;
  const setInert = (element, value) => {
    if (nativeInert) { element.inert = value; return; }
    if (value) element.setAttribute('inert', ''); else element.removeAttribute('inert');
  };
  if (!nativeInert) {
    const inertHost = target => target && target.closest ? target.closest('[inert]') : null;
    document.addEventListener('focusin', event => {
      const host = inertHost(event.target);
      if (host) { if (typeof event.target.blur === 'function') event.target.blur(); }
    }, true);
    // Only real user clicks are blocked; native inert still lets scripts call
    // .click() on an inert node, and tests rely on that.
    document.addEventListener('click', event => {
      if (event.isTrusted && inertHost(event.target)) { event.preventDefault(); event.stopPropagation(); }
    }, true);
    document.addEventListener('keydown', event => {
      if (inertHost(event.target)) event.preventDefault();
    }, true);
  }
  // <dialog>.showModal() arrives in Chrome 37, Firefox 98 and Safari 15.4. On older
  // engines a small modal shim adds the same open/close, Escape, backdrop-click and
  // focus-trap behaviour so the Privacy, About and Report dialogs keep working.
  (function installDialogFallback() {
    const probe = document.createElement('dialog');
    if (probe && typeof probe.showModal === 'function') return;
    document.documentElement.classList.add('dialog-fallback');
    let openDialog = null, backdrop = null, lastFocus = null, previousOverflow = '';
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = root => Array.prototype.filter.call(root.querySelectorAll(focusableSelector), element => element.offsetWidth || element.offsetHeight || element.getClientRects().length);
    function closeDialog(dialog) {
      if (!dialog || !dialog.hasAttribute('open')) return;
      dialog.removeAttribute('open');
      dialog.removeAttribute('aria-modal');
      if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      openDialog = null;
      document.body.style.overflow = previousOverflow;
      const target = lastFocus; lastFocus = null;
      if (target && typeof target.focus === 'function' && document.contains(target)) target.focus({ preventScroll: true });
    }
    function openModal(dialog) {
      if (openDialog) closeDialog(openDialog);
      lastFocus = document.activeElement;
      previousOverflow = document.body.style.overflow;
      if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'dialog-fallback-backdrop';
        backdrop.addEventListener('click', () => closeDialog(openDialog));
      }
      dialog.setAttribute('open', '');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      document.body.appendChild(backdrop);
      document.body.style.overflow = 'hidden';
      openDialog = dialog;
      const target = focusables(dialog)[0] || dialog;
      if (target === dialog && !dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
      target.focus();
    }
    document.addEventListener('keydown', event => {
      if (!openDialog) return;
      if (event.key === 'Escape' || event.key === 'Esc') { event.preventDefault(); closeDialog(openDialog); return; }
      if (event.key !== 'Tab') return;
      const items = focusables(openDialog);
      if (!items.length) { event.preventDefault(); openDialog.focus(); return; }
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === openDialog)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    // <form method="dialog"> closes the dialog natively; reproduce that for the shim.
    document.addEventListener('submit', event => {
      const form = event.target;
      if (openDialog && form && form.getAttribute && form.getAttribute('method') === 'dialog' && openDialog.contains(form)) {
        event.preventDefault();
        closeDialog(openDialog);
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('dialog'), dialog => {
      dialog.showModal = function () { openModal(dialog); };
      dialog.close = function () { closeDialog(dialog); };
    });
  })();
  // Count words without \p{…} property escapes (ES2018) on older engines.
  const wordPattern = (() => {
    try { return new RegExp('[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N}]*', 'gu'); }
    catch (_) { return /[\u0980-\u09ffA-Za-z0-9][\u0980-\u09ffA-Za-z0-9\u200c\u200d]*/g; }
  })();
  // অক্ষর are the graphemes that carry a letter or a digit. Spaces, line breaks,
  // punctuation and emoji are visible characters but not letters, so the counter
  // leaves them out; the tooltip still reports the full visible total.
  const letterPattern = (() => {
    try { return new RegExp('[\\p{L}\\p{N}]', 'u'); }
    catch (_) { return /[\u0980-\u09ffA-Za-z0-9]/; }
  })();
  const letterPatternAll = (() => {
    try { return new RegExp('[\\p{L}\\p{M}\\p{N}]', 'gu'); }
    catch (_) { return /[\u0980-\u09ffA-Za-z0-9]/g; }
  })();
  // Flex gap needs Chrome 84 / Safari 14.1 / Firefox 63. When it is missing, a
  // .no-flex-gap class switches on margin fallbacks defined at the end of style.css.
  (function detectFlexGap() {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;display:flex;flex-direction:column;gap:1px;padding:0;border:0';
    probe.appendChild(document.createElement('div'));
    probe.appendChild(document.createElement('div'));
    document.body.appendChild(probe);
    const supported = probe.scrollHeight === 1;
    document.body.removeChild(probe);
    if (!supported) document.documentElement.classList.add('no-flex-gap');
  })();
  const input = $('banglish-input');
  const output = $('bangla-output');
  const popover = $('word-popover');
  let storageWarning = false, toastTimer, historyTimer, copyTimer, reportCopyTimer, renderFrame;
  let activeToken = null, activeAnchor = null, rememberValue = '', popoverTimer;
  let lastRendered = [], nodes = [], currentText = '', composing = false;
  let localDataDeleted = false;
  const storage = {
    get(key, fallback) {
      try { const value = localStorage.getItem('bornotoron.' + key); return value === null ? fallback : JSON.parse(value); }
      catch (_) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('bornotoron.' + key, JSON.stringify(value)); return true; }
      catch (_) {
        if (!storageWarning) { notify('Browser storage is unavailable or full. Your text still works; changes may not be saved.'); storageWarning = true; }
        return false;
      }
    }
  };
  const validPersonal = value => {
    const result = Object.create(null);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.entries(value).slice(0, 3000).forEach(([key, spelling]) => {
        if (/^[a-z^`]+$/.test(key) && typeof spelling === 'string' && spelling.length <= 100 && /[\u0980-\u09ff]/.test(spelling)) result[key] = spelling;
      });
    }
    return result;
  };
  let personal = validPersonal(storage.get('personal', {}));
  const engine = new window.BornotoronEngine(personal);
  let history = storage.get('history', []);
  if (!Array.isArray(history)) history = [];
  history = history.filter(item => item && typeof item.input === 'string' && typeof item.output === 'string' && Number.isFinite(item.time)).slice(0, 10);
  const digits = storage.get('digits', true);
  $('number-toggle').checked = typeof digits === 'boolean' ? digits : true;
  const draft = storage.get('draft', null);
  if (draft && typeof draft.input === 'string') input.value = draft.input;

  function notify(message) {
    clearTimeout(toastTimer);
    $('status-message').textContent = message;
    $('status-message').classList.add('is-visible');
    toastTimer = setTimeout(() => $('status-message').classList.remove('is-visible'), 3300);
  }

  // Patch only the changed token range. Unchanged suffix DOM and engine tokens
  // survive a middle edit; no full innerHTML rebuild on each keystroke.
  const cursor = document.createElement('span');
  cursor.className = 'output-cursor'; cursor.setAttribute('aria-hidden', 'true');
  output.append(cursor);
  function makeNode(token) {
    if (!token.isWord) return document.createTextNode(token.text);
    const node = document.createElement('button');
    node.type = 'button';
    node.dataset.token = String(token.id);
    node.className = 'output-word fresh';
    node.classList.toggle('ambiguous', token.source === 'ambiguous');
    node.classList.toggle('personal', token.source === 'personal');
    node.textContent = token.text;
    node.setAttribute('aria-label', `${token.text} — ${token.options ? 'বিকল্প বানান দেখুন' : 'বানান সংশোধন করুন'}`);
    node.setAttribute('aria-haspopup', 'dialog');
    node.addEventListener('animationend', () => node.classList.remove('fresh'), { once: true });
    return node;
  }
  function renderOutput() {
    const tokens = engine.tokens;
    let prefix = 0, suffix = 0;
    const same = (a, b) => a && b && a.id === b.id && a.text === b.text;
    while (prefix < tokens.length && same(lastRendered[prefix], tokens[prefix])) prefix++;
    while (suffix < tokens.length - prefix && suffix < lastRendered.length - prefix &&
      same(lastRendered[lastRendered.length - 1 - suffix], tokens[tokens.length - 1 - suffix])) suffix++;
    const end = nodes.length - suffix;
    for (let i = prefix; i < end; i++) nodes[i].remove();
    const replacement = tokens.slice(prefix, tokens.length - suffix).map(makeNode);
    const fragment = document.createDocumentFragment();
    replacement.forEach(node => fragment.append(node));
    output.insertBefore(fragment, suffix ? nodes[end] : cursor);
    nodes = nodes.slice(0, prefix).concat(replacement, nodes.slice(end));
    lastRendered = tokens.map(({ id, text }) => ({ id, text }));
    currentText = engine.text();
    cursor.hidden = !currentText;
    $('output-placeholder').hidden = !!currentText;
    updateCounts();
    $('copy-button').disabled = !currentText;
    $('download-button').disabled = !currentText;
    $('clear-button').disabled = !input.value;
  }
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('bn', { granularity: 'grapheme' }) : null;
  // One pass over the text: `letters` counts letter/digit graphemes (অক্ষর) and
  // `visible` counts every grapheme, spaces and punctuation included.
  function countCharacters(text) {
    if (!segmenter) {
      return { visible: Array.from(text).length, letters: (text.match(letterPatternAll) || []).length };
    }
    let visible = 0, letters = 0;
    const parts = segmenter.segment(text);
    for (const part of parts) {
      visible++;
      if (letterPattern.test(part.segment)) letters++;
    }
    return { visible, letters };
  }
  function updateCounts() {
    const counts = countCharacters(currentText);
    const words = (currentText.match(wordPattern) || []).length;
    const format = n => n.toLocaleString('bn-BD');
    const counter = $('output-counter');
    counter.textContent = `${format(counts.letters)} অক্ষর · ${format(words)} শব্দ`;
    counter.title = counts.visible === counts.letters ? '' : `স্পেস ও যতিচিহ্নসহ মোট ${format(counts.visible)}`;
  }
  function convert() {
    engine.convert(input.value, $('number-toggle').checked);
    renderOutput();
  }
  function choices(all = false) {
    const list = [];
    engine.tokens.forEach((token, index) => {
      if (token.isWord && (all || token.text !== engine.resolve(token.raw).text)) list.push({ index, raw: token.raw, text: token.text });
    });
    return list;
  }
  function restoreChoices(saved) {
    if (!Array.isArray(saved)) return;
    saved.forEach(choice => {
      const token = choice && engine.tokens[choice.index];
      if (token && token.isWord && token.raw === choice.raw && typeof choice.text === 'string' && choice.text.length <= 100) engine.choose(token.id, choice.text);
    });
    renderOutput();
  }
  function saveDraft() {
    if (localDataDeleted) return;
    storage.set('draft', { input: input.value, choices: choices() });
  }
  function saveHistory() {
    clearTimeout(historyTimer);
    if (localDataDeleted || !input.value.trim() || !currentText.trim()) return;
    // Bound history storage, not editing: long documents remain fully usable.
    if (input.value.length > 50000) { saveDraft(); return; }
    const entry = { input: input.value, output: currentText, choices: choices(true), digits: $('number-toggle').checked, time: Date.now() };
    history = history.filter(item => item.input !== entry.input || item.output !== entry.output);
    history.unshift(entry); history = history.slice(0, 10);
    storage.set('history', history);
    saveDraft(); renderHistory();
  }
  function edited() {
    localDataDeleted = false;
    // Save the draft at once, so the extension popup opened next reads the latest text.
    saveDraft();
    clearTimeout(historyTimer);
    historyTimer = setTimeout(saveHistory, 1800);
  }
  // Tapping the Banglish card scrolls the workspace heading back under the sticky
  // header with a small gap, so the context is never cut off while writing.
  const workspaceHeading = document.querySelector('.workspace-heading');
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let alignTimer = 0;
  const HEADING_GAP = 28;
  let alignUntil = 0;
  let programmaticFocus = false;
  function runHeadingAlign() {
    if (!workspaceHeading || document.documentElement.classList.contains('focus-mode')) return;
    const offset = $('site-header').getBoundingClientRect().height + HEADING_GAP;
    const top = workspaceHeading.getBoundingClientRect().top;
    // Only skip when the heading already sits in its spot under the header.
    if (Math.abs(top - offset) <= 2) return;
    const target = Math.max(0, Math.round(scrollY + top - offset));
    if (Math.abs(scrollY - target) <= 2) return;
    // ScrollToOptions is unsupported on older engines; fall back to plain coordinates.
    if ('scrollBehavior' in document.documentElement.style) window.scrollTo({ top: target, behavior: calmMotion.matches ? 'auto' : 'smooth' });
    else window.scrollTo(0, target);
  }
  function alignWorkspaceHeading() {
    if (!workspaceHeading) return;
    clearTimeout(alignTimer);
    requestAnimationFrame(runHeadingAlign);
    // Mobile keyboards open a moment after focus and move the page again.
    alignUntil = Date.now() + 1200;
    alignTimer = setTimeout(runHeadingAlign, 320);
  }
  // Realign when the visible viewport changes (keyboard opens), but only right
  // after a tap or focus. A later manual scroll is never pulled back.
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      if (document.activeElement !== input || Date.now() > alignUntil) return;
      clearTimeout(alignTimer);
      alignTimer = setTimeout(() => requestAnimationFrame(runHeadingAlign), 60);
    });
  }
  // Focus from Clear, examples or history must not scroll the page on its own.
  function focusInput(options) {
    programmaticFocus = true;
    try { input.focus(options); } finally { programmaticFocus = false; }
  }
  input.addEventListener('focus', () => {
    if (!programmaticFocus) alignWorkspaceHeading();
  });
  const inputCard = document.querySelector('.input-card');
  if (inputCard) inputCard.addEventListener('click', event => {
    if (event.target.closest('button')) return;
    if (!event.target.matches('textarea')) focusInput({ preventScroll: true });
    alignWorkspaceHeading();
  });
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; convert(); edited(); });
  input.addEventListener('input', () => {
    if (composing) return;
    closePopover(false);
    cancelAnimationFrame(renderFrame);
    renderFrame = requestAnimationFrame(() => { convert(); edited(); });
  });
  $('number-toggle').addEventListener('change', () => {
    closePopover(false);
    const savedChoices = choices();
    storage.set('digits', $('number-toggle').checked);
    convert(); restoreChoices(savedChoices); edited();
  });
  $('clear-button').addEventListener('click', () => {
    clearTimeout(historyTimer); cancelAnimationFrame(renderFrame);
    closePopover(false); input.value = ''; convert();
    localDataDeleted = false; saveDraft(); focusInput({ preventScroll: true }); notify('A fresh page. লিখুন আপনার মনের কথা।');
  });
  document.querySelectorAll('[data-example]').forEach(button => button.addEventListener('click', () => {
    if (input.value.trim() && input.value !== button.dataset.example) saveHistory();
    input.value = button.dataset.example; closePopover(false); convert(); edited();
    focusInput({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length);
  }));

  async function writeClipboard(value) {
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Use local fallback');
      await navigator.clipboard.writeText(value);
      return true;
    } catch (_) {
      // file:// and browsers with clipboard permission disabled.
      const temp = document.createElement('textarea');
      temp.value = value; temp.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.append(temp); temp.focus(); temp.select();
      let success = false;
      try { success = document.execCommand('copy'); } catch (_) { /* caller offers manual selection */ }
      temp.remove();
      return success;
    }
  }
  async function copyText() {
    // Flush any queued typing before exporting.
    cancelAnimationFrame(renderFrame); convert();
    if (!currentText) return;
    if (await writeClipboard(currentText)) copied();
    else {
      const range = document.createRange(); range.selectNodeContents(output);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      notify('Text selected. Press Ctrl/Cmd+C, or use your device’s Copy command.');
    }
  }
  function copied() {
    clearTimeout(copyTimer);
    const button = $('copy-button');
    button.classList.add('copied'); button.querySelector('use').setAttribute('href', '#i-check');
    button.querySelector('span').textContent = 'কপি হয়েছে';
    notify('Copied! বাংলা এখন আপনার ক্লিপবোর্ডে।'); saveHistory();
    copyTimer = setTimeout(() => {
      button.classList.remove('copied'); button.querySelector('use').setAttribute('href', '#i-copy');
      button.querySelector('span').textContent = 'কপি করুন';
    }, 1500);
  }
  $('copy-button').addEventListener('click', copyText);
  input.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); copyText(); }
  });
  // One download button opens a small menu: PNG image or .txt file.
  const downloadButton = $('download-button');
  const downloadMenu = $('download-menu');
  function positionDownloadMenu() {
    const bounds = downloadButton.getBoundingClientRect();
    const rect = downloadMenu.getBoundingClientRect();
    const left = Math.max(12, Math.min(bounds.right - rect.width, innerWidth - rect.width - 12));
    const above = bounds.top - rect.height - 8;
    const top = above >= 12 ? above : Math.min(innerHeight - rect.height - 12, bounds.bottom + 8);
    downloadMenu.style.left = `${left}px`; downloadMenu.style.top = `${top}px`;
  }
  function openDownloadMenu() {
    if (downloadButton.disabled) return;
    closePopover(false);
    downloadButton.setAttribute('aria-expanded', 'true');
    downloadMenu.hidden = false;
    positionDownloadMenu();
    requestAnimationFrame(() => downloadMenu.classList.add('is-visible'));
    const first = downloadMenu.querySelector('.download-option');
    if (first) first.focus({ preventScroll: true });
  }
  function closeDownloadMenu(returnFocus = false) {
    if (downloadMenu.hidden) return;
    downloadMenu.classList.remove('is-visible');
    downloadButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) downloadButton.focus({ preventScroll: true });
    setTimeout(() => {
      if (downloadButton.getAttribute('aria-expanded') !== 'true') downloadMenu.hidden = true;
    }, 140);
  }
  downloadButton.addEventListener('click', () => {
    if (downloadButton.getAttribute('aria-expanded') === 'true') closeDownloadMenu(true);
    else openDownloadMenu();
  });
  downloadMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeDownloadMenu(true); return; }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = Array.from(downloadMenu.querySelectorAll('.download-option'));
    const next = (items.indexOf(document.activeElement) + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next].focus({ preventScroll: true });
  });
  addEventListener('resize', () => closeDownloadMenu());
  addEventListener('scroll', () => closeDownloadMenu(), { capture: true, passive: true });
  function downloadTextFile() {
    cancelAnimationFrame(renderFrame); convert();
    if (!currentText) return;
    // UTF-8 Blob + BOM works in older desktop text editors. No server involved.
    const url = URL.createObjectURL(new Blob(['\uFEFF', currentText], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = `bornotoron-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    saveHistory(); notify('Your Bangla text is ready to download.');
  }

  // Output font choice. The selected family is stored locally like other preferences.
  const FONT_OPTIONS = {
    default: { label: 'হিন্দ শিলিগুড়ি', family: "'Hind Siliguri', 'Noto Sans Bengali', sans-serif", weight: 600 },
    serif: { label: 'সেরিফ বাংলা', family: "'Noto Serif Bengali', 'Hind Siliguri', serif", weight: 600 },
    tiro: { label: 'তিরো বাংলা', family: "'Tiro Bangla', 'Noto Serif Bengali', serif", weight: 400 },
    rounded: { label: 'বলু দা ২', family: "'Baloo Da 2', 'Hind Siliguri', sans-serif", weight: 600 },
    anek: { label: 'অনেক বাংলা', family: "'Anek Bangla', 'Hind Siliguri', sans-serif", weight: 600 }
  };
  const fontSelect = $('font-select');
  let currentFont = storage.get('font', 'default');
  if (!FONT_OPTIONS[currentFont]) currentFont = 'default';
  function applyOutputFont() {
    if (currentFont === 'default') delete document.documentElement.dataset.font;
    else document.documentElement.dataset.font = currentFont;
    if (fontSelect) fontSelect.value = currentFont;
  }
  if (fontSelect) {
    applyOutputFont();
    fontSelect.addEventListener('change', () => {
      currentFont = FONT_OPTIONS[fontSelect.value] ? fontSelect.value : 'default';
      storage.set('font', currentFont);
      applyOutputFont();
      notify(`আউটপুটের ফন্ট: ${FONT_OPTIONS[currentFont].label}`);
    });
  }

  // Share card: drawn on a canvas in the browser, so text never leaves the device.
  function wrapCardText(ctx, text, maxWidth) {
    const lines = [];
    text.replace(/\r/g, '').split('\n').forEach(paragraph => {
      if (!paragraph.trim()) { lines.push(''); return; }
      let line = '';
      paragraph.trim().split(/\s+/).forEach(word => {
        const candidate = line ? line + ' ' + word : word;
        if (ctx.measureText(candidate).width <= maxWidth) { line = candidate; return; }
        if (line) lines.push(line);
        line = '';
        if (ctx.measureText(word).width <= maxWidth) { line = word; return; }
        // A single long word: break it by character so it never leaves the card.
        Array.from(word).forEach(char => {
          if (line && ctx.measureText(line + char).width > maxWidth) { lines.push(line); line = char; }
          else line += char;
        });
      });
      if (line) lines.push(line);
    });
    return lines;
  }
  let cardLogoPromise;
  function loadCardLogo() {
    if (!cardLogoPromise) {
      cardLogoPromise = new Promise(resolve => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = 'Assets/Logos/Bornotoron-Logo.png';
      });
    }
    return cardLogoPromise;
  }
  async function createShareCardBlob() {
    const face = FONT_OPTIONS[currentFont] || FONT_OPTIONS.default;
    // One fixed card size, almost square with a little extra height. The text area
    // is centered between the top edge and the footer. Little text keeps airy space;
    // long text shrinks to fit.
    const W = 1080, H = 1140, PAD = 96;
    const footerH = 64;
    const bottomPad = Math.round(PAD * .78);
    const footerTop = H - bottomPad - footerH;
    const bodyTop = PAD + 14;
    const bodyBottom = footerTop - 44;
    const bodyBoxH = bodyBottom - bodyTop;
    const maxWidth = W - PAD * 2;
    const MIN_SIZE = 28;
    try {
      if (document.fonts && document.fonts.load) await document.fonts.load(`${face.weight} 72px ${face.family}`);
    } catch (_) { /* The card still draws with an installed fallback font. */ }
    const logo = await loadCardLogo();
    const measure = document.createElement('canvas').getContext('2d');
    const text = currentText.trim();
    let size = text.length <= 90 ? 76 : text.length <= 220 ? 64 : text.length <= 520 ? 52 : 44;
    let lines = [], lineHeight = 0;
    for (;;) {
      measure.font = `${face.weight} ${size}px ${face.family}`;
      lines = wrapCardText(measure, text, maxWidth);
      lineHeight = Math.round(size * 1.75);
      if (lines.length * lineHeight <= bodyBoxH || size <= MIN_SIZE) break;
      size = Math.max(MIN_SIZE, size - 4);
    }
    // Extremely long text still gets cut at the smallest size, with a clean ellipsis.
    const maxLines = Math.max(1, Math.floor(bodyBoxH / lineHeight));
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      let last = lines[lines.length - 1];
      while (last && measure.measureText(last + '…').width > maxWidth) last = Array.from(last).slice(0, -1).join('');
      lines[lines.length - 1] = last.trimEnd() + '…';
    }
    const blockTop = bodyTop + Math.max(0, Math.round((bodyBoxH - lines.length * lineHeight) / 2));
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#f9fbfa'); bg.addColorStop(1, '#e2ece6');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(4, 104, 76, .07)';
    ctx.beginPath(); ctx.arc(W - 30, H - 20, 230, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, 10, 150, 0, Math.PI * 2); ctx.fill();
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.font = `${face.weight} ${size}px ${face.family}`;
    ctx.fillStyle = '#1f2a26';
    lines.forEach((line, index) => ctx.fillText(line, PAD, blockTop + index * lineHeight + size));
    // Brand mark and tagline: small and faint at the bottom-left, so the text stays the focus.
    const logoH = 58;
    const logoW = logo && logo.naturalHeight ? Math.round(logoH * (logo.naturalWidth / logo.naturalHeight)) : 0;
    ctx.save();
    ctx.globalAlpha = .62;
    if (logo) ctx.drawImage(logo, PAD, footerTop + 2, logoW, logoH);
    const footerX = PAD + (logo ? logoW + 16 : 0);
    ctx.font = "600 28px 'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
    ctx.fillStyle = '#04684c';
    ctx.fillText('বর্ণতরণ.', footerX, footerTop + 27);
    ctx.font = "500 21px 'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
    ctx.fillStyle = '#59646b';
    ctx.fillText('ভাবনা আপনার, অক্ষর বাংলার', footerX, footerTop + 55);
    ctx.restore();
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }
  function saveFile(blob, name) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = name;
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  function shareCardName() {
    return `bornotoron-${new Date().toISOString().slice(0, 10)}.png`;
  }
  // Download the card as PNG.
  async function downloadImage() {
    cancelAnimationFrame(renderFrame); convert();
    if (!currentText.trim()) return;
    try {
      const blob = await createShareCardBlob();
      if (!blob) { notify('ছবি তৈরি করা যায়নি। আবার চেষ্টা করুন।'); return; }
      saveFile(blob, shareCardName());
      saveHistory();
      notify('ছবি ডাউনলোড হয়েছে।');
    } catch (_) {
      notify('ছবি তৈরি করা যায়নি। আবার চেষ্টা করুন।');
    }
  }
  // PDF document: A4 pages are drawn on a canvas and wrapped in a tiny PDF 1.4
  // writer below. Every page is embedded as a high-resolution JPEG, so Bangla
  // conjuncts and kar keep the exact shapes the browser shaped — no font
  // embedding, no shaping library and no network request are needed.
  const PDF_PAGE_WIDTH = 595.28, PDF_PAGE_HEIGHT = 841.89, PDF_MAX_PAGES = 80;
  const banglaDigits = value => String(value).replace(/[0-9]/g, digit => BornotoronRules.digits[Number(digit)]);
  // Wait for a webfont, but never let a slow or blocked font block the export.
  function fontReady(font) {
    return new Promise(resolve => {
      let settled = false;
      const finish = () => { if (!settled) { settled = true; resolve(); } };
      try {
        if (!document.fonts || typeof document.fonts.load !== 'function') { finish(); return; }
        const loading = document.fonts.load(font);
        if (loading && typeof loading.then === 'function') loading.then(finish, finish);
        setTimeout(finish, 1500);
      } catch (_) { finish(); }
    });
  }
  function pdfDateLabel() {
    try { return new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (_) { return new Date().toISOString().slice(0, 10); }
  }
  function asciiBytes(text) {
    const bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i) & 0xFF;
    return bytes;
  }
  function jpegBytes(canvas) {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    const binary = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  function buildPdfBlob(images, width, height) {
    const chunks = [];
    let total = 0;
    const write = chunk => { chunks.push(chunk); total += chunk.length; };
    const writeText = text => write(asciiBytes(text));
    const pad10 = value => ('0000000000' + value).slice(-10);
    const pad2 = value => ('0' + value).slice(-2);
    writeText('%PDF-1.4\n');
    write(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    const offsets = [];
    const pageCount = images.length;
    const infoNumber = 3 + pageCount * 3;
    const kids = [];
    for (let i = 0; i < pageCount; i++) kids.push((3 + i * 3) + ' 0 R');
    const startObject = number => { offsets[number] = total; writeText(number + ' 0 obj\n'); };
    const endObject = () => writeText('\nendobj\n');
    startObject(1);
    writeText('<< /Type /Catalog /Pages 2 0 R >>');
    endObject();
    startObject(2);
    writeText('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pageCount + ' >>');
    endObject();
    for (let i = 0; i < pageCount; i++) {
      const pageNumber = 3 + i * 3, contentNumber = pageNumber + 1, imageNumber = pageNumber + 2;
      const content = 'q\n' + width + ' 0 0 ' + height + ' 0 0 cm\n/Im0 Do\nQ\n';
      startObject(pageNumber);
      writeText('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + width + ' ' + height + '] /Resources << /ProcSet [/PDF /ImageC] /XObject << /Im0 ' + imageNumber + ' 0 R >> >> /Contents ' + contentNumber + ' 0 R >>');
      endObject();
      startObject(contentNumber);
      writeText('<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream');
      endObject();
      startObject(imageNumber);
      writeText('<< /Type /XObject /Subtype /Image /Width ' + images[i].width + ' /Height ' + images[i].height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + images[i].bytes.length + ' >>\nstream\n');
      write(images[i].bytes);
      writeText('\nendstream');
      endObject();
    }
    const now = new Date();
    const stamp = 'D:' + now.getFullYear() + pad2(now.getMonth() + 1) + pad2(now.getDate()) + pad2(now.getHours()) + pad2(now.getMinutes()) + pad2(now.getSeconds());
    startObject(infoNumber);
    writeText('<< /Producer (Bornotoron) /Creator (Bornotoron - client-side PDF export) /Title (Bornotoron) /CreationDate (' + stamp + ') >>');
    endObject();
    const xrefOffset = total;
    writeText('xref\n0 ' + (infoNumber + 1) + '\n0000000000 65535 f \n');
    for (let number = 1; number <= infoNumber; number++) writeText(pad10(offsets[number] || 0) + ' 00000 n \n');
    writeText('trailer\n<< /Size ' + (infoNumber + 1) + ' /Root 1 0 R /Info ' + infoNumber + ' 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF\n');
    return new Blob(chunks, { type: 'application/pdf' });
  }
  async function createPdfBlob() {
    const face = FONT_OPTIONS[currentFont] || FONT_OPTIONS.default;
    await fontReady('400 24px ' + face.family);
    const logo = await loadCardLogo();
    const W = 1240, H = 1754;
    const marginX = 117;
    const headerTop = 78;
    const ruleY = 140;
    const bodyTop = 190;
    const bodySize = 24;
    const lineHeight = 46;
    const footerRuleY = H - 96;
    const footerBaseline = H - 58;
    const bodyBottom = footerRuleY - 18;
    const maxWidth = W - marginX * 2;
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = '400 ' + bodySize + 'px ' + face.family;
    const lines = wrapCardText(measure, currentText.trim(), maxWidth);
    const capacity = Math.max(1, Math.floor((bodyBottom - bodyTop) / lineHeight));
    const maxLines = capacity * PDF_MAX_PAGES;
    if (lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = lines[maxLines - 1].trimEnd() + '…';
    }
    const pages = [];
    for (let i = 0; i < lines.length; i += capacity) pages.push(lines.slice(i, i + capacity));
    if (!pages.length) pages.push([]);
    const dateLabel = pdfDateLabel();
    const images = [];
    for (let p = 0; p < pages.length; p++) {
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      // Header: logo, wordmark and date above a thin rule with a green accent.
      const brandFont = "600 30px 'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
      ctx.font = brandFont;
      ctx.fillStyle = '#04684c';
      if (logo && logo.naturalWidth) {
        const logoH = 40, logoW = Math.round(logoH * (logo.naturalWidth / logo.naturalHeight));
        ctx.drawImage(logo, marginX, headerTop, logoW, logoH);
        ctx.fillText('বর্ণতরণ.', marginX + logoW + 12, headerTop + 31);
      } else {
        ctx.fillText('বর্ণতরণ.', marginX, headerTop + 31);
      }
      ctx.font = '400 19px ' + face.family;
      ctx.fillStyle = '#6b7680';
      ctx.textAlign = 'right';
      ctx.fillText(dateLabel, W - marginX, headerTop + 29);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#d2dadd';
      ctx.fillRect(marginX, ruleY, maxWidth, 1.5);
      ctx.fillStyle = '#04684c';
      ctx.fillRect(marginX, ruleY - 1, 56, 3);
      // Body: the Bangla text, wrapped exactly like the share card.
      ctx.font = '400 ' + bodySize + 'px ' + face.family;
      ctx.fillStyle = '#1f2a26';
      const pageLines = pages[p];
      for (let i = 0; i < pageLines.length; i++) ctx.fillText(pageLines[i], marginX, bodyTop + i * lineHeight + bodySize);
      // Footer: brand on the left, page number in Bangla digits on the right.
      ctx.fillStyle = '#e3e9ec';
      ctx.fillRect(marginX, footerRuleY, maxWidth, 1);
      ctx.font = '400 18px ' + face.family;
      ctx.fillStyle = '#6b7680';
      ctx.fillText('বর্ণতরণ · Bornotoron', marginX, footerBaseline);
      ctx.textAlign = 'right';
      ctx.fillText(banglaDigits(p + 1) + ' / ' + banglaDigits(pages.length), W - marginX, footerBaseline);
      ctx.textAlign = 'left';
      images.push({ bytes: jpegBytes(canvas), width: W, height: H });
    }
    return buildPdfBlob(images, PDF_PAGE_WIDTH, PDF_PAGE_HEIGHT);
  }
  function pdfFileName() {
    return `bornotoron-${new Date().toISOString().slice(0, 10)}.pdf`;
  }
  async function downloadPdf() {
    cancelAnimationFrame(renderFrame); convert();
    if (!currentText.trim()) return;
    notify('PDF তৈরি হচ্ছে…');
    try {
      const blob = await createPdfBlob();
      if (!blob) { notify('PDF তৈরি করা যায়নি। আবার চেষ্টা করুন।'); return; }
      saveFile(blob, pdfFileName());
      saveHistory();
      notify('PDF ডাউনলোড হয়েছে।');
    } catch (_) {
      notify('PDF তৈরি করা যায়নি। আবার চেষ্টা করুন।');
    }
  }
  $('download-png').addEventListener('click', () => { closeDownloadMenu(true); downloadImage(); });
  $('download-pdf').addEventListener('click', () => { closeDownloadMenu(true); downloadPdf(); });
  $('download-txt').addEventListener('click', () => { closeDownloadMenu(true); downloadTextFile(); });

  // Focus mode: hide the rest of the page and grow the Banglish writing card.
  const focusButton = $('focus-button');
  let focusReturnY = 0;
  function setFocusMode(on, returnFocus) {
    const root = document.documentElement;
    if (on === root.classList.contains('focus-mode')) return;
    closePopover(false);
    if (on) {
      focusReturnY = scrollY;
      root.classList.add('focus-mode');
      focusButton.setAttribute('aria-pressed', 'true');
      focusButton.setAttribute('aria-label', 'Exit focus mode');
      focusButton.title = 'Exit focus mode (Esc)';
      focusInput({ preventScroll: true });
      return;
    }
    root.classList.remove('focus-mode');
    focusButton.setAttribute('aria-pressed', 'false');
    focusButton.setAttribute('aria-label', 'Focus mode — show only the editor');
    focusButton.title = 'Focus mode (Esc)';
    requestAnimationFrame(() => {
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, focusReturnY);
      root.style.scrollBehavior = previous;
      if (returnFocus) focusButton.focus({ preventScroll: true });
    });
  }
  focusButton.addEventListener('click', () => setFocusMode(!document.documentElement.classList.contains('focus-mode'), false));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    if (!document.documentElement.classList.contains('focus-mode') || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    setFocusMode(false, true);
  });

  // A small, non-modal, keyboard-operable word editor doubles as suggestions.
  function positionPopover(anchor) {
    const bounds = anchor.getBoundingClientRect();
    const rect = popover.getBoundingClientRect();
    const x = Math.max(12, Math.min(bounds.left, innerWidth - rect.width - 12));
    const y = bounds.bottom + rect.height + 10 < innerHeight ? bounds.bottom + 8 : Math.max(12, bounds.top - rect.height - 8);
    popover.style.left = `${x}px`; popover.style.top = `${y}px`;
  }
  function openPopover(anchor, focus = false) {
    const token = engine.tokens.find(item => item.id === Number(anchor.dataset.token));
    if (!token) return;
    clearTimeout(popoverTimer);
    closeDownloadMenu(false);
    activeToken = token; activeAnchor = anchor; rememberValue = '';
    $('remember-prompt').hidden = true;
    $('popover-heading').textContent = token.options ? 'আপনি কোনটি বোঝাতে চান?' : 'আপনার পছন্দের বানান';
    $('popover-source').textContent = `${token.raw} → ${token.text}`;
    $('correction-input').value = token.text;
    clearChildren($('word-options'));
    (token.options || []).forEach(option => {
      const button = document.createElement('button');
      button.textContent = option; button.type = 'button';
      button.setAttribute('aria-pressed', String(option === token.text));
      button.addEventListener('click', () => applyCorrection(option));
      $('word-options').append(button);
    });
    popover.hidden = false; positionPopover(anchor);
    requestAnimationFrame(() => popover.classList.add('is-visible'));
    if (focus) (popover.querySelector('.word-options button') || $('correction-input')).focus({ preventScroll: true });
  }
  function closePopover(returnFocus = false) {
    popover.classList.remove('is-visible');
    if (returnFocus && activeAnchor && activeAnchor.isConnected) activeAnchor.focus({ preventScroll: true });
    clearTimeout(popoverTimer);
    popoverTimer = setTimeout(() => { popover.hidden = true; activeToken = null; }, 150);
  }
  output.addEventListener('click', event => {
    const anchor = event.target.closest('[data-token]'); if (anchor) openPopover(anchor, true);
  });
  function hoverPopover(event) {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    const anchor = event.target.closest('.ambiguous');
    if (anchor && popover.hidden) openPopover(anchor);
  }
  output.addEventListener(hasPointerEvents ? 'pointerover' : 'mouseover', hoverPopover);
  // Hover suggestions stay open while moving to them; outside click or Escape closes.
  onPress(document, event => {
    if (!popover.hidden && !popover.contains(event.target) && !event.target.closest('[data-token]')) closePopover(false);
    if (!downloadMenu.hidden && !downloadMenu.contains(event.target) && !downloadButton.contains(event.target)) closeDownloadMenu(false);
  });
  $('close-popover').addEventListener('click', () => closePopover(true));
  popover.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closePopover(true); }
    if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && event.target.closest('.word-options')) {
      const buttons = Array.from($('word-options').children);
      const next = (buttons.indexOf(document.activeElement) + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      if (buttons[next]) buttons[next].focus();
      event.preventDefault();
    }
  });
  document.addEventListener('focusin', event => {
    if (!popover.hidden && !popover.contains(event.target) && !event.target.closest('[data-token]')) closePopover(false);
  });
  function applyCorrection(value) {
    value = value.trim();
    if (!activeToken || !value) return;
    if (!/^[\u0980-\u09ff\s\u200c\u200d]+$/.test(value)) { notify('Please enter a Bangla spelling, not Romanized text.'); $('correction-input').focus(); return; }
    const id = activeToken.id;
    engine.choose(id, value); renderOutput();
    activeAnchor = output.querySelector(`[data-token="${id}"]`);
    $('correction-input').value = value;
    $('popover-source').textContent = `${activeToken.raw} → ${value}`;
    Array.from($('word-options').children).forEach(button => button.setAttribute('aria-pressed', String(button.textContent === value)));
    rememberValue = value; $('remember-prompt').hidden = false;
    positionPopover(activeAnchor); edited();
  }
  $('correction-form').addEventListener('submit', event => { event.preventDefault(); applyCorrection($('correction-input').value); });
  $('forget-button').addEventListener('click', () => closePopover(true));
  $('remember-button').addEventListener('click', () => {
    if (!activeToken || !rememberValue) return;
    const key = activeToken.raw.toLowerCase(); personal[key] = rememberValue;
    const stored = storage.set('personal', personal);
    const savedChoices = choices();
    engine.setPersonal(personal); convert(); restoreChoices(savedChoices);
    closePopover(false); edited();
    if (stored) notify(`Remembered: ${key} → ${rememberValue}`);
  });
  window.addEventListener('resize', () => { if (!popover.hidden && activeAnchor && activeAnchor.isConnected) positionPopover(activeAnchor); });
  window.addEventListener('scroll', () => {
    $('site-header').classList.toggle('scrolled', scrollY > 8);
    if (!popover.hidden && activeAnchor && activeAnchor.isConnected) positionPopover(activeAnchor);
  }, { passive: true });
  output.parentElement.addEventListener('scroll', () => closePopover(false), { passive: true });

  function setSection(name, open) {
    const content = $(name + '-content');
    content.classList.toggle('is-open', open); setInert(content, !open);
    const toggle = name === 'cheat' ? $('cheat-toggle') : $('history-section-toggle');
    toggle.setAttribute('aria-expanded', String(open));
    const navToggle = name === 'cheat' ? $('rules-link') : $('history-toggle');
    navToggle.setAttribute('aria-expanded', String(open));
  }
  $('cheat-toggle').addEventListener('click', () => setSection('cheat', $('cheat-toggle').getAttribute('aria-expanded') !== 'true'));
  $('rules-link').addEventListener('click', () => {
    const open = $('rules-link').getAttribute('aria-expanded') !== 'true';
    setSection('cheat', open);
    if (open) $('cheat-sheet').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  $('history-section-toggle').addEventListener('click', () => setSection('history', $('history-toggle').getAttribute('aria-expanded') !== 'true'));
  $('history-toggle').addEventListener('click', () => {
    const open = $('history-toggle').getAttribute('aria-expanded') !== 'true';
    setSection('history', open);
    if (open) { renderHistory(); $('recent-history').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  function renderHistory() {
    $('history-count').textContent = `${history.length} saved`;
    clearChildren($('history-list'));
    $('clear-history').disabled = history.length === 0;
    if (!history.length) {
      const empty = document.createElement('p'); empty.className = 'history-empty';
      empty.textContent = 'এখনো কিছু লেখা হয়নি। Your next words will find a home here.';
      $('history-list').append(empty); return;
    }
    history.forEach(entry => {
      const button = document.createElement('button'); button.className = 'history-item';
      const preview = document.createElement('span'), bangla = document.createElement('strong'), original = document.createElement('small'), time = document.createElement('time');
      bangla.textContent = entry.output; original.textContent = entry.input;
      time.dateTime = new Date(entry.time).toISOString();
      time.textContent = new Date(entry.time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      preview.append(bangla, original); button.append(preview, time);
      button.title = 'Restore this conversion';
      button.addEventListener('click', () => {
        clearTimeout(historyTimer); cancelAnimationFrame(renderFrame);
        input.value = entry.input;
        if (typeof entry.digits === 'boolean') $('number-toggle').checked = entry.digits;
        engine.tokens = []; convert(); restoreChoices(entry.choices);
        localDataDeleted = false; saveDraft(); storage.set('digits', $('number-toggle').checked);
        focusInput({ preventScroll: true }); $('writing-workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
        notify('Previous words, ready for a new thought.');
      });
      $('history-list').append(button);
    });
  }
  $('clear-history').addEventListener('click', () => {
    clearTimeout(historyTimer); history = []; storage.set('history', history); renderHistory(); notify('History cleared from this browser.');
  });
  function showMappings(category) {
    const entries = category === 'vowels' ? Object.entries(BornotoronRules.vowels).map(([p, [v]]) => [p, v]) : category === 'consonants' ? Object.entries(BornotoronRules.consonants) : [
      ['kSh / kkh', 'ক্ষ'], ['gg', 'জ্ঞ'], ['nd', 'ন্দ'], ['tr', 'ত্র'], ['kr', 'ক্র'], ['ky', 'ক্য'], ['ng', 'ং'], ['H', 'ঃ'], ['^', 'ঁ'], ['`', '্'], ['R', 'ড়'], ['Rh', 'ঢ়'], ['y', 'য়'], ['rri', 'ঋ / ৃ'], ['t`', 'ৎ'], ['kO', 'কো']
    ];
    clearChildren($('mapping-grid'));
    entries.forEach(([pattern, character]) => {
      const item = document.createElement('div'); item.className = 'mapping-item';
      const key = document.createElement('span'), value = document.createElement('span');
      key.textContent = pattern; value.textContent = character; item.append(key, value); $('mapping-grid').append(item);
    });
    document.querySelectorAll('[data-category]').forEach(tab => {
      const selected = tab.dataset.category === category;
      tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1;
      if (selected) $('mapping-panel').setAttribute('aria-labelledby', tab.id);
    });
  }
  const tabs = Array.from(document.querySelectorAll('[data-category]'));
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showMappings(tab.dataset.category));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault(); tabs[next].focus(); showMappings(tabs[next].dataset.category);
    });
  });

  // Responsive disclosure: one set of nav controls for desktop and mobile.
  // Closed mobile content is inert, so invisible links cannot receive focus.
  const mobileNav = matchMedia('(max-width: 700px)');
  const menuButton = $('menu-toggle');
  const navPanel = $('navigation');
  // Defer a mobile deep-link until its media query is ready (e.g. viewport
  // initialization or rotating a desktop-width device into portrait).
  let pendingNavigationLink = location.hash === '#navigation';
  function setMenuOpen(open, returnFocus = false) {
    open = Boolean(open && mobileNav.matches);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন');
    navPanel.classList.toggle('is-open', open);
    setInert(navPanel, mobileNav.matches && !open);
    if (returnFocus && mobileNav.matches) menuButton.focus({ preventScroll: true });
  }
  menuButton.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
  function syncNavigationViewport() {
    const focusInside = navPanel.contains(document.activeElement);
    const open = pendingNavigationLink && mobileNav.matches;
    setMenuOpen(open, !open && mobileNav.matches && focusInside);
    if (open) {
      pendingNavigationLink = false;
      menuButton.focus({ preventScroll: true });
    }
  }
  onMediaChange(mobileNav, syncNavigationViewport);
  onPress(document, event => {
    if (!event.target.closest('#site-header')) setMenuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      event.preventDefault(); setMenuOpen(false, true);
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('#site-header')) setMenuOpen(false);
  });
  navPanel.addEventListener('click', event => {
    const action = event.target.closest('a, button');
    if (action && action.id !== 'theme-toggle') setMenuOpen(false, !document.querySelector('dialog[open]'));
  });
  syncNavigationViewport();

  // First paint theme is set in <head>; follow OS only without an explicit choice.
  function updateThemeLabel() {
    const dark = document.documentElement.dataset.theme === 'dark';
    $('theme-toggle').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    $('theme-toggle').setAttribute('aria-pressed', String(dark));
    $('theme-label').textContent = dark ? 'ডার্ক থিম' : 'লাইট থিম';
    $('theme-toggle').title = `${dark ? 'Dark' : 'Light'} theme · switch to ${dark ? 'light' : 'dark'}`;
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0D1117' : '#EDF0F2';
  }
  $('theme-toggle').addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('bornotoron.theme', theme); } catch (_) { /* Session choice still applies. */ }
    updateThemeLabel();
  });
  onMediaChange(matchMedia('(prefers-color-scheme: dark)'), event => {
    let choice; try { choice = localStorage.getItem('bornotoron.theme'); } catch (_) { /* OS fallback */ }
    if (!choice) { document.documentElement.dataset.theme = event.matches ? 'dark' : 'light'; updateThemeLabel(); }
  });
  $('privacy-button').addEventListener('click', () => {
    $('learned-count').textContent = `${Object.keys(personal).length} learned spellings`;
    $('privacy-dialog').showModal();
  });
  $('clear-learned').addEventListener('click', () => {
    personal = Object.create(null); storage.set('personal', personal); engine.setPersonal(personal); convert(); saveDraft();
    $('learned-count').textContent = '0 learned spellings'; notify('Learned spellings forgotten.');
  });
  $('clear-local').addEventListener('click', () => {
    if (!confirm('Delete your draft, history, learned spellings, and preferences from this browser?')) return;
    clearTimeout(historyTimer); cancelAnimationFrame(renderFrame); localDataDeleted = true;
    try { ['draft', 'history', 'personal', 'digits', 'theme', 'font'].forEach(key => localStorage.removeItem('bornotoron.' + key)); } catch (_) { notify('Storage could not be cleared. Use your browser’s site-data settings.'); return; }
    personal = Object.create(null); history = []; engine.setPersonal(personal);
    input.value = ''; $('number-toggle').checked = true; currentFont = 'default'; applyOutputFont(); closePopover(false); convert(); renderHistory();
    document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    updateThemeLabel(); $('privacy-dialog').close(); notify('All Bornotoron data has been deleted from this browser.');
  });
  document.querySelectorAll('a[href="#project-info"]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); $('about-dialog').showModal();
  }));
  const issueBaseUrl = 'https://github.com/TajkirHossen-14/Bornotoron/issues/new';
  const issueDetails = $('issue-details');
  const issueLink = $('github-issues');
  const issueLinkStatus = $('issue-link-status');
  const maxIssueUrlLength = 7000;

  function preparedReport() {
    const details = issueDetails.value.trim();
    if (!details) return '';
    // A local report only. Never collect editor text or silently submit a report.
    return `Bornotoron – Issue report\nDate: ${new Date().toISOString()}\n\n${details}\n\nPrepared locally; not submitted.\n`;
  }

  function updateIssueLink() {
    const details = issueDetails.value.trim();
    if (!details) {
      issueLink.href = issueBaseUrl;
      issueLinkStatus.hidden = true;
      return;
    }
    const prefilledUrl = `${issueBaseUrl}?body=${encodeURIComponent(details)}`;
    if (prefilledUrl.length <= maxIssueUrlLength) {
      issueLink.href = prefilledUrl;
      issueLinkStatus.textContent = 'Your report will be prefilled on GitHub.';
    } else {
      issueLink.href = issueBaseUrl;
      issueLinkStatus.textContent = 'This report is too long to prefill. Copy or download it instead.';
    }
    issueLinkStatus.hidden = false;
  }

  function reportCopied() {
    clearTimeout(reportCopyTimer);
    const button = $('copy-report');
    button.classList.add('copied');
    button.querySelector('use').setAttribute('href', '#i-check');
    button.querySelector('span').textContent = 'Copied';
    notify('Issue report copied. Your editor text and history were not included.');
    reportCopyTimer = setTimeout(() => {
      button.classList.remove('copied');
      button.querySelector('use').setAttribute('href', '#i-copy');
      button.querySelector('span').textContent = 'Copy report';
    }, 1500);
  }

  issueDetails.addEventListener('input', updateIssueLink);
  updateIssueLink();
  $('report-button').addEventListener('click', () => { updateIssueLink(); $('report-dialog').showModal(); });
  $('copy-report').addEventListener('click', async () => {
    const report = preparedReport();
    if (!report) { issueDetails.focus(); notify('Please describe the issue first.'); return; }
    if (await writeClipboard(report)) reportCopied();
    else {
      issueDetails.focus(); issueDetails.select();
      notify('Report selected. Press Ctrl/Cmd+C, or use your device’s Copy command.');
    }
  });
  $('download-report').addEventListener('click', () => {
    const report = preparedReport();
    if (!report) { issueDetails.focus(); notify('Please describe the issue first.'); return; }
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'bornotoron-issue-report.txt';
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    notify('Report downloaded. Share the file with the project maintainer.');
  });
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  }));
  $('dictionary-size').textContent = `${Object.keys(BornotoronDictionary.overrides).length} built-in spellings and ${Object.keys(BornotoronDictionary.homophones).length} sets of alternate spellings. No installation needed.`;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.remove('will-reveal'); observer.unobserve(entry.target); }
    }), { threshold: .05 });
    document.querySelectorAll('.reveal').forEach(section => { section.classList.add('will-reveal'); observer.observe(section); });
  }
  // The extension popup and this tab share localStorage. Adopt edits saved by the
  // other surface, so an open tab never rewrites newer text with old state.
  window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage || !event.key || event.key.indexOf('bornotoron.') !== 0) return;
    const key = event.key.slice('bornotoron.'.length);
    if (key === 'draft') {
      let draft; try { draft = event.newValue ? JSON.parse(event.newValue) : null; } catch (_) { return; }
      if (!draft || typeof draft.input !== 'string') return;
      clearTimeout(historyTimer); cancelAnimationFrame(renderFrame);
      if (draft.input === input.value && JSON.stringify(draft.choices || []) === JSON.stringify(choices())) return;
      closePopover(false);
      input.value = draft.input;
      engine.tokens = []; convert(); restoreChoices(draft.choices);
      localDataDeleted = false;
      return;
    }
    if (key === 'digits') {
      let value; try { value = JSON.parse(event.newValue); } catch (_) { return; }
      if (typeof value !== 'boolean' || $('number-toggle').checked === value) return;
      const savedChoices = choices();
      $('number-toggle').checked = value;
      engine.tokens = []; convert(); restoreChoices(savedChoices);
      return;
    }
    if (key === 'history') {
      let value; try { value = JSON.parse(event.newValue || '[]'); } catch (_) { return; }
      if (!Array.isArray(value)) return;
      history = value.filter(item => item && typeof item.input === 'string' && typeof item.output === 'string' && Number.isFinite(item.time)).slice(0, 10);
      renderHistory();
    }
  });
  // Do not add an untouched demo to history. Save user work on pause/export.
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(renderFrame); convert();
    if (historyTimer) saveDraft();
  });

  function registerServiceWorker() {
    // Only the website has sw.js; browser extension pages have no service worker.
    if (!('serviceWorker' in navigator) || !('caches' in window) || !window.isSecureContext || location.protocol === 'file:' || location.protocol.endsWith('-extension:')) return;
    const hadController = !!navigator.serviceWorker.controller;
    let updateNotified = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || updateNotified) return;
      updateNotified = true;
      notify('Bornotoron updated. Refresh the page to use the latest version.');
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* Online use still works if registration is unavailable. */ });
    }, { once: true });
  }
  registerServiceWorker();

  // Crop transparent margins from the existing PNG, not the artwork itself.
  // A PNG Blob fills more of the browser's fixed favicon slot without base64.
  async function enhanceFavicon() {
    const link = $('site-favicon');
    if (!link) return;
    try {
      const image = new Image(); image.src = link.dataset.source; await image.decode();
      const source = document.createElement('canvas');
      source.width = image.naturalWidth; source.height = image.naturalHeight;
      const ctx = source.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, source.width, source.height).data;
      let left = source.width, top = source.height, right = -1, bottom = -1;
      for (let y = 0; y < source.height; y++) for (let x = 0; x < source.width; x++) {
        if (pixels[(y * source.width + x) * 4 + 3] > 12) {
          left = Math.min(left, x); right = Math.max(right, x);
          top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
      }
      if (right < left) return;
      const width = right - left + 1, height = bottom - top + 1;
      const icon = document.createElement('canvas'); icon.width = icon.height = 64;
      const target = icon.getContext('2d'); target.imageSmoothingQuality = 'high';
      const scale = 60 / Math.max(width, height);
      target.drawImage(image, left, top, width, height, (64 - width * scale) / 2, (64 - height * scale) / 2, width * scale, height * scale);
      const blob = await new Promise(resolve => icon.toBlob(resolve, 'image/png'));
      if (!blob) return;
      link.href = URL.createObjectURL(blob); link.setAttribute('sizes', '64x64');
      link.dataset.enhanced = 'true';
      // Keep the object URL alive until document disposal, including bfcache.
    } catch (_) {
      // file:// privacy policies may block pixel reads; retain the PNG fallback.
      link.dataset.enhanced = 'fallback';
    }
  }
  enhanceFavicon();
  $('year').textContent = new Date().getFullYear();
  convert(); if (draft) restoreChoices(draft.choices);
  renderHistory(); showMappings('vowels'); updateThemeLabel();
  if (location.hash === '#cheat-sheet') setSection('cheat', true);
  if (location.hash === '#recent-history') setSection('history', true);
})();
