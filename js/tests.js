/* Open tests.html. UI tests use the real index.html, never a mock layout. */
(async function () {
  'use strict';
  let passed = 0, failed = 0;
  const lines = [];
  function check(name, actual, expected = true) {
    if (actual === expected) passed++;
    else { failed++; lines.push(`FAIL ${name}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); console.error(lines[lines.length - 1]); }
  }
  const text = (value, digits = true, personal = {}) => {
    const engine = new BornotoronEngine(personal); engine.convert(value, digits); return engine.text();
  };
  const dict = BornotoronDictionary;
  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const isInert = element => element.hasAttribute('inert');
  Object.entries(dict.doNotOverride).forEach(([key, value]) => {
    check(`regression ${key}`, BornotoronPhonetic(key), value);
    check(`not overridden ${key}`, hasOwn(dict.overrides, key), false);
    check(`dictionary regression ${key}`, text(key), value);
  });
  Object.entries(dict.overrides).forEach(([key, value]) => {
    check(`override ${key}`, text(key), value);
    check(`case-insensitive ${key}`, text(key.toUpperCase()), value);
    check(`Latin lowercase key ${key}`, /^[a-z]+$/.test(key));
    check(`not a shadowed homophone ${key}`, hasOwn(dict.homophones, key), false);
  });
  check('substantially expanded dictionary', Object.keys(dict.overrides).length >= 740);
  check('at least 590 spellings differ from phonetic fallback', Object.entries(dict.overrides).filter(([key, value]) => BornotoronPhonetic(key) !== value).length >= 590);
  Object.entries(dict.homophones).forEach(([key, options]) => {
    const e = new BornotoronEngine(); const tokens = e.convert(key);
    check(`ambiguous ${key}`, tokens[0].source, 'ambiguous');
    check(`first preview ${key}`, e.text(), options[0]);
    check(`alternatives ${key}`, options.length >= 2 && new Set(options).size === options.length);
    e.choose(tokens[0].id, options[1]); check(`choose ${key}`, e.text(), options[1]);
  });
  const cases = {
    'ami tomake bhalobashi': 'আমি তোমাকে ভালোবাসি',
    'Ami banglay likhchi': 'আমি বাংলায় লিখছি',
    'o O': 'অ ও', 'ko kO': 'ক কো', 'kori': 'করি',
    'kh gh ch chh jh Th Dh th dh ph bh': 'খ ঘ ছ ছ ঝ ঠ ঢ থ ধ ফ ভ',
    'T D N Sh R Rh': 'ট ড ণ ষ ড় ঢ়',
    'a i I u U e oi ou rri': 'আ ই ঈ উ ঊ এ ঐ ঔ ঋ',
    'ka ki kI ku kU ke koi kou krri': 'কা কি কী কু কূ কে কই কৌ কৃ',
    'kkh kSh gg ng Ng H ^': 'ক্ষ ক্ষ জ্ঞ ং ঙ ঃ ঁ',
    'nd tr kr ky': 'ন্দ ত্র ক্র ক্য', 't`': 'ৎ',
    'tri pri sri': 'ত্রি প্রি শ্রি',
    'ami,\n\ttomake! 123 বাংলা 💚': 'আমি,\n\tতোমাকে! ১২৩ বাংলা 💚',
    '0123456789': '০১২৩৪৫৬৭৮৯', 'ami  123.45': 'আমি  ১২৩.৪৫',
    'ami.': 'আমি।', 'ami. tumi': 'আমি। তুমি', 'kori.kori': 'করি।করি',
    'mobile-ta': 'মোবাইলটা', 'doctor-er': 'ডাক্তারের', 'office-e': 'অফিসে',
    'khabar-er': 'খাবারের', 'bhalo-ta': 'ভালোটা',
    // Conjunct traps: র / clusters must keep their inherent vowel.
    'apnar': 'আপনার', 'apnara': 'আপনারা', 'apnar jonno': 'আপনার জন্য',
    'sorkar': 'সরকার', 'dorkar': 'দরকার', 'dorja': 'দরজা', 'tarpor': 'তারপর',
    'porpor': 'পরপর', 'khorcha': 'খরচ', 'ekbar': 'একবার', 'ekta': 'একটা',
    'rajniti': 'রাজনীতি', 'dhakna': 'ঢাকনা', 'kolkata': 'কলকাতা',
    'daktar': 'ডাক্তার', 'Daktar': 'ডাক্তার',
    // Verb suffixes sit on a syllable boundary, not a conjunct.
    'korbo': 'করবো', 'korbe': 'করবে', 'korte': 'করতে', 'korlam': 'করলাম',
    'korchi': 'করছি', 'korchen': 'করছেন', 'porte': 'পড়তে', 'parbe': 'পারবে',
    'bolte': 'বলতে', 'likhte': 'লিখতে', 'dekhte': 'দেখতে', 'thakte': 'থাকতে',
    'shunte': 'শুনতে', 'jante': 'জানতে', 'bujhte': 'বুঝতে', 'nambe': 'নামবে',
    // Vowels and ফ are covered by the rows above; these lock the hyphen join.
    'tumi-o': 'তুমিও', 'ami-o': 'আমিও',
    // English plurals (-s, -es, -ies), Banglish -r / silent-e -er, and stacked suffixes.
    'fundamentals': 'ফান্ডামেন্টালস', 'fundamental-s': 'ফান্ডামেন্টালস',
    'fundamentals-er': 'ফান্ডামেন্টালসের', 'fundamentalser': 'ফান্ডামেন্টালসের',
    'fundamentalsgulo': 'ফান্ডামেন্টালসগুলো',
    'models': 'মডেলস', 'computers': 'কম্পিউটারস', 'servers': 'সার্ভারস',
    'caches': 'ক্যাশেস', 'pages': 'পেজেস', 'services': 'সার্ভিসেস', 'houses': 'হাউজেস',
    'boxes': 'বক্সেস', 'classes': 'ক্লাসেস',
    'stories': 'স্টোরিজ', 'companies': 'কোম্পানিজ', 'countries': 'কান্ট্রিজ',
    'videos': 'ভিডিওস', 'videor': 'ভিডিওর', 'photor': 'ফটোর', 'shondhar': 'সন্ধ্যার',
    'rutir': 'রুটির', 'barir': 'বাড়ির', 'boner': 'বনের',
    'filer': 'ফাইলের', 'mobiler': 'মোবাইলের', 'tabler': 'টেবিলের', 'pager': 'পেজের',
    'ages': 'এইজেস', 'char': 'ছার',
    '': '', 'বাংলা — 💚': 'বাংলা — 💚',
  };
  Object.entries(cases).forEach(([key, value]) => check(`conversion ${key}`, text(key), value));

  // ---- যুক্তবর্ণ (conjunct) regression -------------------------------------
  // য-ফলা, র-ফলা, রেফ and হসন্ত clusters must shape correctly in the phonetic
  // fallback, and a ফলা must still take the following vowel as a কার (kya → ক্যা,
  // not ক্যআ; tri → ত্রি, not ত্রই). A ফলা closes the cluster, so bykti → ব্যক্তি.
  const conjunctPhonetic = {
    // য-ফলা (y after a consonant attaches as ্য)
    ky: 'ক্য', kya: 'ক্যা', bya: 'ব্যা', gya: 'গ্যা', tya: 'ত্যা', dya: 'দ্যা',
    mya: 'ম্যা', pya: 'প্যা', jya: 'জ্যা', sya: 'স্যা', bykti: 'ব্যক্তি', tyag: 'ত্যাগ',
    // র-ফলা (r after a consonant attaches as ্র)
    tr: 'ত্র', kr: 'ক্র', tri: 'ত্রি', pri: 'প্রি', sri: 'স্রি', kri: 'ক্রি',
    stri: 'স্ত্রি', stry: 'স্ত্রয়', kroy: 'ক্রয়',
    // রেফ (r before a consonant surfaces as রেফ)
    kormo: 'কর্ম', dhormo: 'ধর্ম', sorbo: 'সর্ব',
    // হসন্ত clusters (consonant + consonant)
    nd: 'ন্দ', kt: 'ক্ত', cch: 'চ্ছ', nn: 'ন্ন', kk: 'ক্ক', tt: 'ত্ত', dd: 'দ্দ',
    mm: 'ম্ম', ll: 'ল্ল', ss: 'স্স', pp: 'প্প', bb: 'ব্ব', jj: 'জ্জ',
    sundor: 'সুন্দর', bacca: 'বাচ্চা', condro: 'চন্দ্র', sondhi: 'সন্ধি', bidya: 'বিদ্যা',
    // single-rule conjuncts still win by longest match
    kkh: 'ক্ষ', kSh: 'ক্ষ', gg: 'জ্ঞ', ngk: 'ঙ্ক', ngg: 'ঙ্গ',
    // an intervening vowel (incl. inherent o) keeps the syllable open
    kor: 'কর', kolom: 'কলম', gorom: 'গরম'
  };
  Object.entries(conjunctPhonetic).forEach(([key, value]) => check(`conjunct phonetic ${key}`, BornotoronPhonetic(key), value));
  // Real conjunct words end-to-end (dictionary overrides + phonetic shaping).
  const conjunctWords = {
    onyo: 'অন্য', jukto: 'যুক্ত', jukti: 'যুক্তি', kontho: 'কণ্ঠ', kkhon: 'ক্ষণ',
    byabohar: 'ব্যবহার', bebohar: 'ব্যবহার', byakti: 'ব্যক্তি', byay: 'ব্যয়',
    vidya: 'বিদ্যা', chondro: 'চন্দ্র', shondhi: 'সন্ধি', griho: 'গৃহ', astro: 'অস্ত্র',
    sadhya: 'সাধ্য', stri: 'স্ত্রী', sotto: 'সত্য', nitto: 'নিত্য', bhaggo: 'ভাগ্য',
    swastho: 'স্বাস্থ্য', swagoto: 'স্বাগত', shongbad: 'সংবাদ', shongjog: 'সংযোগ',
    shongshar: 'সংসার', shongskriti: 'সংস্কৃতি', proshongo: 'প্রসঙ্গ', shongram: 'সংগ্রাম',
    shongbidhan: 'সংবিধান', shongshodhon: 'সংশোধন',
    stree: 'স্ত্রী', mitro: 'মিত্র', putro: 'পুত্র', indro: 'ইন্দ্র',
    shastro: 'শাস্ত্র', protyoy: 'প্রত্যয়', byakhya: 'ব্যাখ্যা', biggan: 'বিজ্ঞান',
    ggan: 'জ্ঞান', ongko: 'অঙ্ক', mukti: 'মুক্তি', kormo: 'কর্ম', dhormo: 'ধর্ম',
    shobdo: 'শব্দ', sorbo: 'সর্ব', tyag: 'ত্যাগ', kya: 'ক্যা', bykti: 'ব্যক্তি',
    condro: 'চন্দ্র', bidya: 'বিদ্যা', sondhi: 'সন্ধি', bacca: 'বাচ্চা', byoy: 'ব্যয়',
    ostro: 'অস্ত্র', sadhyo: 'সাধ্য', grriho: 'গৃহ', koNTho: 'কণ্ঠ', kkhoN: 'ক্ষণ', zukto: 'যুক্ত',
    grontho: 'গ্রন্থ'
  };
  Object.entries(conjunctWords).forEach(([key, value]) => check(`conjunct word ${key}`, text(key), value));

  check('numbers off', text('2026', false), '2026');
  check('personal beats built-in', text('tomake', true, { tomake: 'তোমাকেই' }), 'তোমাকেই');
  check('personal beats homophone', text('bon', true, { bon: 'বোন' }), 'বোন');
  check('personal with plural suffix', text('gadgets', true, { gadget: 'গ্যাজেট' }), 'গ্যাজেটস');
  check('personal beats homophone with suffix', text('boner', true, { bon: 'বোন' }), 'বোনের');
  {
    const hEngine = new BornotoronEngine();
    const hTokens = hEngine.convert('boner');
    check('homophone suffix stays ambiguous', hTokens[0].source, 'ambiguous');
    check('homophone suffix options', JSON.stringify(hTokens[0].options), JSON.stringify(['বনের', 'বোনের']));
  }
  check('prototype names are safe', typeof text('constructor toString __proto__'), 'string');
  const e = new BornotoronEngine();
  e.convert('ami bon bhalo');
  const first = e.tokens[0], bon = e.tokens[2], last = e.tokens[4];
  e.choose(bon.id, 'বোন'); e.convert('tumi bon bhalo');
  check('suffix ID preserved', e.tokens[4].id, last.id);
  check('occurrence choice preserved', e.tokens[2].text, 'বোন');
  e.convert('tumi bon khub bhalo'); check('middle insertion suffix preserved', e.tokens[6].id, last.id);
  check('changed prefix replaced', e.tokens[0].id !== first.id);
  e.setPersonal({ bon: 'বোন' }); e.convert('bon'); check('personal invalidates cache', e.text(), 'বোন');
  const long = 'ami tomake bhalobashi. '.repeat(2500);
  const start = performance.now(); e.convert(long); const originalIds = e.tokens.slice(0, 10).map(t => t.id).join(',');
  const before = e.cache.size; e.convert(long + 'bhalo');
  check('long edit keeps prefix', e.tokens.slice(0, 10).map(t => t.id).join(','), originalIds);
  check('long edit only adds changed cache word', e.cache.size <= before + 1);
  lines.push(`Engine: ${long.length.toLocaleString()} characters + incremental edit in ${(performance.now() - start).toFixed(1)} ms.`);
  lines.push(`Dictionary: ${Object.keys(dict.overrides).length} overrides; ${Object.keys(dict.homophones).length} ambiguity groups.`);
  // WCAG relative luminance, not subjective visual contrast estimates.
  function luminance(hex) {
    const values = hex.match(/[a-f\d]{2}/gi).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
  }
  function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  [
    ['light accent / silver', '#04684c', '#edf0f2'],
    ['light accent / panel', '#04684c', '#e6ecee'],
    ['light green text / surface', '#04684c', '#fafcfd'],
    ['light button', '#ffffff', '#04684c'],
    ['light secondary text', '#59646b', '#e6ecee'],
    ['dark accent / card', '#52cc9d', '#161b22'],
    ['dark secondary text', '#a7b0ba', '#161b22'],
    ['dark button', '#52cc9d', '#21262d']
  ].forEach(([name, fg, bg]) => { const ratio = contrast(fg, bg); check(`WCAG AA ${name}`, ratio >= 4.5); lines.push(`${name}: ${ratio.toFixed(2)}:1`); });

  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const keys = ['draft', 'history', 'personal', 'theme', 'digits'].map(key => 'bornotoron.' + key);
  let backup, frame;
  if (location.protocol !== 'file:') {
    try {
      backup = keys.map(key => [key, localStorage.getItem(key)]);
      keys.forEach(key => localStorage.removeItem(key));
      localStorage.setItem('bornotoron.theme', 'light');
      frame = document.createElement('iframe'); frame.title = 'Bornotoron interface test'; frame.src = 'index.html';
      const loaded = new Promise((resolve, reject) => { frame.onload = resolve; setTimeout(() => reject(new Error('UI load timed out')), 15000); });
      document.getElementById('ui-test-host').append(frame); await loaded; await pause(200);
      const w = frame.contentWindow, d = frame.contentDocument, get = id => d.getElementById(id);
      // Dispatch the event the UI listens for on this engine (Pointer Events: Safari 13+).
      const press = target => {
        if (typeof w.PointerEvent === 'function') target.dispatchEvent(new w.PointerEvent('pointerdown', { bubbles: true }));
        else target.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true }));
      };
      async function type(value) { get('banglish-input').value = value; get('banglish-input').dispatchEvent(new w.Event('input', { bubbles: true })); await pause(100); }
      // The counter updates in the next animation frame; poll briefly instead of
      // assuming a fixed delay. Without Intl.Segmenter the documented fallback counts
      // letter/digit code points, so those engines get their own expected values.
      const graphemeCounter = typeof w.Intl.Segmenter === 'function';
      const counterValue = async expected => {
        const deadline = Date.now() + 2000;
        while (Date.now() < deadline) {
          if (get('output-counter').textContent === expected) return expected;
          await pause(30);
        }
        return get('output-counter').textContent;
      };
      const counterCheck = async (name, grapheme, codePoint, outputText) => {
        const expected = graphemeCounter ? grapheme : codePoint;
        if (outputText) {
          const deadline = Date.now() + 2000;
          while (get('bangla-output').textContent !== outputText && Date.now() < deadline) await pause(30);
        }
        check(name, await counterValue(expected), expected);
      };
      check('initial sample renders', get('bangla-output').textContent, 'আমি বাংলায় লিখছি');
      check('initial input sentence', get('banglish-input').value, 'Ami banglay likhchi');
      check('Banglish panel label', d.querySelector('.panel-label').textContent, 'BANGLISH INPUT');
      check('input helper copy', d.querySelector('.input-hint').textContent, 'Write naturally. We’ll handle the letters.');
      check('Privacy title case', get('privacy-button').textContent, 'Privacy & Local Data');
      check('Report title case', get('report-button').textContent, 'Report an Issue');
      check('updated feature heading', d.querySelector('.benefits h3').textContent, 'লিখলেই ফুটে উঠুক বাংলা');
      check('logo tile is transparent', w.getComputedStyle(d.querySelector('.brand-mark')).backgroundColor, 'rgba(0, 0, 0, 0)');
      check('balanced desktop logo size', w.getComputedStyle(d.querySelector('.brand-mark')).width, '36px');
      check('logo asset path', d.querySelector('.brand-mark img').getAttribute('src'), 'Assets/Logos/Bornotoron-Logo.svg');
      // The enhanced favicon is a runtime PNG Blob; data-source holds the static SVG.
      check('favicon asset path', d.querySelector('#site-favicon').dataset.source, 'Assets/Icons/Bornotoron-Favicon-SVG.svg');
      // Inspect real alpha values, not a white checkerboard or a CSS trick.
      for (const path of ['Assets/Logos/Bornotoron-Logo.png', 'Assets/Logos/Bornotoron-Logo.svg']) {
        const image = new w.Image(); image.src = path; await image.decode();
        const canvas = d.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d', { willReadFrequently: true }); context.drawImage(image, 0, 0);
        const pixel = (x, y) => context.getImageData(Math.floor(x * canvas.width), Math.floor(y * canvas.height), 1, 1).data;
        check(`${path} transparent outer background`, pixel(.02, .02)[3] <= 5);
        check(`${path} transparent inner cutout`, pixel(.52, .52)[3] <= 5);
        const green = pixel(.25, .5);
        check(`${path} green mark retained`, green[3] >= 250 && green[1] > green[0] && green[1] > green[2]);
      }
      {
        const path = 'Assets/Icons/Bornotoron-Favicon-SVG.svg';
        const image = new w.Image(); image.src = path; await image.decode();
        const canvas = d.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d', { willReadFrequently: true }); context.drawImage(image, 0, 0);
        const pixel = (x, y) => context.getImageData(Math.floor(x * canvas.width), Math.floor(y * canvas.height), 1, 1).data;
        check(`${path} rounded corner alpha`, pixel(.02, .02)[3] <= 5);
        check(`${path} white rounded tile`, pixel(.4, .3)[0] >= 250 && pixel(.4, .3)[1] >= 250 && pixel(.4, .3)[2] >= 250 && pixel(.4, .3)[3] >= 250);
        const green = pixel(.3, .5);
        check(`${path} vector green mark`, green[3] >= 250 && green[1] > green[0] && green[1] > green[2]);
      }
      function assertArrowGap(label) {
        const a = d.querySelector('.input-card').getBoundingClientRect();
        const arrow = d.querySelector('.conversion-bridge').getBoundingClientRect();
        const b = d.querySelector('.output-card').getBoundingClientRect();
        const mobile = w.matchMedia('(max-width: 700px)').matches;
        check(`${label} arrow clears input card`, mobile ? arrow.top - a.bottom >= 9 : arrow.left - a.right >= 9);
        check(`${label} arrow clears output card`, mobile ? b.top - arrow.bottom >= 9 : b.left - arrow.right >= 9);
      }
      assertArrowGap('desktop');
      check('browser title uses en dash', d.title, 'বর্ণতরণ – বাংলা লেখার সহজ পথ');
      check('requested light accent', w.getComputedStyle(d.documentElement).getPropertyValue('--accent').trim(), '#04684c');
      check('silver background token', w.getComputedStyle(d.documentElement).getPropertyValue('--bg').trim(), '#edf0f2');
      check('copyright footer', d.querySelector('.site-footer > p').textContent, `© ${new Date().getFullYear()} Bornotoron.`);
      check('larger footer type', w.getComputedStyle(d.querySelector('.site-footer')).fontSize, '12px');
      check('light theme shows sun', w.getComputedStyle(d.querySelector('.sun-icon')).opacity, '1');
      check('light theme hides moon', w.getComputedStyle(d.querySelector('.moon-icon')).opacity, '0');
      check('footer repository URL', d.querySelector('.footer-github').href, 'https://github.com/TajkirHossen-14/Bornotoron');
      check('issue tracker URL', get('github-issues').href, 'https://github.com/TajkirHossen-14/Bornotoron/issues/new');
      await type('amar bon bhalo ache');
      check('live output', get('bangla-output').textContent, 'আমার বন ভালো আছে');
      await counterCheck('character counter counts letters only', '৯ অক্ষর · ৪ শব্দ', '১৩ অক্ষর · ৪ শব্দ');
      check('counter tooltip shows visible total', get('output-counter').title, graphemeCounter ? 'স্পেস ও যতিচিহ্নসহ মোট ১২' : 'স্পেস ও যতিচিহ্নসহ মোট ১৬');
      check('ambiguous word underlined', !!get('bangla-output').querySelector('.ambiguous'));
      get('bangla-output').querySelector('.ambiguous').click(); await pause(50);
      check('popover opens', get('word-popover').hidden, false);
      get('word-options').children[1].click();
      check('option replaces word', get('bangla-output').textContent, 'আমার বোন ভালো আছে');
      check('remember offered', get('remember-prompt').hidden, false);
      get('remember-button').click(); await pause(200);
      check('personal saved', JSON.parse(localStorage.getItem('bornotoron.personal')).bon, 'বোন');
      await type('bon 123'); check('future personal conversion', get('bangla-output').textContent, 'বোন ১২৩');
      await counterCheck('counter counts Bangla digits', '৫ অক্ষর · ২ শব্দ', '৬ অক্ষর · ২ শব্দ');
      get('number-toggle').click(); check('number toggle', get('bangla-output').textContent, 'বোন 123');
      await counterCheck('counter follows Latin digits', '৫ অক্ষর · ২ শব্দ', '৬ অক্ষর · ২ শব্দ');
      get('bangla-output').querySelector('.output-word').click(); await pause(30);
      get('correction-input').value = 'বোনটি';
      get('correction-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
      check('manual word correction', get('bangla-output').textContent, 'বোনটি 123');
      get('forget-button').click(); await pause(200);
      check('dismiss popover', get('word-popover').hidden);
      await pause(1900);
      check('history persists', JSON.parse(localStorage.getItem('bornotoron.history')).length > 0);
      get('history-toggle').click(); check('history opens', get('history-content').classList.contains('is-open'));
      get('rules-link').click(); check('cheat opens', get('cheat-content').classList.contains('is-open'));
      get('tab-consonants').click(); check('mapping tab', get('tab-consonants').getAttribute('aria-selected'), 'true');
      get('theme-toggle').click(); check('theme toggles', d.documentElement.dataset.theme, 'dark');
      check('theme saved', localStorage.getItem('bornotoron.theme'), 'dark');
      await pause(350);
      check('requested dark accent', w.getComputedStyle(d.documentElement).getPropertyValue('--accent').trim(), '#52cc9d');
      check('dark theme shows moon', w.getComputedStyle(d.querySelector('.moon-icon')).opacity, '1');
      check('dark theme hides sun', w.getComputedStyle(d.querySelector('.sun-icon')).opacity, '0');
      for (const [selector, expected] of [['body', '13,17,23'], ['.input-card', '22,27,34'], ['.output-card', '22,27,34'], ['.copy-button', '33,38,45'], ['.feature-icon', '22,27,34']]) {
        const channels = w.getComputedStyle(d.querySelector(selector)).backgroundColor.match(/\d+/g).slice(0, 3);
        check(`GitHub-dark surface ${selector}`, channels.join(','), expected);
      }
      // Functional breakpoint test; visual QA separately captures the real page
      // with the tool's mobile viewport, not this iframe as a screenshot stand-in.
      frame.style.width = '390px'; await pause(150);
      assertArrowGap('mobile');
      get('banglish-input').style.height = '300px'; await pause(50);
      assertArrowGap('mobile resized input');
      get('banglish-input').style.height = '';
      check('mobile menu starts collapsed', get('menu-toggle').getAttribute('aria-expanded'), 'false');
      check('closed mobile nav inert', isInert(get('navigation')));
      get('menu-toggle').click(); await pause(350);
      check('hamburger opens', get('menu-toggle').getAttribute('aria-expanded'), 'true');
      check('open menu accessible', isInert(get('navigation')), false);
      check('mobile menu contains theme control', get('navigation').contains(get('theme-toggle')));
      check('mobile menu visibly expanded', w.getComputedStyle(get('navigation')).visibility, 'visible');
      get('theme-toggle').click();
      check('theme works inside hamburger', d.documentElement.dataset.theme, 'light');
      get('theme-toggle').click();
      get('rules-link').focus();
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      check('Escape closes hamburger', get('menu-toggle').getAttribute('aria-expanded'), 'false');
      check('Escape restores focus', d.activeElement.id, 'menu-toggle');
      get('menu-toggle').click();
      press(d.querySelector('main'));
      check('outside press closes hamburger', isInert(get('navigation')));
      get('menu-toggle').click(); get('rules-link').click();
      check('menu selection closes hamburger', isInert(get('navigation')));
      get('menu-toggle').click();
      const repository = get('nav-github');
      check('Bengali mobile GitHub label', repository.querySelector('.mobile-nav-label').textContent, 'গিটহাব');
      check('real repository destination', repository.href, 'https://github.com/TajkirHossen-14/Bornotoron');
      check('repository opens safely in new tab', repository.target === '_blank' && repository.rel.includes('noopener'));
      repository.addEventListener('click', event => event.preventDefault(), { once: true });
      repository.click();
      check('GitHub selection closes hamburger', isInert(get('navigation')));
      frame.style.width = '100%'; await pause(150);
      check('desktop nav is not inert', isInert(get('navigation')), false);
      get('report-button').click(); check('report dialog opens', get('report-dialog').open);
      get('report-dialog').close();
      await type('ami   banglay');
      await counterCheck('spaces are not counted as letters', '৫ অক্ষর · ২ শব্দ', '১০ অক্ষর · ২ শব্দ', 'আমি   বাংলায়');
      await type('ami. tumi!');
      await counterCheck('punctuation is not counted as letters', '৪ অক্ষর · ২ শব্দ', '৭ অক্ষর · ২ শব্দ', 'আমি। তুমি!');
      get('clear-button').click(); check('clear output', get('bangla-output').textContent, '');
      await counterCheck('counter resets on clear', '০ অক্ষর · ০ শব্দ', '০ অক্ষর · ০ শব্দ');
      check('empty copy disabled', get('copy-button').disabled);
      get('history-list').querySelector('button').click();
      check('history exact correction restored', get('bangla-output').textContent, 'বোনটি 123');
      // Stub only clipboard transport; verify the real copy handler and UI.
      let copiedText = '';
      Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: async value => { copiedText = value; } } });
      get('copy-button').click(); await pause(100);
      check('clipboard payload', copiedText, 'বোনটি 123');
      check('copied state', get('copy-button').classList.contains('copied'));
      await pause(1600); check('copy state resets', get('copy-button').classList.contains('copied'), false);
      // Verify actual browser download Blob without opening a save dialog.
      let blob, filename;
      w.URL.createObjectURL = value => { blob = value; return 'blob:test'; };
      w.HTMLAnchorElement.prototype.click = function () { filename = this.download; };
      get('download-button').click();
      check('download menu offers image, PDF and text', get('download-menu').querySelectorAll('.download-option').length, 3);
      get('download-txt').click();
      check('download filename', /^bornotoron-.*\.txt$/.test(filename));
      check('download contents', (await blob.text()).replace(/^\uFEFF/, ''), 'বোনটি 123');
      get('download-button').click();
      get('download-pdf').click();
      const pdfDeadline = Date.now() + 8000;
      while (!/\.pdf$/.test(filename) && Date.now() < pdfDeadline) await pause(50);
      check('pdf filename', /^bornotoron-.*\.pdf$/.test(filename));
      check('pdf mime type', blob.type, 'application/pdf');
      const pdfText = await blob.text();
      check('pdf header', pdfText.slice(0, 8), '%PDF-1.4');
      check('pdf has one page per rendered sheet', pdfText.indexOf('/Type /Page ') > 0 && pdfText.indexOf('/DCTDecode') > 0 && pdfText.indexOf('/MediaBox [0 0 595.28 841.89]') > 0);
      check('pdf closes with EOF marker', /%%EOF\s*$/.test(pdfText));
      check('download menu closed after choosing PDF', get('download-button').getAttribute('aria-expanded'), 'false');
      get('issue-details').value = 'Menu test report';
      get('issue-details').dispatchEvent(new w.Event('input', { bubbles: true }));
      const issueUrl = new w.URL(get('github-issues').href);
      check('issue report prefilled on GitHub', issueUrl.searchParams.get('body'), 'Menu test report');
      check('issue prefill status shown', get('issue-link-status').hidden, false);
      get('download-report').click();
      check('issue report filename', filename, 'bornotoron-issue-report.txt');
      const reportText = await blob.text();
      check('issue report contains only supplied description', reportText.includes('Menu test report') && !reportText.includes('বোনটি 123'));
      get('copy-report').click(); await pause(100);
      check('issue report clipboard excludes editor text', copiedText.includes('Menu test report') && !copiedText.includes('বোনটি 123'));
      check('issue report copied state', get('copy-report').classList.contains('copied'));
      await pause(1600); check('issue report copy state resets', get('copy-report').classList.contains('copied'), false);
      get('issue-details').value = 'ব'.repeat(5000);
      get('issue-details').dispatchEvent(new w.Event('input', { bubbles: true }));
      check('long issue uses GitHub fallback', get('github-issues').href, 'https://github.com/TajkirHossen-14/Bornotoron/issues/new');
      check('long issue fallback explained', get('issue-link-status').textContent.includes('too long'));
      get('issue-details').value = '';

      const manifestUrl = new w.URL('Assets/Icons/site.webmanifest', w.location.href);
      const manifestResponse = await w.fetch(manifestUrl.href);
      check('PWA manifest loads', manifestResponse.ok);
      const manifest = await manifestResponse.json();
      check('PWA manifest name', manifest.name, 'Bornotoron');
      check('PWA manifest display', manifest.display, 'standalone');
      check('PWA manifest theme color', manifest.theme_color, '#04684c');
      check('PWA manifest start URL', new w.URL(manifest.start_url, manifestUrl.href).pathname, new w.URL('./', w.location.href).pathname);
      check('PWA manifest scope', new w.URL(manifest.scope, manifestUrl.href).pathname, new w.URL('./', w.location.href).pathname);
      check('PWA manifest id', new w.URL(manifest.id, manifestUrl.href).pathname, new w.URL('./', w.location.href).pathname);
      check('PWA maskable icon', manifest.icons.some(icon => icon.purpose === 'maskable' && icon.sizes === '512x512'));
      for (const icon of manifest.icons) {
        const iconResponse = await w.fetch(new w.URL(icon.src, manifestUrl.href).href);
        check(`PWA icon ${icon.sizes} ${icon.purpose}`, iconResponse.ok);
      }

      if ('serviceWorker' in w.navigator && 'caches' in w) {
        let registration = null;
        const deadline = Date.now() + 10000;
        while (Date.now() < deadline) {
          registration = await w.navigator.serviceWorker.getRegistration();
          if (registration && registration.active) break;
          await pause(100);
        }
        check('service worker active', !!(registration && registration.active));
        if (registration && registration.active) {
          check('service worker scope', new w.URL(registration.scope).pathname, new w.URL('./', w.location.href).pathname);
          check('service worker script', registration.active.scriptURL.endsWith('/sw.js'));
          const cacheNames = await w.caches.keys();
          const shellCacheName = cacheNames.find(name => /^bornotoron-shell-v\d+$/.test(name));
          check('versioned app shell cache', !!shellCacheName);
          if (shellCacheName) {
            const shellCache = await w.caches.open(shellCacheName);
            for (const path of ['./', 'index.html', 'style.css', 'js/main.js', 'Assets/Icons/site.webmanifest']) {
              const cached = await shellCache.match(new w.URL(path, w.location.href).href);
              check(`offline cache ${path}`, !!cached);
            }
          }
          const staleCacheName = `bornotoron-shell-v0-test-${Date.now()}`;
          await w.caches.open(staleCacheName);
          const channel = new w.MessageChannel();
          let pruneReplied = false;
          channel.port1.onmessage = () => { pruneReplied = true; };
          registration.active.postMessage({ type: 'PRUNE_OLD_CACHES' }, [channel.port2]);
          const pruneDeadline = Date.now() + 3000;
          while (!pruneReplied && Date.now() < pruneDeadline) await pause(50);
          check('cache prune acknowledgement', pruneReplied);
          check('stale cache removed', !(await w.caches.keys()).includes(staleCacheName));
          channel.port1.close();
        }
      } else lines.push('PWA suite skipped: service worker or Cache Storage unavailable.');

      const reloaded = new Promise(resolve => { frame.onload = resolve; }); frame.contentWindow.location.reload(); await reloaded; await pause(200);
      check('draft survives reload', frame.contentDocument.getElementById('bangla-output').textContent, 'বোনটি 123');
      check('theme survives reload', frame.contentDocument.documentElement.dataset.theme, 'dark');
      frame.contentDocument.getElementById('clear-history').click();
      check('history cleared', JSON.parse(localStorage.getItem('bornotoron.history')).length, 0);
      lines.push('Real UI: typing, alternatives, corrections, local learning, digits, history, tabs, themes, clipboard, report actions, PWA cache, and reload verified.');
    } catch (error) { check('UI integration suite', error.message, 'no errors'); }
    finally {
      if (frame) frame.remove(); await pause(100);
      if (backup) backup.forEach(([key, value]) => value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value));
    }
  } else lines.push('UI suite skipped on file://; serve statically to test same-origin iframe interactions.');
  const summary = `${passed} passed · ${failed} failed`;
  const el = document.getElementById('test-summary'); el.textContent = summary; el.className = failed ? 'fail' : 'pass'; el.dataset.complete = 'true';
  document.getElementById('test-results').textContent = lines.join('\n');
  console.log('BORNOTORON TESTS: ' + summary + '\n' + lines.join('\n'));
})();
