/* Bornotoron popup. Uses the shared engine from js/rules.js, js/dictionary.js
 * and js/transliterate.js. All user text is rendered with textContent. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const input = $('banglish-input');
  const output = $('bangla-output');
  const popover = $('word-popover');
  const copyButton = $('copy-button');
  const clearButton = $('clear-button');
  const numberToggle = $('number-toggle');
  const themeButton = $('theme-toggle');
  const toast = $('toast');
  const statusMessage = $('status-message');
  const api = globalThis.browser || globalThis.chrome;
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');

  const storage = {
    raw(key) {
      try { return localStorage.getItem('bornotoron.' + key); } catch (_) { return null; }
    },
    get(key, fallback) {
      try { const value = localStorage.getItem('bornotoron.' + key); return value === null ? fallback : JSON.parse(value); }
      catch (_) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('bornotoron.' + key, JSON.stringify(value)); return true; }
      catch (_) { return false; }
    }
  };
  // Same filter as main.js, so both surfaces read the same learned spellings.
  const validPersonal = value => {
    const result = Object.create(null);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.entries(value).slice(0, 3000).forEach(([key, spelling]) => {
        if (/^[a-z^`]+$/.test(key) && typeof spelling === 'string' && spelling.length <= 100 && /[\u0980-\u09ff]/.test(spelling)) result[key] = spelling;
      });
    }
    return result;
  };
  const loadPersonal = () => validPersonal(storage.get('personal', {}));
  const engine = new window.BornotoronEngine(loadPersonal());
  // Same word pattern as main.js, so counts match the full page.
  const wordPattern = (() => {
    try { return new RegExp('[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N}]*', 'gu'); }
    catch (_) { return /[\u0980-\u09ffA-Za-z0-9][\u0980-\u09ffA-Za-z0-9\u200c\u200d]*/g; }
  })();
  const clearChildren = element => { while (element.firstChild) element.removeChild(element.firstChild); };

  let composing = false, currentText = '', copiedTimer = 0, toastTimer = 0, popoverTimer = 0;
  let activeAnchor = null, lastDraftRaw = null, demoUntouched = false;
  const DEMO_TEXT = 'Ami banglay likhchi';

  function formatBn(value) {
    try { return Number(value).toLocaleString('bn-BD'); }
    catch (_) { return String(value).replace(/[0-9]/g, digit => window.BornotoronRules.digits[Number(digit)]); }
  }
  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
  }

  // Rendering: only words with alternatives become buttons; the rest is text.
  function makeNode(token) {
    if (!token.isWord || !token.options || !token.options.length) return document.createTextNode(token.text);
    const node = document.createElement('button');
    node.type = 'button';
    node.dataset.token = String(token.id);
    node.className = 'output-word';
    node.classList.toggle('ambiguous', token.source === 'ambiguous');
    node.classList.toggle('personal', token.source === 'personal');
    node.textContent = token.text;
    node.setAttribute('aria-label', `${token.text} — বিকল্প বানান দেখুন`);
    node.setAttribute('aria-haspopup', 'dialog');
    return node;
  }
  function updateWordCount() {
    const words = (currentText.match(wordPattern) || []).length;
    $('word-count').textContent = `${formatBn(words)} শব্দ`;
  }
  function renderOutput() {
    clearChildren(output);
    const fragment = document.createDocumentFragment();
    engine.tokens.forEach(token => fragment.append(makeNode(token)));
    output.append(fragment);
    currentText = engine.text();
    $('output-placeholder').hidden = !!currentText;
    copyButton.disabled = !currentText;
    clearButton.disabled = !input.value;
    updateWordCount();
  }
  function convert() {
    engine.convert(input.value, numberToggle.checked);
    renderOutput();
  }
  // Draft choices: only the words the user changed from the default spelling.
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

  // Storage: same keys and shapes as main.js. A popup closes without warning,
  // so the draft is saved on every change.
  function saveDraft() {
    if (demoUntouched) return;
    storage.set('draft', { input: input.value, choices: choices() });
    lastDraftRaw = storage.raw('draft');
  }
  function normalizeHistory(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(item => item && typeof item.input === 'string' && typeof item.output === 'string' && Number.isFinite(item.time)).slice(0, 10);
  }
  function saveHistory() {
    if (!input.value.trim() || !currentText.trim()) return;
    if (input.value.length > 50000) { saveDraft(); return; }
    const entry = { input: input.value, output: currentText, choices: choices(true), digits: numberToggle.checked, time: Date.now() };
    let history = normalizeHistory(storage.get('history', []));
    history = history.filter(item => item.input !== entry.input || item.output !== entry.output);
    history.unshift(entry);
    storage.set('history', history.slice(0, 10));
    saveDraft();
  }

  // Clipboard API first, then a selected-textarea fallback.
  async function writeClipboard(value) {
    try {
      if (!navigator.clipboard || !window.isSecureContext || typeof navigator.clipboard.writeText !== 'function') throw new Error('Use fallback');
      await navigator.clipboard.writeText(value);
      return true;
    } catch (_) {
      const temp = document.createElement('textarea');
      temp.value = value;
      temp.setAttribute('readonly', '');
      temp.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      const previous = document.activeElement;
      document.body.append(temp);
      temp.focus(); temp.select();
      let success = false;
      try { success = document.execCommand('copy'); } catch (_) { /* The caller offers manual selection. */ }
      temp.remove();
      if (previous && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
      return success;
    }
  }
  async function copyText() {
    if (!currentText) { input.focus(); return; }
    if (await writeClipboard(currentText)) { copied(); return; }
    const range = document.createRange();
    range.selectNodeContents(output);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    showToast('কপি করা যায়নি। Ctrl/Cmd+C চাপুন।');
  }
  function copied() {
    clearTimeout(copiedTimer);
    copyButton.classList.add('copied');
    copyButton.querySelector('use').setAttribute('href', '#i-check');
    copyButton.querySelector('span').textContent = 'Copied!';
    saveHistory();
    statusMessage.textContent = 'Copied! বাংলা লেখা কপি হয়েছে।';
    copiedTimer = setTimeout(() => {
      copyButton.classList.remove('copied');
      copyButton.querySelector('use').setAttribute('href', '#i-copy');
      copyButton.querySelector('span').textContent = 'কপি করুন';
    }, 1600);
  }

  // Alternatives popover: opens on click or keyboard (Enter/Space on a word),
  // closes with Escape, outside click or after a choice is applied.
  function positionPopover(anchor) {
    const bounds = anchor.getBoundingClientRect();
    popover.hidden = false;
    const rect = popover.getBoundingClientRect();
    const viewportW = document.documentElement.clientWidth || innerWidth;
    const viewportH = document.documentElement.clientHeight || innerHeight;
    const left = Math.max(10, Math.min(bounds.left, viewportW - rect.width - 10));
    const below = bounds.bottom + 8 + rect.height <= viewportH - 10;
    const top = below ? bounds.bottom + 8 : Math.max(10, bounds.top - rect.height - 8);
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }
  function openPopover(anchor, focus) {
    const token = engine.tokens.find(item => item.id === Number(anchor.dataset.token));
    if (!token || !token.options || !token.options.length) return;
    clearTimeout(popoverTimer);
    activeAnchor = anchor;
    $('popover-source').textContent = `${token.raw} → ${token.text}`;
    clearChildren($('word-options'));
    token.options.forEach(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option;
      button.setAttribute('aria-pressed', String(option === token.text));
      button.addEventListener('click', () => applyChoice(token.id, option));
      $('word-options').append(button);
    });
    popover.hidden = false;
    positionPopover(anchor);
    requestAnimationFrame(() => popover.classList.add('is-visible'));
    if (focus) {
      const selected = $('word-options').querySelector('[aria-pressed="true"]') || $('word-options').firstChild;
      if (selected) selected.focus({ preventScroll: true });
    }
  }
  function closePopover(returnFocus) {
    const anchor = activeAnchor;
    clearTimeout(popoverTimer);
    activeAnchor = null;
    if (popover.hidden) return;
    popover.classList.remove('is-visible');
    popoverTimer = setTimeout(() => { popover.hidden = true; }, 140);
    if (returnFocus && anchor && anchor.isConnected) anchor.focus({ preventScroll: true });
  }
  function applyChoice(id, value) {
    demoUntouched = false;
    engine.choose(id, value);
    renderOutput();
    saveDraft();
    closePopover(false);
    const anchor = output.querySelector(`[data-token="${id}"]`);
    if (anchor) anchor.focus({ preventScroll: true });
  }

  // Events.
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; demoUntouched = false; convert(); saveDraft(); });
  input.addEventListener('input', () => {
    if (composing) return;
    demoUntouched = false;
    closePopover(false);
    convert();
    saveDraft();
  });
  input.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); copyText(); }
  });
  copyButton.addEventListener('click', copyText);
  clearButton.addEventListener('click', () => {
    demoUntouched = false;
    closePopover(false);
    input.value = '';
    convert();
    saveDraft();
    input.focus({ preventScroll: true });
  });
  numberToggle.addEventListener('change', () => {
    closePopover(false);
    const savedChoices = choices();
    storage.set('digits', numberToggle.checked);
    convert();
    restoreChoices(savedChoices);
    saveDraft();
  });
  output.addEventListener('click', event => {
    const anchor = event.target.closest('[data-token]');
    if (anchor) openPopover(anchor, true);
  });
  output.addEventListener('scroll', () => { if (!popover.hidden) closePopover(false); }, { passive: true });
  popover.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closePopover(true); return; }
    const buttons = Array.from($('word-options').children);
    if (!buttons.length) return;
    const current = buttons.indexOf(document.activeElement);
    let next = -1;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1 + buttons.length) % buttons.length;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    if (next >= 0) { event.preventDefault(); buttons[next].focus({ preventScroll: true }); }
  });
  $('close-popover').addEventListener('click', () => closePopover(true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !popover.hidden) { event.preventDefault(); closePopover(true); }
  });
  document.addEventListener('pointerdown', event => {
    if (popover.hidden) return;
    if (popover.contains(event.target) || (event.target.closest && event.target.closest('[data-token]'))) return;
    closePopover(false);
  });
  window.addEventListener('resize', () => { if (!popover.hidden && activeAnchor && activeAnchor.isConnected) positionPopover(activeAnchor); });

  // Theme: js/theme.js sets the first-paint theme. The toggle stores the raw
  // string, exactly like main.js, so the popup and full page share one choice.
  function updateThemeButton() {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeButton.setAttribute('aria-label', dark ? 'লাইট থিমে যান' : 'ডার্ক থিমে যান');
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.title = dark ? 'Light theme' : 'Dark theme';
  }
  function applyThemeFromStorage() {
    const choice = storage.raw('theme');
    document.documentElement.dataset.theme = choice === 'dark' || choice === 'light' ? choice : (darkQuery.matches ? 'dark' : 'light');
    updateThemeButton();
  }
  themeButton.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('bornotoron.theme', next); } catch (_) { /* The choice still applies in this popup. */ }
    updateThemeButton();
  });
  if (typeof darkQuery.addEventListener === 'function') {
    darkQuery.addEventListener('change', () => { if (storage.raw('theme') === null) applyThemeFromStorage(); });
  }

  // Open the full app in a tab, after saving the draft.
  function openFullPage() {
    saveDraft();
    const url = api && api.runtime && typeof api.runtime.getURL === 'function' ? api.runtime.getURL('index.html') : 'index.html';
    try {
      if (api && api.tabs && typeof api.tabs.create === 'function') {
        const created = api.tabs.create({ url });
        if (created && typeof created.catch === 'function') created.catch(() => window.open(url, '_blank', 'noopener'));
        window.close();
        return;
      }
    } catch (_) { /* Fall back to window.open below. */ }
    window.open(url, '_blank', 'noopener');
    window.close();
  }
  $('open-full').addEventListener('click', openFullPage);

  // Another surface (the full tab) changed shared data: adopt it, do not save.
  window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage || !event.key || event.key.indexOf('bornotoron.') !== 0) return;
    const key = event.key.slice('bornotoron.'.length);
    if (key === 'theme') { applyThemeFromStorage(); return; }
    if (key === 'draft') {
      if (event.newValue === null || event.newValue === lastDraftRaw) return;
      let draft; try { draft = JSON.parse(event.newValue); } catch (_) { return; }
      if (!draft || typeof draft.input !== 'string') return;
      demoUntouched = false;
      closePopover(false);
      input.value = draft.input;
      engine.tokens = [];
      convert();
      restoreChoices(draft.choices);
      lastDraftRaw = event.newValue;
      return;
    }
    if (key === 'digits' && event.newValue !== null) {
      let value; try { value = JSON.parse(event.newValue); } catch (_) { return; }
      if (typeof value !== 'boolean' || numberToggle.checked === value) return;
      const savedChoices = choices();
      numberToggle.checked = value;
      engine.tokens = [];
      convert();
      restoreChoices(savedChoices);
      return;
    }
    if (key === 'personal') {
      const savedChoices = choices();
      engine.setPersonal(loadPersonal());
      engine.tokens = [];
      convert();
      restoreChoices(savedChoices);
    }
  });

  // Start: restore the shared draft, digits and choices, then focus the input.
  const draft = storage.get('draft', null);
  const hasDraft = draft && typeof draft.input === 'string';
  if (hasDraft) input.value = draft.input;
  else { input.value = DEMO_TEXT; demoUntouched = true; }
  const savedDigits = storage.get('digits', true);
  numberToggle.checked = typeof savedDigits === 'boolean' ? savedDigits : true;
  convert();
  if (hasDraft) restoreChoices(draft.choices);
  lastDraftRaw = storage.raw('draft');
  updateThemeButton();
  input.focus({ preventScroll: true });
  window.addEventListener('pagehide', saveDraft);
})();
