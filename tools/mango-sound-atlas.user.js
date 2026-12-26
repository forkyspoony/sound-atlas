// ==UserScript==
// @name         Mango Arabic → Sound Atlas
// @namespace    https://forkyspoony.github.io/sound-atlas
// @version      1.0
// @description  Hover over a word in Mango's Levantine Arabic course to see its IPA. Click a symbol to open it in Sound Atlas.
// @match        https://*.mangolanguages.com/*
// @grant        none
// @run-at       document-idle
// @updateURL    https://forkyspoony.github.io/sound-atlas/tools/mango-sound-atlas.user.js
// @downloadURL  https://forkyspoony.github.io/sound-atlas/tools/mango-sound-atlas.user.js
// ==/UserScript==

// How a word gets its IPA, best source first:
//   1. LEX: words whose IPA is already in Sound Atlas (used only if it fits the vowels Mango shows).
//   2. Mango's own pronunciation spelling ("SabaaH"), read from its purple hover bubble.
//   3. The Arabic spelling itself. Mango writes most vowels in, and says its spelling follows
//      Damascus pronunciation, so it can be read by rule.

(function () {
  'use strict';

  const BASE = 'https://forkyspoony.github.io/sound-atlas/';
  const LOCALE = 'ar-apc'; // Mango's code for Levantine Arabic

  // "word ipa" or "word ipa/ipa" when two words share a spelling. From Sound Atlas.
  const LEX = [
    'كتير ktiːr|بنت bɪnt|مرة ˈmara|مرّة ˈmarra|علم ˈʕalam|علّم ˈʕallam|حمام ħaˈmaːm|حمّام ħamˈmaːm|جمل ˈʒamal',
    'جمال ʒaˈmaːl|كتب ˈkatab|كاتب ˈkaːteb|البيت ɪlˈbeːt|الباب ɪlˈbaːb|الكتاب lɪkˈtaːb|الشمس ɪʃˈʃams',
    'النور ɪnˈnuːr|الدار ɪdˈdaːr|دهب ˈdahab|ضهر dˤɑhr/dˤʊhr|ضو dˤɑww|كبير kbiːr|مدرسة ˈmadrase|مكتبة ˈmaktabe',
    'بيروت beːˈruːt|إنت ˈʔɪnta/ˈʔɪnti|تعبان taʕˈbaːn|زيت zeːt|لا laː|كيفك ˈkiːfɪk/ˈkiːfak|شو ʃuː',
    'اسمك ˈɪsmɪk/ˈɪsmak|بدّك ˈbɪddɪk/ˈbɪddak|تعبانة taʕˈbaːne|وين weːn|رايحة ˈraːjħa|من mɪn|تفضّلي ˈtfɑdˤdˤɑli',
    'عن ʕan|إذنك ˈʔɪznɪk/ˈʔɪznak|بحبّك ˈbħɪbbɪk/baˈħɪbbak|كيف kiːf/keːf|حالك ˈħaːlɪk/ˈħaːlak|أهلا ˈʔahla',
    'وسهلا wˈsahla|إي ʔeː|لأ laʔ|وإنت ˈwɪnta/ˈwɪnti|لو law|سمحت saˈmaħt|سمحتي saˈmaħti|شكرا ˈʃʊkran',
    'عفوا ˈʕafwan|مع maʕ|السلامة ɪssaˈlaːme|كاسة ˈkaːse|ميّ majj|ما ma|بفهم ˈbɪfham|شوي ʃwajj|اسم ˈʔesem',
    'اسمي ˈʔɪsmi|شغلي ˈʃʊɣli|هرم ˈharam|حرم ˈħaram|ألم ˈʔalam|حمل ˈħamal|خيمة ˈxeːme|غيمة ˈɣeːme|تاب taːb',
    'طاب tˤɑːb|توب toːb|طوب tˤoːb|سدّ sadd|صدّ sˤɑdd|دلّ dall|ضلّ dˤɑll|عامل ˈʕaːmel|خبز ˈxebez|مطبخ ˈmɑtˤbɑx',
    'شغل ˈʃeɣel|مشغول maʃˈɣuːl|ولد ˈwalad|ورد ward|جوّا ˈʒʊwwa|سيّارة sajˈjaːra|قهوة ˈʔahwe|قال ʔaːl',
    'دقيقة ˈdʔiːʔa|القدس ɪlˈʔʊds|قمر ˈʔamar|كبيرة ˈkbiːre|بيضة ˈbeːdˤɑ|ساعة ˈsaːʕa|شجرة ˈʃaʒara|ذكي ˈzaki',
    'ثقافة saˈqɑːfe|كتاب ktaːb|مكتب ˈmaktab|بالبيت bɪlˈbeːt|عم ʕam|تعمل ˈtaʕmel|رايح ˈraːjeħ|بدّي ˈbɪddi',
    'بعرف ˈbaʕref|تشرّفنا tʃarˈrafna|صباح sˤɑˈbɑːħ|الخير ɪlˈxeːr|الطقس ɪtˤˈtˤɑʔs|حلو ˈħɪlu|اليوم lˈjoːm/ɪlˈjoːm',
    'يلّا ˈjalla|نروح nruːħ|الدنيا ɪdˈdɪnja|شوب ʃoːb|هلّق ˈhallaʔ|مش mɪʃ|فاضي ˈfɑːdˤi|قدّيش ʔadˈdeːʃ',
    'حقّه ˈħaʔʔo|منيح mniːħ|مي majj|بحكي ˈbaħki|عربي ˈʕarabi|تفضّل ˈtfɑdˤdˤɑl|الحمّام ɪlħamˈmaːm',
    'خلّيني xalˈliːni|شوف ʃuːf|كلّ kɪll|شي ʃi|تمام taˈmaːm|الشنطة ɪʃˈʃɑntˤɑ|السلام ɪssaˈlaːmu|عليكم ʕaˈlajkʊm',
    'بتحكي ˈbtɪħki|إنكليزي ʔɪnɡˈliːzi|هال haːl|حال ħaːl|عمل ˈʕamal|حدّ ħadd|عدّ ʕadd|خال xaːl|حيط ħeːtˤ',
    'خيط xeːtˤ|نحل naħl|نخل naxl|سيف seːf|صيف sˤeːf|سار saːr|صار sˤɑːr|تين tiːn|طين tˤiːn|دار daːr|ضار dˤɑːr',
    'كلب kalb|قلب ʔalb|كاس kaːs|قاس ʔaːs|شكّ ʃakk|شقّ ʃaʔʔ|أمل ˈʔamal|سأل ˈsaʔal|سعل ˈsaʕal|خالي ˈxaːli',
    'غالي ˈɣaːli|خير xeːr|غير ɣeːr|مطر ˈmɑtˤɑr|مطار mɑˈtˤɑːr|مين miːn|دين deːn/diːn|جيب ʒeːb/ʒiːb|دور doːr/duːr',
    'راس rɑːs|خلص ˈxɑlɑsˤ|أنا ˈʔana|هلق ˈhallaʔ|مرحبا ˈmarħaba|حبيبي ħaˈbiːbi|عين ʕeːn|معليش maʕˈleːʃ',
    'سبعة ˈsabʕa|قرآن qʊrˈʔaːn|استقلال ʔɪstɪqˈlaːl|صغير sˤɣiːr|طيب ˈtˤɑjjeb|طاولة ˈtˤɑːwle|ضروري dˤɑˈruːri',
    'أبيض ˈʔɑbjɑdˤ|ظريف zˤɑˈriːf|مظبوط mɑzˤˈbuːtˤ|هيك heːk|هون hoːn|جميل ʒaˈmiːl|جاي ʒaːj|رجّال rɪʒˈʒaːl',
    'نور nuːr|بيت beːt|يوم joːm|باب baːb|تلاتة ˈtlaːte|بدي ˈbɪddi',
  ].join('|');

  // Very common words that Sound Atlas does not have yet, or that break the rules below.
  const FIXED = { 'الله': 'ˈʔɑllɑ', 'والله': 'ˈwɑllɑ', 'لله': 'ˈlɪlla' }; // written one way, said another
  const EXTRA = 'حضرتك ħɑˈdˤertak/ħɑˈdˤertɪk|هو ˈhʊwwe|هي ˈhɪjje|يا jaː|هاد haːd|هادا ˈhaːda|هاي haːj';

  // IPA symbol → [link in Sound Atlas, name]. Sounds with no card of their own go to the lesson on them.
  const EASY = 'lesson/a03';
  const SOUND = {
    'ʔ': ['sound/gs', 'Glottal stop'], 'ħ': ['sound/hh', 'Breathy throat H'], 'ʕ': ['sound/ain', 'ʿAyn'],
    'q': ['sound/q', 'Deep K (qāf)'], 'sˤ': ['sound/ems', 'Emphatic S'], 'tˤ': ['sound/emt', 'Emphatic T'],
    'dˤ': ['sound/emd', 'Emphatic D'], 'zˤ': ['sound/emz', 'Emphatic Z'], 'h': ['sound/h', 'Plain H'],
    'ʒ': ['sound/jzh', 'Levantine J'], 'x': ['sound/x', 'Back-of-throat H (kh)'], 'ɣ': ['sound/gh', 'Gargled G (gh)'],
    'r': ['sound/r', 'Rolled R'], 't': ['sound/td', 'Dental T'],
    'iː': ['sound/vi', 'Long ee'], 'i': ['sound/vi', 'Pure "ee"'], 'uː': ['sound/vu', 'Long oo'], 'u': ['sound/vu', 'Pure "oo"'],
    'eː': ['sound/ve', 'Long ē'], 'e': ['sound/ve', 'Pure "e"'], 'oː': ['sound/vo', 'Long ō'], 'o': ['sound/vo', 'Pure "o"'],
    'aː': ['sound/va', 'Long a'], 'a': ['sound/va', 'Open "ah"'],
    'ɪ': ['lesson/a02', 'Short i'], 'ʊ': ['lesson/a02', 'Short u'],
    'ɑ': ['lesson/a19', 'Dark a'], 'ɑː': ['lesson/a19', 'Long dark a'],
    'w': ['lesson/a20', 'W (و)'], 'j': ['lesson/a20', 'Y (ي)'],
    'b': [EASY, 'B'], 'd': [EASY, 'D'], 'k': [EASY, 'K'], 'ɡ': [EASY, 'G'], 'f': [EASY, 'F'], 's': [EASY, 'S'],
    'z': [EASY, 'Z'], 'ʃ': [EASY, 'SH'], 'm': [EASY, 'M'], 'n': [EASY, 'N'], 'l': [EASY, 'L'],
    'θ': ['lesson/a15', 'TH, as in think'], 'ð': ['lesson/a15', 'TH, as in this'], 'tʃ': [EASY, 'CH'],
  };
  const EMPH = { 'sˤ': 1, 'tˤ': 1, 'dˤ': 1, 'zˤ': 1 };

  const SHADDA = '\u0651', SUKUN = '\u0652';
  const MARK = /[\u064B-\u0652\u0670]/;
  const MARKS = /[\u064B-\u0652\u0670]/g;
  const WORDCH = /[\u0621-\u063A\u0641-\u0652\u0670\u0671\u200C\u200D\u0640]/;
  const SHORT = { '\u064E': 'a', '\u0650': 'i', '\u064F': 'u' };
  const CONS = {
    'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'ʒ', 'ح': 'ħ', 'خ': 'x', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z',
    'س': 's', 'ش': 'ʃ', 'ص': 'sˤ', 'ض': 'dˤ', 'ط': 'tˤ', 'ظ': 'zˤ', 'ع': 'ʕ', 'غ': 'ɣ', 'ف': 'f', 'ق': 'ʔ',
    'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'j', 'ء': 'ʔ', 'أ': 'ʔ', 'إ': 'ʔ', 'ؤ': 'ʔ', 'ئ': 'ʔ',
  };
  const SUN = 'تثدذرزسشصضطظلن';

  // A sound is { s: symbol without length, v: is a vowel, l: is long }. Doubled consonants are two entries.
  const C = s => ({ s, v: false, l: false });
  const V = (s, l) => ({ s, v: true, l: !!l });

  const strip = w => w.replace(/[\u0640\u200C\u200D]/g, '');
  const hamza = w => strip(w).replace(/^(و?[\u064B-\u0652]*(?:ال)?)[أإآٱ]/, '$1ا');
  const keyOf = w => hamza(w).replace(MARKS, '');
  const isBare = w => !/[\u064B-\u0650\u0652\u0670]/.test(w); // no vowels written at all

  // ---------- reading an IPA string back into sounds ----------
  function parseIpa(ipa) {
    const out = [], t = ipa.replace(/ˈ/g, '');
    for (let i = 0; i < t.length; i++) {
      let s = t[i];
      if (t[i + 1] === 'ˤ') { s += 'ˤ'; i++; }
      if (/[aɑeiɪouʊ]/.test(s)) { const l = t[i + 1] === 'ː'; if (l) i++; out.push(V(s, l)); } else out.push(C(s));
    }
    return out;
  }

  const DICT = {};
  (LEX + '|' + EXTRA).split('|').forEach(row => {
    const [w, ipas] = row.split(' ');
    (DICT[keyOf(w)] = DICT[keyOf(w)] || []).push(...ipas.split('/').map(ipa => ({ w: hamza(w), ipa, segs: parseIpa(ipa) })));
  });

  // ---------- Arabic spelling → sounds ----------
  function readArabic(word) {
    const L = [];
    for (const ch of strip(word)) {
      if (!MARK.test(ch)) L.push({ c: ch, dbl: false, v: '', suk: false, tan: '' });
      else if (L.length) {
        const x = L[L.length - 1];
        if (ch === SHADDA) x.dbl = true;
        else if (ch === SUKUN) x.suk = true;
        else if (SHORT[ch]) x.v = SHORT[ch];
        else if (ch === '\u0670') x.v = 'A';
        else x.tan = { '\u064B': 'an', '\u064C': 'un', '\u064D': 'in' }[ch];
      }
    }
    const out = [];
    let guess = false, skip = 0, i = 0;
    const marked = x => !!(x.v || x.suk || x.tan);

    // Prefix (و ب ل ك ف), then the article ال
    let p = 0;
    if (L.length > 3 && /[وبلكف]/.test(L[0].c) && L[1].c === 'ا' && L[2].c === 'ل' && !L[1].v && !(L[0].v === 'a' && L[2].v)) {
      out.push(C(CONS[L[0].c])); p = 1;
    }
    if (L.length > p + 2 && /[اٱ]/.test(L[p].c) && L[p + 1].c === 'ل' && !L[p + 1].dbl) {
      const n = L[p + 2];
      out.push(V('i'));
      if (n.dbl || SUN.includes(n.c)) { out.push(C(CONS[n.c] || 'l')); n.dbl = false; } else out.push(C('l'));
      skip = out.length; i = p + 2;
    } else if (p) { out.length = 0; }
    // "and" + a word that starts with a vowel: وانت → winta
    if (!i && L.length > 3 && L[0].c === 'و' && !L[0].v && L[1].c === 'ا' && !L[2].v) {
      out.push(C('w'), V(L[1].v || 'i')); i = 2; if (!L[1].v) guess = true;
    }

    const first = i;
    for (; i < L.length; i++) {
      const x = L[i], n = L[i + 1], prev = L[i - 1], last = i === L.length - 1;
      const after = out[out.length - 1];
      if (x.c === 'ا' || x.c === 'ٱ') {
        if (!out.length) { out.push(C('ʔ'), V(x.v || 'i')); if (!x.v) guess = true; }
        else if (prev && (prev.tan || (last && prev.c === 'و' && after && after.v))) { /* silent alif */ }
        else if (after && after.v && after.s === 'a') after.l = true;
        else out.push(V('a', true));
        continue;
      }
      if (x.c === 'آ') { out.push(C('ʔ'), V('a', true)); continue; }
      if (x.c === 'ى') { if (after && after.v) after.l = true; else out.push(V('a', true)); continue; }
      if (x.c === 'ة') {
        if (after && after.v) out.pop();
        const c = out[out.length - 1], b = out[out.length - 2];
        const low = c && (/^(ħ|ʕ|x|ɣ|q|ʔ|h)$/.test(c.s) || EMPH[c.s] || (c.s === 'r' && !(b && b.v && /[ie]/.test(b.s))));
        out.push(V(low ? 'a' : 'e'));
        continue;
      }
      if ((x.c === 'و' || x.c === 'ي') && out.length && i > first && !x.dbl && !x.v && !x.tan &&
          !(n && /[اةى]/.test(n.c) && !(n.c === 'ا' && i + 1 === L.length - 1 && x.c === 'و' && (!prev || !prev.v || prev.v === 'u')))) {
        const y = x.c === 'ي', hi = y ? 'i' : 'u', mid = y ? 'e' : 'o';
        if (after.v) {
          if (after.s === hi && !after.l) { after.l = true; continue; }
          if (after.s === 'a' && !after.l && !last) { after.s = mid; after.l = true; continue; }
          out.push(C(CONS[x.c])); continue;
        }
        if (!(prev && prev.suk)) {
          if (!x.suk && !last) guess = true; // could be ī or ē, ū or ō
          out.push(V(x.suk ? mid : hi, true)); continue;
        }
      }
      const s = CONS[x.c];
      if (!s) continue;
      out.push(C(s)); if (x.dbl) out.push(C(s));
      if (x.tan) { out.push(V(x.tan[0]), C('n')); continue; }
      if (x.v === 'A') out.push(V('a', true));
      else if (x.v) { if (!last || x.v !== 'u') out.push(V(x.v)); } // final -u is a formal case ending
      else if (x.c === 'أ' && i === 0) { out.push(V('a')); }
      else if (x.c === 'إ' && i === 0) { out.push(V('i')); }
      else if (!marked(x) && n && !/[اوىية]/.test(n.c) && (i > first || L.length - first < 4)) guess = true;
    }
    return { segs: out, skip, guess };
  }

  // ---------- Mango's spelling ("SabaaH") → sounds ----------
  const MANGO = [
    ['e-e', V('e', true)], ['o-o', V('o', true)], ['aa', V('a', true)], ['ee', V('i', true)], ['oo', V('u', true)],
    ['ii', V('i', true)], ['uu', V('u', true)], ['kh', C('x')], ['gh', C('ɣ')], ['sh', C('ʃ')], ['th', C('θ')],
    ['dh', C('ð')], ['ch', C('tʃ')], ['?', C('ʔ')], ["'", C('ʔ')], ['A', C('ʕ')], ['D', C('dˤ')], ['T', C('tˤ')],
    ['S', C('sˤ')], ['Z', C('zˤ')], ['H', C('ħ')], ['j', C('ʒ')], ['y', C('j')], ['g', C('ɡ')],
    ['a', V('a')], ['e', V('e')], ['i', V('i')], ['o', V('o')], ['u', V('u')],
  ];
  function readMango(p) {
    const out = [];
    for (let i = 0; i < p.length;) {
      const hit = MANGO.find(([k]) => p.startsWith(k, i));
      if (hit) { out.push({ ...hit[1] }); i += hit[0].length; }
      else { if (/[bcdfhklmnpqrstvwxz]/.test(p[i])) out.push(C(p[i])); i++; }
    }
    return out;
  }

  // ---------- comparing two readings ----------
  const SAME = { 'q': 'ʔ', 'θ': 's', 'ð': 'z', 'zˤ': 'z', 'dˤ': 'd', 'sˤ': 's', 'tˤ': 't' };
  const VCLASS = { a: 'a', 'ɑ': 'a', i: 'i', 'ɪ': 'i', e: 'i', u: 'u', 'ʊ': 'u', o: 'u' };
  // ay and ē (aw and ō) are two readings of the same spelling, so y and w are left out here.
  const skeleton = segs => segs.filter(x => !x.v && x.s !== 'j' && x.s !== 'w').map(x => SAME[x.s] || x.s)
    .filter((s, i, a) => s !== a[i - 1]).join(' ').replace(/^ʔ /, '');
  // Consonants (doubling included), each followed by the class of its vowel.
  const slots = segs => {
    const o = [{ c: '', v: null }];
    segs.forEach(x => { if (x.v) o[o.length - 1].v = x; else o.push({ c: x.s, v: null }); });
    return o;
  };

  // Write ay as ē and aw as ō, so the two can be compared.
  const flat = segs => segs.reduce((o, x, i) => {
    const p = o[o.length - 1], n = segs[i + 1];
    if ((x.s === 'j' || x.s === 'w') && p && p.s === 'a' && !p.l && n && !n.v && n.s !== x.s) o[o.length - 1] = V(x.s === 'j' ? 'e' : 'o', true);
    else o.push(x);
    return o;
  }, []);

  // How well a dictionary word fits what is written. -1 = does not fit.
  function fit(dict, read, guess) {
    const a = slots(flat(dict)), b = slots(flat(read));
    if (a.length !== b.length) return guess && skeleton(dict) === skeleton(read) ? 0 : -1;
    let score = 0;
    for (let i = 0; i < a.length; i++) {
      if ((SAME[a[i].c] || a[i].c) !== (SAME[b[i].c] || b[i].c)) return -1;
      const x = a[i].v, y = b[i].v;
      if (!x && !y) continue;
      if (!x || !y) { if (!guess) return -1; continue; }
      if (VCLASS[x.s] !== VCLASS[y.s]) return -1;
      const end = i === a.length - 1;
      if (x.l !== y.l && !end) return -1;
      if (x.l && y.l && x.s !== y.s && 'iueo'.includes(x.s)) { if (!guess) return -1; continue; }
      score++;
    }
    return score;
  }

  // ---------- finishing touches: Levantine vowel quality, then stress ----------
  function polish(segs, skip) {
    const w = segs.map(x => ({ ...x }));
    const nV = w.filter(x => x.v).length;
    const last = w[w.length - 1];
    if (nV > 1 && last.v && /[aiu]/.test(last.s)) last.l = false;
    w.forEach((x, i) => {
      if (!x.v || x.l || i === w.length - 1) return;
      if (x.s === 'i') x.s = 'ɪ';
      if (x.s === 'u') x.s = 'ʊ';
    });
    // An emphatic darkens every a before it, and after it until an i/e, y, sh or j stops it.
    w.forEach((x, i) => {
      if (!EMPH[x.s]) return;
      for (let j = i; j >= skip; j--) if (w[j].s === 'a') w[j].s = 'ɑ';
      for (let j = i + 1; j < w.length && !/^[iɪejʃʒ]$/.test(w[j].s); j++) if (w[j].s === 'a') w[j].s = 'ɑ';
    });
    return w;
  }
  function stressAt(w, skip) {
    const vs = w.map((x, i) => (x.v ? i : -1)).filter(i => i >= 0);
    if (vs.length < 2) return -1;
    const own = vs.filter(i => i >= skip); // the article is never stressed
    if (!own.length) return -1;
    const coda = k => (own[k + 1] === undefined ? w.length - own[k] - 1 : own[k + 1] - own[k] - 2);
    const n = own.length;
    let k;
    if ((w[own[n - 1]].l && coda(n - 1) >= 1) || coda(n - 1) >= 2) k = n - 1;
    else if (n === 1) k = 0;
    else if (n === 2 || w[own[n - 2]].l || coda(n - 2) >= 1) k = n - 2;
    else k = n - 3;
    const v = own[k], before = vs[vs.indexOf(v) - 1];
    if (before === undefined) return 0;
    return v - before > 1 ? v - 1 : v;
  }
  function parts(w, stress) {
    return w.map((x, i) => ({ s: x.s + (x.l ? 'ː' : ''), stress: i === stress }));
  }

  // ---------- the whole thing: word (+ Mango's spelling, if known) → IPA ----------
  function fromDict(d, lead, guess) {
    const at = d.ipa.indexOf('ˈ'), pos = at < 0 ? (lead.length ? 0 : -1) : parseIpa(d.ipa.slice(0, at)).length;
    const ps = parts(lead, -1).concat(parts(d.segs, pos));
    return { ipa: spell(ps), parts: ps, guess, source: 'atlas' };
  }
  const spell = ps => ps.map(x => (x.stress ? 'ˈ' : '') + x.s).join('');
  function lookUp(word, segs, guess, sure) { // sure: Mango's spelling was used, so the vowels are known
    const bare = isBare(word), w = hamza(word);
    const known = (DICT[keyOf(word)] || [])
      .map(d => ({ d, f: Math.max(fit(d.segs, segs, guess), bare && !sure ? (d.w === w ? 2 : 1) : -1) })).filter(x => x.f >= 0)
      .sort((x, y) => y.f - x.f);
    return known.length && { d: known[0].d, tie: known.length > 1 && known[0].f === known[1].f };
  }

  function toIpa(word, phon) {
    const fixed = FIXED[keyOf(word)];
    if (fixed) return fromDict({ ipa: fixed, segs: parseIpa(fixed) }, [], false);
    const ar = readArabic(word);
    if (!ar.segs.length) return null;
    let segs = ar.segs, skip = ar.skip, guess = ar.guess, checked = false;

    if (phon) {
      const mg = readMango(phon);
      if (mg.length && skeleton(mg) === skeleton(ar.segs)) {
        checked = true;
        const a = slots(ar.segs), b = slots(mg);
        if (skip && b[1] && b[1].c === 'ʔ' && a.length === b.length - 1) b.splice(0, 2, b[1]); // "?assalamu" for السلام
        // Mango sometimes leaves out length ("hay" for هَاي), so keep it from the Arabic.
        if (a.length === b.length) b.forEach((x, i) => { if (x.v && a[i].v && a[i].v.l && x.v.s === a[i].v.s) x.v.l = true; });
        segs = mg; guess = false;
        if (skip) { // article: skip up to the sound after "il"
          skip = mg.findIndex(x => x.v) + 2;
          if (mg[skip - 2].s === 'e') mg[skip - 2].s = 'i';
        }
      }
    }
    if (!checked && isBare(word) && strip(word).length > 1) guess = true;
    if (!checked) { // -er, -el … in a final closed syllable, but -ik "your" stays
      const n = segs.length, vs = segs.filter(x => x.v).length;
      if (vs - (skip ? 1 : 0) > 1 && !segs[n - 1].v && segs[n - 2].v && !segs[n - 2].l && segs[n - 2].s === 'i' && segs[n - 1].s !== 'k') segs[n - 2].s = 'e';
    }

    const n = segs.length;
    if (n > 3 && segs[n - 1].s === 'k' && segs[n - 2].s === 'e' && !segs[n - 2].l) segs[n - 2].s = 'i'; // "your" (to a woman)

    let hit = lookUp(word, segs, guess, checked);
    if (hit) return fromDict(hit.d, [], hit.tie);
    if (skip) { // il- + a word Sound Atlas knows
      hit = lookUp(strip(word).replace(/^.*?ا[\u064B-\u0652]*ل[\u064B-\u0652]*/, ''), segs.slice(skip), guess, checked);
      if (hit) return fromDict(hit.d, polish(segs.slice(0, skip).concat(C('b')), 0).slice(0, -1), hit.tie);
    }
    const w = polish(segs, skip), at = stressAt(w, skip), ps = parts(w, at);
    return { ipa: spell(ps), parts: ps, guess, source: checked ? 'mango' : 'spelling' };
  }

  if (typeof document === 'undefined') { module.exports = { toIpa, readArabic, readMango, SOUND }; return; } // for tests

  // ==================== the page ====================
  function isLevantine() {
    const el = document.querySelector('[data-targetlocale]');
    if (el) return el.getAttribute('data-targetlocale') === LOCALE;
    return location.pathname.includes('/' + LOCALE) || !!document.querySelector('[lang="' + LOCALE + '"]');
  }

  // Mango's pronunciation spelling, remembered per piece of a word as you hover.
  const STORE = 'sound-atlas-mango';
  let heard = {};
  try { heard = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { /* start fresh */ }
  const norm = s => strip(s).replace(/[^\u0621-\u0652\u0670\u0671]/g, '');
  function learnFrom(piece) {
    const bubble = document.querySelector('[class*="textPartPopupContent"]');
    const key = norm(piece), p = bubble && bubble.textContent.trim();
    if (!p || !key || /\s/.test(piece.trim()) || /\s/.test(p) || p.length > 40 || heard[key] === p) return;
    if (skeleton(readMango(p)) !== skeleton(readArabic(key).segs)) return; // the bubble is for another word
    heard[key] = p;
    try { localStorage.setItem(STORE, JSON.stringify(heard)); } catch (e) { /* storage full or off */ }
  }

  // The Arabic word under the pointer. A word can be split over several coloured pieces.
  function wordAt(x, y) {
    let node, off;
    if (document.caretPositionFromPoint) {
      const c = document.caretPositionFromPoint(x, y); if (!c) return null; node = c.offsetNode; off = c.offset;
    } else {
      const c = document.caretRangeFromPoint(x, y); if (!c) return null; node = c.startContainer; off = c.startOffset;
    }
    if (!node || node.nodeType !== 3) return null;
    if (pop && pop.contains(node)) return null;
    let block = node.parentElement;
    while (block.parentElement && /^(inline|contents|ruby)/.test(getComputedStyle(block).display) &&
           getComputedStyle(block).display !== 'inline-flex') block = block.parentElement;
    const nodes = [], walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let text = '', at = -1;
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (n === node) at = text.length + off;
      nodes.push({ n, start: text.length });
      text += n.data;
    }
    if (at < 0) return null;
    if (!WORDCH.test(text[at] || '') && WORDCH.test(text[at - 1] || '')) at--;
    if (!WORDCH.test(text[at] || '')) return null;
    let a = at, b = at + 1;
    while (a > 0 && WORDCH.test(text[a - 1])) a--;
    while (b < text.length && WORDCH.test(text[b])) b++;
    const spot = i => { let k = nodes.length - 1; while (nodes[k].start > i) k--; return [nodes[k].n, i - nodes[k].start]; };
    const r = document.createRange(), e = spot(b - 1);
    r.setStart(...spot(a)); r.setEnd(e[0], e[1] + 1);
    const inside = [...r.getClientRects()].some(q => x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 4 && y <= q.bottom + 4);
    if (!inside) return null;
    const pieces = nodes.map(({ n, start }) => text.slice(Math.max(a, start), Math.min(b, start + n.data.length))).filter(Boolean);
    const part = node.parentElement.closest('[class*="textPartHoverable"]');
    return { text: text.slice(a, b), range: r, pieces, piece: part ? part.textContent : '' };
  }

  const FONT = '"Gentium Book Plus","Gentium Plus","Charis SIL","Doulos SIL","Segoe UI",serif';
  let pop = null, cur = null, hideT = null, showT = null, laterT = [];
  const css = (el, s) => { el.style.cssText = 'all:initial;' + s; return el; };
  const mk = (tag, s, text) => { const el = css(document.createElement(tag), s); if (text) el.textContent = text; return el; };

  function hide() {
    laterT.forEach(clearTimeout); laterT = [];
    clearTimeout(hideT); hideT = null;
    if (pop) { pop.remove(); pop = null; }
    cur = null;
  }
  function link(to, title, text, style) {
    const a = mk('a', 'cursor:pointer;' + style, text);
    a.href = BASE + '#' + to; a.target = 'soundatlas'; a.title = title; // reuse one Sound Atlas tab
    a.addEventListener('mouseenter', () => { a.style.background = '#e4b363'; });
    a.addEventListener('mouseleave', () => { a.style.background = a.dataset.bg || 'transparent'; });
    return a;
  }

  function render(w) {
    const whole = heard[norm(w.text)];
    const joined = w.pieces.length > 1 && w.pieces.every(p => heard[norm(p)]) ? w.pieces.map(p => heard[norm(p)]).join('') : '';
    const res = toIpa(w.text, whole || joined);
    if (!res) return hide();
    if (pop && pop.dataset.ipa === res.ipa && pop.dataset.w === w.text) return;
    if (pop) pop.remove();
    pop = mk('div', 'position:fixed;z-index:2147483647;display:block;box-sizing:border-box;max-width:340px;padding:8px 12px 9px;' +
      'background:#2b4c7e;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.35);direction:ltr;text-align:left');
    pop.id = 'sa-mango'; pop.dataset.ipa = res.ipa; pop.dataset.w = w.text;

    const line = mk('div', 'display:block;direction:ltr;white-space:nowrap;color:#f6f1e7;font:26px/1.35 ' + FONT);
    const plain = t => line.appendChild(mk('span', 'color:#f6f1e7;font:26px/1.35 ' + FONT, t));
    if (res.guess) plain('≈ ');
    plain('[');
    res.parts.forEach(p => {
      if (p.stress) plain('ˈ');
      const s = SOUND[p.s];
      if (!s) return plain(p.s);
      line.appendChild(link(s[0], s[1] + ': open in Sound Atlas', p.s,
        'color:#f6f1e7;font:26px/1.35 ' + FONT + ';padding:0 1px;border-radius:4px;border-bottom:1px dotted #9db4d6'));
    });
    plain(']');
    pop.appendChild(line);

    // Buttons for the sounds that have a card in Sound Atlas and are new to English speakers.
    const row = mk('div', 'display:flex;flex-wrap:wrap;gap:4px;margin-top:5px'), seen = new Set();
    res.parts.forEach(p => {
      if (seen.has(p.s) || !/^(ʔ|ħ|ʕ|q|sˤ|tˤ|dˤ|zˤ|x|ɣ|r|ʒ|eː|oː)$/.test(p.s)) return;
      seen.add(p.s);
      const a = link(SOUND[p.s][0], 'Open in Sound Atlas', '', 'display:inline-block;padding:3px 8px;background:#f6f1e7;color:#1f1b16;' +
        'border-radius:6px;font:13px/1.3 system-ui,sans-serif');
      a.dataset.bg = '#f6f1e7';
      a.appendChild(mk('span', 'cursor:pointer;color:#1f1b16;font:17px/1.2 ' + FONT, p.s + ' '));
      a.appendChild(mk('span', 'cursor:pointer;color:#1f1b16;font:13px/1.3 system-ui,sans-serif', SOUND[p.s][1]));
      row.appendChild(a);
    });
    if (row.children.length) pop.appendChild(row);
    if (res.guess) pop.appendChild(mk('div', 'display:block;margin-top:5px;color:#d5dff0;font:12px/1.35 system-ui,sans-serif',
      'Best guess: some vowels are not written in this word.'));

    pop.addEventListener('mouseenter', () => { clearTimeout(hideT); hideT = null; });
    pop.addEventListener('mouseleave', leave);
    document.documentElement.appendChild(pop);
    // Below the word: Mango's own bubble opens above it.
    const r = w.range.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let top = r.bottom + 8;
    if (top + ph > innerHeight - 4) top = Math.max(4, r.top - ph - 8);
    pop.style.top = top + 'px';
    pop.style.left = Math.max(4, Math.min(r.left + r.width / 2 - pw / 2, innerWidth - pw - 4)) + 'px';
  }

  function show(w) {
    hide();
    cur = w;
    const go = () => { if (cur !== w || !w.range.startContainer.isConnected) return; if (w.piece) learnFrom(w.piece); render(w); };
    go();
    // Mango's bubble appears a moment later and settles any vowel that was unclear.
    laterT = [250, 700].map(ms => setTimeout(go, ms));
  }
  function leave() { if (!hideT) hideT = setTimeout(hide, 350); } // time to move onto the box

  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    if (e.buttons) return;
    mx = e.clientX; my = e.clientY;
    clearTimeout(showT);
    if (pop && pop.contains(e.target)) return;
    showT = setTimeout(() => {
      if (!isLevantine()) return;
      const w = wordAt(mx, my);
      if (!w) { if (pop) leave(); return; }
      if (cur && cur.text === w.text && cur.range.startContainer === w.range.startContainer && cur.range.startOffset === w.range.startOffset) {
        clearTimeout(hideT); hideT = null; return;
      }
      show(w);
    }, 120);
  }, { passive: true });
  document.addEventListener('mouseleave', () => { clearTimeout(showT); if (pop) leave(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', hide, true);
})();
