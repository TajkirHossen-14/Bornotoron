/* Pure conversion engine: no DOM, network, or storage dependencies.
 * API: new BornotoronEngine(personalOverrides).convert(text, bengaliDigits)
 * A word's case is ignored ONLY for dictionary lookup, not phonetic matching. */
(function () {
  'use strict';
  const rules = window.BornotoronRules;
  const dictionary = window.BornotoronDictionary;
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  // Sort once. Aspirates, diphthongs and conjunct patterns win over prefixes.
  // Object.assign (not spread syntax) keeps the script parseable on older engines.
  const patternTable = Object.assign(Object.create(null), rules.vowels, rules.consonants, rules.symbols);
  const patterns = Object.keys(patternTable)
    .sort((a, b) => b.length - a.length);

  // যুক্তবর্ণ (conjuncts) are formed inside phonetic(): when one consonant
  // follows another with no vowel between, they join with হসন্ত (্). Multi-letter
  // patterns such as kkh/kSh (ক্ষ), gg (জ্ঞ), ngk (ঙ্ক) and chh (ছ) are single
  // rules and win by longest-match before any conjunct logic runs.

  function phonetic(word) {
    // Two independent states drive conjunct shaping:
    //  consonantPending – a consonant/cluster was just written and its inherent
    //                     vowel is still open, so the next vowel attaches as a কার.
    //  conjunctPending  – the last consonant can still take another consonant, so
    //                     the next consonant joins with হসন্ত to form a যুক্তবর্ণ.
    // A ফলা (্য / ্র) keeps the vowel open but closes the cluster to further
    // consonants: bykti → ব্যক্তি (ব্য + ক্ত), tri → ত্রি, kya → ক্যা.
    let output = '', consonantPending = false, conjunctPending = false;
    // Verb suffixes (kor+bo → করবো, kor+te → করতে) sit on a syllable boundary,
    // not a conjunct, so they must be emitted as whole written forms.
    const verbStem = (rules.verbStems || rules.futureStems).find(stem => word.startsWith(stem) && rules.verbSuffixes.includes(word.slice(stem.length)));
    for (let i = 0; i < word.length;) {
      if (verbStem && i === verbStem.length) {
        const form = rules.verbSuffixForms[word.slice(verbStem.length)];
        if (form) { output += form; i = word.length; continue; }
        consonantPending = false;
        conjunctPending = false;
      }
      const pattern = patterns.find(p => word.startsWith(p, i));
      if (!pattern) {
        const char = word[i];
        // Ordinary uppercase letters are accepted without erasing T/D/N/O/I/U.
        output += /[A-Z]/.test(char) ? phonetic(char.toLowerCase()) : char;
        consonantPending = conjunctPending = /[A-Z]/.test(char);
        i++;
        continue;
      }
      if (own(rules.vowels, pattern)) {
        const [independent, kar] = rules.vowels[pattern];
        // o after a consonant closes its inherent vowel, without adding ো.
        output += consonantPending ? kar : independent;
        consonantPending = false;
        conjunctPending = false;
      } else if (own(rules.consonants, pattern)) {
        let letter = rules.consonants[pattern];
        if (letter === 'ং') {
          output += letter;
          consonantPending = false;
          conjunctPending = false;
        } else if (pattern === 'rr') {
          // রেফ/রহসন্ত: র + হসন্ত
          output += 'র';
          output += '্';
          consonantPending = false;
          conjunctPending = false;
        } else {
          // য-ফলা: y after a consonant attaches as ্য, not the independent য়.
          const jaFola = pattern === 'y' && conjunctPending;
          // র-ফলা: r after a consonant attaches as ্র.
          const raFola = pattern === 'r' && conjunctPending;
          if (jaFola) letter = 'য';
          // A consonant directly after another consonant joins with হসন্ত to form
          // a যুক্তবর্ণ: nd → ন্দ, kt → ক্ত, cch → চ্ছ, kormo → কর্ম (রেফ),
          // tr → ত্র (র-ফলা), ky → ক্য (য-ফলা). An intervening vowel — including
          // the inherent-vowel o — resets both states, so kor → কর and kolom →
          // কলম stay open instead of collapsing into a cluster.
          output += (conjunctPending ? '্' : '') + letter;
          consonantPending = letter !== 'ও';
          // A ফলা completes the cluster, so the next consonant starts fresh.
          conjunctPending = !(jaFola || raFola);
        }
      } else {
        output += rules.symbols[pattern];
        consonantPending = false;
        conjunctPending = false;
      }
      i += pattern.length;
    }
    return output;
  }

  const BANGLA_VOWEL_END = /[\u0985-\u0994\u09BE-\u09CC\u09D7]$/;
  const BANGLA_I_END = /[\u0987\u0988\u09BF\u09C0]$/;
  const BANGLA_SIBILANT_END = /[\u099A\u099B\u099C\u09B6\u09B7\u09B8]$/;
  const SUFFIX_RULES = [
    { suffix: 'gulote', replacement: 'গুলোতে' },
    { suffix: 'guloke', replacement: 'গুলোকে' },
    { suffix: 'gulor', replacement: 'গুলোর' },
    { suffix: 'gulai', replacement: 'গুলোই' },
    { suffix: 'gulo', replacement: 'গুলো' },
    { suffix: 'take', replacement: 'টাকে' },
    { suffix: 'toke', replacement: 'টাকে' },
    { suffix: 'tate', replacement: 'টাতে' },
    { suffix: 'tote', replacement: 'টোতে' },
    { suffix: 'tar', replacement: 'টার' },
    { suffix: 'ter', replacement: 'টির' },
    { suffix: 'ta', replacement: 'টা' },
    { suffix: 'ti', replacement: 'টি' },
    { suffix: 'ke', replacement: 'কে' },
    { suffix: 'e', replacement: 'ে' },
    { suffix: 'er', replacement: 'ের' },
    { suffix: 'ar', replacement: 'ার' },
    { suffix: 'or', replacement: 'োর' },
    // X-o → Xও ("tumi-o" → তুমিও). Kept last so every longer suffix,
    // including -or and -e, still wins when both could match.
    { suffix: 'o', replacement: 'ও' },
  ];

  function lookupBase(personal, base) {
    if (own(personal, base)) return { text: personal[base], source: 'personal' };
    if (own(dictionary.overrides, base)) return { text: dictionary.overrides[base], source: 'dictionary' };
    if (own(dictionary.homophones, base)) {
      const options = dictionary.homophones[base];
      return { text: options[0], source: 'ambiguous', options };
    }
    return null;
  }

  function appendSuffix(resolved, suffix) {
    if (resolved.options) {
      const options = resolved.options.map(option => option + suffix);
      return { text: options[0], source: 'ambiguous', options };
    }
    return { text: resolved.text + suffix, source: resolved.source };
  }

  function resolvePlural(personal, word) {
    if (word.length >= 5 && word.endsWith('ies')) {
      const hit = lookupBase(personal, word.slice(0, -3).replace(/-$/, '') + 'y');
      if (hit && BANGLA_I_END.test(hit.text)) return appendSuffix(hit, 'জ');
    }
    if (word.length >= 5 && word.endsWith('es')) {
      const base = word.slice(0, -2).replace(/-$/, '');
      if (/(?:s|x|z|ch|sh)$/.test(base)) {
        const hit = lookupBase(personal, base);
        if (hit && !BANGLA_VOWEL_END.test(hit.text)) return appendSuffix(hit, 'েস');
      }
    }
    if (word.length >= 4 && word.endsWith('s')) {
      const base = word.slice(0, -1).replace(/-$/, '');
      if (base.length < 3) return null;
      const hit = lookupBase(personal, base);
      if (!hit) return null;
      if (/(?:ce|ge|se|ze|che|she)$/.test(base)) {
        if (hit.options) {
          const filtered = [];
          for (const option of hit.options) {
            if (BANGLA_SIBILANT_END.test(option)) filtered.push(option + 'েস');
            else if (!BANGLA_VOWEL_END.test(option)) filtered.push(option + 'স');
          }
          if (!filtered.length) return null;
          return filtered.length > 1
            ? { text: filtered[0], source: 'ambiguous', options: filtered }
            : { text: filtered[0], source: 'dictionary' };
        }
        if (BANGLA_SIBILANT_END.test(hit.text)) return appendSuffix(hit, 'েস');
        if (BANGLA_VOWEL_END.test(hit.text)) return null;
      }
      return appendSuffix(hit, 'স');
    }
    return null;
  }

  function resolveSuffix(personal, word) {
    for (const rule of SUFFIX_RULES) {
      if (word.length > rule.suffix.length && word.endsWith(rule.suffix)) {
        const base = word.slice(0, -rule.suffix.length).replace(/-$/, '');
        const hit = lookupBase(personal, base);
        if (hit) return appendSuffix(hit, rule.replacement);
        // Silent-e English bases + Banglish -er (filer → ফাইলের, mobiler → মোবাইলের).
        // Skip doubled consonants (matte/matter) and vowel-ending Bangla outputs.
        if (rule.suffix === 'er' && !word.includes('-') && base.length >= 3 && !/([a-z])\1$/.test(base)) {
          const silentEHit = lookupBase(personal, base + 'e');
          if (silentEHit && !BANGLA_VOWEL_END.test(silentEHit.text)) return appendSuffix(silentEHit, rule.replacement);
        }
        // Stacked plural + Banglish suffix (fundamentals-er → ফান্ডামেন্টালসের).
        const pluralHit = resolvePlural(personal, base);
        if (pluralHit) return appendSuffix(pluralHit, rule.replacement);
      }
    }
    // Vowel-ending bases take Banglish -r directly (photor → ফটোর, videor → ভিডিওর).
    // Guard short 1-2 char words and cha (চা-এর is chayer, while char means চার/ছাড়).
    if (!word.includes('-') && word.length >= 4 && word.endsWith('r')) {
      const base = word.slice(0, -1);
      if (base !== 'cha') {
        const hit = lookupBase(personal, base);
        if (hit && BANGLA_VOWEL_END.test(hit.text)) return appendSuffix(hit, 'র');
      }
    }
    return resolvePlural(personal, word);
  }

  class BornotoronEngine {
    constructor(personal = {}) {
      this.cache = new Map();
      this.tokens = [];
      this.nextId = 0;
      this.setPersonal(personal);
    }
    setPersonal(personal) {
      this.personal = Object.assign(Object.create(null), personal);
      this.cache.clear();
      this.tokens = [];
    }
    resolve(word) {
      if (this.cache.has(word)) return this.cache.get(word);
      const key = word.toLowerCase();
      let result;
      // Priority: capital acronym → abbreviation → personal learning →
      // curated spelling → ambiguity → suffix → rules.
      if (own(rules.uppercaseForms, word)) result = { text: rules.uppercaseForms[word], source: 'dictionary' };
      else if (own(rules.abbreviations, word)) {
        const abbr = rules.abbreviations[word];
        result = Array.isArray(abbr)
          ? { text: abbr[0], source: 'ambiguous', options: abbr }
          : { text: abbr, source: 'dictionary' };
      }
      else if (own(this.personal, key)) result = { text: this.personal[key], source: 'personal' };
      else if (own(dictionary.overrides, key)) result = { text: dictionary.overrides[key], source: 'dictionary' };
      else if (own(dictionary.homophones, key)) {
        result = { text: dictionary.homophones[key][0], source: 'ambiguous', options: dictionary.homophones[key] };
      } else {
        const suffixed = resolveSuffix(this.personal, key);
        if (suffixed) result = suffixed;
        // A hyphen that matches no suffix rule is a soft join: resolve each
        // part on its own and concatenate. phonetic() would otherwise copy the
        // hyphen straight into the Bangla output (tumi-o → তুমি-অ).
        else if (key.includes('-')) result = this.resolveHyphen(key);
        else result = { text: phonetic(word), source: 'phonetic' };
      }
      if (this.cache.size > 12000) this.cache.clear();
      this.cache.set(word, result);
      return result;
    }
    // Each part goes through resolve() again, so dictionary entries, homophones
    // and suffix rules still apply per part; the hyphen itself is dropped.
    resolveHyphen(word) {
      let text = '';
      for (const part of word.split('-')) {
        if (!part) continue;
        text += this.resolve(part).text;
      }
      return { text, source: 'phonetic' };
    }
    convert(text, bengaliDigits = true) {
      // A known abbreviation such as "Dr." must stay one token: otherwise the
      // stop tokenises on its own and turns into দাঁড়ি (।) instead of a stop.
      const abbrevKeys = Object.keys(rules.abbreviations || {})
        .sort((a, b) => b.length - a.length)
        .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const tokenizer = abbrevKeys.length
        ? new RegExp(abbrevKeys.join('|') + '|[A-Za-z^`]+(?:-[A-Za-z^`]+)*|[0-9]+|[^A-Za-z^`0-9]+', 'g')
        : /[A-Za-z^`]+(?:-[A-Za-z^`]+)*|[0-9]+|[^A-Za-z^`0-9]+/g;
      const parts = text.match(tokenizer) || [];
      const old = this.tokens;
      let prefix = 0, suffix = 0;
      const same = (token, raw) => token && token.raw === raw && token.digits === bengaliDigits;
      while (prefix < parts.length && same(old[prefix], parts[prefix])) prefix++;
      while (suffix < parts.length - prefix && suffix < old.length - prefix &&
        same(old[old.length - 1 - suffix], parts[parts.length - 1 - suffix])) suffix++;
      // Unchanged prefix/suffix tokens retain IDs and occurrence-specific choices.
      this.tokens = parts.map((raw, index) => {
        if (index < prefix) return old[index];
        if (index >= parts.length - suffix) return old[old.length - (parts.length - index)];
        const isWord = /^[A-Za-z^`]+(?:-[A-Za-z^`]+)*$/.test(raw) || own(rules.abbreviations || {}, raw);
        const isDecimalDot = raw === '.' && /^[0-9]+$/.test(parts[index - 1]) && /^[0-9]+$/.test(parts[index + 1]);
        const result = isWord ? this.resolve(raw) : {
          text: (isDecimalDot ? raw : raw.replace(/\./g, '।')).replace(bengaliDigits ? /[0-9]/g : /(?!)/g, n => rules.digits[Number(n)]),
          source: 'separator'
        };
        return Object.assign({ raw, isWord, id: ++this.nextId, digits: bengaliDigits }, result);
      });
      return this.tokens;
    }
    text() { return this.tokens.map(token => token.text).join(''); }
    choose(id, value) {
      const token = this.tokens.find(item => item.id === id);
      if (token && token.isWord) token.text = value;
    }
  }
  window.BornotoronEngine = BornotoronEngine;
  window.BornotoronPhonetic = phonetic;
})();
