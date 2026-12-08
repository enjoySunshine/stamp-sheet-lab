stamp-sheet-lab
npm test

## Stamp sheet consolidation

The returned emoji sticker batch (`test/fonts/noto-emoji.ttf`, rendered at
font size 1000) contained sequences that opentype.js laid out as several
adjacent cells: the variation selector `U+FE0F` inside ZWJ/emoji sequences
(e.g. `🏳️‍🌈`, `1️⃣`, `#️⃣`, `👩‍❤️‍👨`, `👁️‍🗨️`, `🏳️‍⚧️`) broke the
`ccmp` ligature pass, which runs before the Unicode Variation Sequence pass.
The ccmp handler now sees variation-selector markers as transparent and takes
them out of the composition context, so every sequence shapes to the single
pre-composed glyph the font provides and lands in one 1269.5-wide cell with
the signed-off `getBoundingBox()` frame.

- `npm test` — build bundles, run the full mocha suite (including
  `test/stamp-sheet-lab.spec.mjs`, which asserts every frame and width from
  the workshop log), then lint `src`.
- `npm run stamp-check` — verify the 13 catalog stickers against their
  recorded frames without writing files; exits non-zero on mismatch.
- `npm run stamp-sheet` — verify and write `stamp-sheet/friday-stamp-sheet.svg`
  (the Friday four-sticker print sheet with the 1269.5 die grid),
  `stamp-sheet/stamp-manifest.json` and per-sticker SVGs under
  `stamp-sheet/stickers/`.

The four Friday reprints and their frames (left, top, right, bottom at 1000):

| Sticker | Sequence | Glyph | Frame | Width |
| --- | --- | --- | --- | --- |
| 彩虹旗 | `🏳️‍🌈` | `rainbowFlag` (1847) | `70.3,-766.6,1199.2,83.0` | 1269.5 |
| 1 的键帽 | `1️⃣` | `keycap1` (1527) | `136.7,-839.8,1132.8,156.3` | 1269.5 |
| 情侣 | `👩‍❤️‍👨` | `coupleWithHeart` (637) | `39.1,-839.8,1230.5,156.3` | 1269.5 |
| 眼睛 | `👁️‍🗨️` | `eyeInSpeechBubble` (1409) | `156.3,-717.8,1113.3,34.2` | 1269.5 |

The hash keycap `#️⃣` (`keycap_hash`, 1525) and the transgender flag
`🏳️‍⚧️` (`transgenderFlag`, 1848) are fixed by the same change and share the
keycap / rainbow frames respectively.
