# Audit: Sound Atlas Arabic guided course (Levantine)

Date: 2026-12-25. Scope: all Arabic lessons (27 then, 29 now), sound cards, drills, shadowing
phrases and the Read Arabic page. The owner wants the course **focused on Levantine**. The main
voice (Zohir) is Syrian, so Damascus forms are the default.

Full findings with sources: https://claude.ai/artifact/NP4xV4EC6bjtqcdYAA6vhM

**Status (2026-12-25):** everything is fixed and live except E8 and F3.

| Ids | Batch | Commit |
|---|---|---|
| A1–A13, B6, B8, D4, D8 | 1. Mistakes and quick wording | `43caa09` |
| B1–B5, B7 | 2. How sounds are written | `2699ad1` |
| C1–C3, D7 | 3. Lesson order; two Standard Arabic lessons merged into a15 (optional) | `429f9ef` |
| D1–D3, D5, D6, F1, F2 | 4. New lessons a29, a28, a30; new steps in a26, a19 | `c091368` |
| E1–E7, E9, E10, rest of F1 | 5. Drills and checkpoint | `8854998` |

- **E8 not done:** no clean everyday plain/dark z pair was found.
- **E10 partly:** ضار is out of the lessons but still in the `ar-emph` drill; سار is still in a09.
- **F3 open:** no fluent speaker has listened to the course.

## Lesson order
`ar`: a01 a02 a18 a03 a20 a04 a29. `ar-t`: a05 a21 a06 a07 a08 a23 a22. `ar-e`: a09 a10 a19 a11.
`ar-w`: a12 a13 a14 a25 a26 a28 a16 a27 a30 a15 a17. `a24` is an alias of `a15`.

## Writing conventions for Arabic
- [ɪ] [ʊ] inside words, [i] [u] at the end of a word. Dark a is [ɑ] next to emphatics and deep q.
- Stress is marked on every word of two or more syllables. Plain t and d carry no tooth mark in words.
- English-letter spelling: sh, kh, gh, ʾ (catch), ʿ (ʿayn). Every quiz option in Arabic script also
  has the English-letter spelling and meaning.
- Phrases said to one person are labelled "(to a man)" or "(to a woman)".

## Recordings
56 clips: 31 in `audio/p_ar1.mp3`, 25 in `audio/p_ar2.mp3`. Zohir `ir4AMoF6bJOiiv5tgHOC`,
`eleven_v4`, ElevenLabs flow `sv8y0cVOYFIwO6F332vI`, about 2,640 credits.
- For ē and ō, prompt with a fatha (دَين, جَيب, دَور) or no vowel marks. A kasra came out as ī.
- Clips were measured (vowel formants, length, pitch, level), not heard by a person.
- Dropped: "marḥabtēn" (last syllable missing) and "sayyārat khāli" (unclear).
- In quick phrases the voice's "inta" ends close to e; a28 says so.
- a30 uses the Lebanese, Syrian and Jordanian voices. The Lebanese voice raises ā only weakly in
  single words; the lesson says so.

## Dictionary check of the new drill words (Wiktionary via kaikki.org, South Levantine)
- Found: ḥēṭ, ʾās, ghēr, ʿadd, ḍuhr, kās (listed for alcohol), naḥl, ḥadd, saʾal, shakk, maṭār, mīn,
  nakhl, khēr, ḥamal "to carry", jēb, dōr, dūr, jīb.
- Only a Standard Arabic form found: dayn (debt), shaqq (tear), saʿala (cough).
- No entry opened: khēṭ, maṭar, min. A fluent listener should check these six first.
