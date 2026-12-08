import assert from 'assert';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '../src/opentype.mjs';
import {
    STAMP_CATALOG,
    FRIDAY_REPRINT_IDS,
    verifyStampSheet,
    stampSheetSvg,
    roundToTenth
} from '../src/stamp-sheet.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fontPath = path.resolve(here, 'fonts', 'noto-emoji.ttf');
const font = parse(readFileSync(fontPath));
const FONT_SIZE = 1000;

// The four stickers the workshop reprints on Friday. Frames are the
// getBoundingBox() [left, top, right, bottom] values logged at fontSize 1000
// and widths are getAdvanceWidth() values, both rounded to 0.1 as in the brief.
const FRIDAY_STICKERS = [
    {
        id: 'rainbow-flag',
        text: '🏳️‍🌈',
        glyphIndex: 1847,
        frame: [70.3, -766.6, 1199.2, 83.0],
        width: 1269.5
    },
    {
        id: 'keycap-1',
        text: '1️⃣',
        glyphIndex: 1527,
        frame: [136.7, -839.8, 1132.8, 156.3],
        width: 1269.5
    },
    {
        id: 'couple-heart',
        text: '👩‍❤️‍👨',
        glyphIndex: 637,
        frame: [39.1, -839.8, 1230.5, 156.3],
        width: 1269.5
    },
    {
        id: 'eyes-speech-bubble',
        text: '👁️‍🗨️',
        glyphIndex: 1409,
        frame: [156.3, -717.8, 1113.3, 34.2],
        width: 1269.5
    }
];

function frameOf(text) {
    const box = font.getPath(text, 0, 0, FONT_SIZE).getBoundingBox();
    return [
        roundToTenth(box.x1),
        roundToTenth(box.y1),
        roundToTenth(box.x2),
        roundToTenth(box.y2)
    ];
}

function widthOf(text) {
    return roundToTenth(font.getAdvanceWidth(text, FONT_SIZE));
}

describe('stamp-sheet-lab', function () {
    describe('Friday reprints consolidate into one cell', function () {
        for (const sticker of FRIDAY_STICKERS) {
            it(`${sticker.id} shapes to a single glyph ${sticker.glyphIndex}`, function () {
                assert.deepEqual(font.stringToGlyphIndexes(sticker.text), [sticker.glyphIndex]);
                // The explicit ccmp feature request must resolve the same way.
                const withCcmp = font.stringToGlyphIndexes(sticker.text, {
                    features: [{ script: 'DFLT', tags: ['ccmp'] }]
                });
                assert.deepEqual(withCcmp, [sticker.glyphIndex]);
            });

            it(`${sticker.id} has the signed-off frame ${sticker.frame.join(',')}`, function () {
                assert.deepEqual(frameOf(sticker.text), sticker.frame);
            });

            it(`${sticker.id} has cell width ${sticker.width}`, function () {
                assert.equal(widthOf(sticker.text), sticker.width);
                // It must no longer span two or three grid cells.
                assert.ok(font.getAdvanceWidth(sticker.text, FONT_SIZE) < 1300);
            });
        }
    });

    describe('the other returned batch stickers', function () {
        it('hash keycap consolidates to keycap_hash with the shared keycap frame', function () {
            assert.deepEqual(font.stringToGlyphIndexes('#️⃣'), [1525]);
            assert.deepEqual(frameOf('#️⃣'), [136.7, -839.8, 1132.8, 156.3]);
            assert.equal(widthOf('#️⃣'), 1269.5);
        });

        it('transgender flag shares the rainbow-flag frame', function () {
            assert.deepEqual(font.stringToGlyphIndexes('🏳️‍⚧️'), [1848]);
            assert.deepEqual(frameOf('🏳️‍⚧️'), [70.3, -766.6, 1199.2, 83.0]);
            assert.equal(widthOf('🏳️‍⚧️'), 1269.5);
        });
    });

    describe('already accepted stickers keep yesterday\'s die line', function () {
        const accepted = [
            { id: 'family', text: '👨‍👩‍👧', frame: [143.1, -668.9, 1126.5, -14.6] },
            { id: 'programmer', text: '👨‍💻', frame: [68.4, -839.8, 1201.2, 156.3] },
            { id: 'pirate-flag', text: '🏴‍☠️', frame: [70.3, -766.6, 1199.2, 83.0] },
            { id: 'red-heart', text: '❤️', frame: [92.8, -839.8, 1176.8, 156.3] },
            { id: 'smiley', text: '😀', frame: [136.7, -839.8, 1132.8, 156.3] },
            { id: 'white-flag', text: '🏳️', frame: [180.7, -839.8, 1088.9, 156.3] },
            { id: 'rainbow', text: '🌈', frame: [105.5, -839.8, 1164.1, 156.3] }
        ];
        for (const sticker of accepted) {
            it(`${sticker.id} keeps frame ${sticker.frame.join(',')}`, function () {
                assert.deepEqual(frameOf(sticker.text), sticker.frame);
                assert.equal(widthOf(sticker.text), 1269.5);
                assert.equal(font.stringToGlyphIndexes(sticker.text).length, 1);
            });
        }
    });

    describe('stamp-sheet catalog and sheet output', function () {
        it('verifies every catalog entry as a single in-cell sticker', function () {
            const verification = verifyStampSheet(font);
            const failures = verification.results.filter(result => !result.ok);
            assert.deepEqual(failures.map(result => result.id), []);
            assert.equal(verification.allOk, true);
            assert.equal(STAMP_CATALOG.length, 13);
            assert.deepEqual(FRIDAY_REPRINT_IDS, [
                'rainbow-flag',
                'keycap-1',
                'couple-heart',
                'eyes-speech-bubble'
            ]);
        });

        it('builds a print sheet with one 1269.5 cell per Friday sticker and die lines', function () {
            const verification = verifyStampSheet(font, { ids: FRIDAY_REPRINT_IDS });
            const svg = stampSheetSvg(verification.results);
            assert.ok(svg.startsWith('<?xml'));
            assert.ok(svg.includes('<svg'));
            assert.ok(svg.includes('stroke="#c0392b"'));
            for (const id of FRIDAY_REPRINT_IDS) {
                const result = verification.results.find(item => item.id === id);
                assert.ok(svg.includes(result.label));
            }
            // Four cells => five vertical die lines plus the top/bottom rails.
            assert.equal((svg.match(/stroke="#c0392b" stroke-width="2"/g) || []).length, 7);
        });
    });
});
