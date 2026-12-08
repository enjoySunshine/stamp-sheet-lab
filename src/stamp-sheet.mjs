/**
 * Stamp sheet consolidation for the returned chat-emoji sticker batch.
 *
 * The print shop renders every sticker with opentype.js at font size 1000:
 *   const path = font.getPath(text, 0, 0, 1000);
 *   const box  = path.getBoundingBox(); // left, top, right, bottom
 *   const width = font.getAdvanceWidth(text, 1000);
 *
 * A correctly consolidated sticker is a single glyph in a single 1269.5-wide
 * cell (the 2600-unit emoji advance at unitsPerEm 2048 and fontSize 1000 is
 * 2600 / 2048 * 1000 = 1269.53125, logged as 1269.5). The catalog below
 * records the frames the workshop signed off on; the four Friday reprints are
 * the ones that were returned by the sticker factory.
 */

export const STAMP_FONT_SIZE = 1000;

/** Cell pitch (advance width of one emoji cell at the shop's font size). */
export const STAMP_CELL_WIDTH = 1269.5;

/**
 * Rounding used in the workshop log: frames and widths are recorded to 0.1.
 * @param {number} value
 * @returns {number}
 */
export function roundToTenth(value) {
    return Math.round((value + Number.EPSILON) * 10) / 10;
}

/**
 * Catalog of the stickers involved in this batch.
 *
 * `frame` is the signed-off [left, top, right, bottom] box at fontSize 1000
 * and `width` the signed-off advance width. `glyphIndex` is the single
 * pre-composed font glyph the sequence must shape into once the ccmp pass can
 * see through the variation-selector markers.
 */
export const STAMP_CATALOG = [
    {
        id: 'rainbow-flag',
        label: '彩虹旗',
        text: '🏳️‍🌈',
        glyphIndex: 1847,
        frame: [70.3, -766.6, 1199.2, 83.0],
        width: 1269.5,
        reprint: true
    },
    {
        id: 'keycap-1',
        label: '数字 1 键帽',
        text: '1️⃣',
        glyphIndex: 1527,
        frame: [136.7, -839.8, 1132.8, 156.3],
        width: 1269.5,
        reprint: true
    },
    {
        id: 'keycap-hash',
        label: '井号键帽',
        text: '#️⃣',
        glyphIndex: 1525,
        frame: [136.7, -839.8, 1132.8, 156.3],
        width: 1269.5,
        reprint: true
    },
    {
        id: 'couple-heart',
        label: '情侣夹红心',
        text: '👩‍❤️‍👨',
        glyphIndex: 637,
        frame: [39.1, -839.8, 1230.5, 156.3],
        width: 1269.5,
        reprint: true
    },
    {
        id: 'eyes-speech-bubble',
        label: '眼睛套对话框',
        text: '👁️‍🗨️',
        glyphIndex: 1409,
        frame: [156.3, -717.8, 1113.3, 34.2],
        width: 1269.5,
        reprint: true
    },
    {
        id: 'transgender-flag',
        label: '跨性别旗',
        text: '🏳️‍⚧️',
        glyphIndex: 1848,
        frame: [70.3, -766.6, 1199.2, 83.0],
        width: 1269.5,
        reprint: true
    },
    // Stickers already accepted on yesterday's die line — they must keep
    // stopping inside one cell with the same frames.
    {
        id: 'family',
        label: '家庭',
        text: '👨‍👩‍👧',
        glyphIndex: 1462,
        frame: [143.1, -668.9, 1126.5, -14.6],
        width: 1269.5,
        reprint: false
    },
    {
        id: 'programmer',
        label: '程序员',
        text: '👨‍💻',
        glyphIndex: 1432,
        frame: [68.4, -839.8, 1201.2, 156.3],
        width: 1269.5,
        reprint: false
    },
    {
        id: 'pirate-flag',
        label: '海盗旗',
        text: '🏴‍☠️',
        glyphIndex: 1846,
        frame: [70.3, -766.6, 1199.2, 83.0],
        width: 1269.5,
        reprint: false
    },
    {
        id: 'red-heart',
        label: '红心',
        text: '❤️',
        glyphIndex: 168,
        frame: [92.8, -839.8, 1176.8, 156.3],
        width: 1269.5,
        reprint: false
    },
    {
        id: 'smiley',
        label: '单独的笑脸',
        text: '😀',
        glyphIndex: 882,
        frame: [136.7, -839.8, 1132.8, 156.3],
        width: 1269.5,
        reprint: false
    },
    {
        id: 'white-flag',
        label: '单独的白旗',
        text: '🏳️',
        glyphIndex: 480,
        frame: [180.7, -839.8, 1088.9, 156.3],
        width: 1269.5,
        reprint: false
    },
    {
        id: 'rainbow',
        label: '单独的彩虹',
        text: '🌈',
        glyphIndex: 254,
        frame: [105.5, -839.8, 1164.1, 156.3],
        width: 1269.5,
        reprint: false
    }
];

/** The four stickers the workshop reprints on Friday (keycap 1 and # share one frame). */
export const FRIDAY_REPRINT_IDS = [
    'rainbow-flag',
    'keycap-1',
    'couple-heart',
    'eyes-speech-bubble'
];

/**
 * Measure one catalog sticker exactly the way the shop does.
 * @param {opentype.Font} font loaded noto-emoji font
 * @param {object} sticker catalog entry
 * @param {object} [options]
 * @param {number} [options.fontSize=1000]
 * @param {object} [options.renderOptions] opentype getPath options
 * @returns {object} measurement incl. the rendered Path
 */
export function measureSticker(font, sticker, options) {
    const opts = options || {};
    const fontSize = opts.fontSize || STAMP_FONT_SIZE;
    const renderOptions = opts.renderOptions || undefined;
    const path = font.getPath(sticker.text, 0, 0, fontSize, renderOptions);
    const box = path.getBoundingBox();
    const advanceWidth = font.getAdvanceWidth(sticker.text, fontSize, renderOptions);
    const glyphIndexes = font.stringToGlyphIndexes(sticker.text, renderOptions);
    return {
        id: sticker.id,
        label: sticker.label,
        text: sticker.text,
        glyphIndexes,
        path,
        bbox: {
            left: box.x1,
            top: box.y1,
            right: box.x2,
            bottom: box.y2
        },
        frame: [
            roundToTenth(box.x1),
            roundToTenth(box.y1),
            roundToTenth(box.x2),
            roundToTenth(box.y2)
        ],
        advanceWidth,
        width: roundToTenth(advanceWidth)
    };
}

/**
 * Check a measurement against the signed-off catalog frame and cell width,
 * and confirm the sequence consolidated to exactly one glyph/sticker.
 * @param {opentype.Font} font
 * @param {object} sticker catalog entry
 * @param {object} [options]
 * @returns {object} verification result
 */
export function verifySticker(font, sticker, options) {
    const measured = measureSticker(font, sticker, options);
    const frameOk = measured.frame.every((value, i) => value === roundToTenth(sticker.frame[i]));
    const widthOk = measured.width === roundToTenth(sticker.width);
    const singleSticker = measured.glyphIndexes.length === 1 &&
        (sticker.glyphIndex === undefined || measured.glyphIndexes[0] === sticker.glyphIndex);
    return {
        id: measured.id,
        label: measured.label,
        text: measured.text,
        glyphIndexes: measured.glyphIndexes,
        measuredFrame: measured.frame,
        expectedFrame: sticker.frame,
        measuredWidth: measured.width,
        expectedWidth: sticker.width,
        frameOk,
        widthOk,
        singleSticker,
        ok: frameOk && widthOk && singleSticker,
        measurement: measured
    };
}

/**
 * Verify every catalog sticker (or a subset of ids).
 * @param {opentype.Font} font
 * @param {object} [options]
 * @param {string[]} [options.ids] restrict to catalog ids
 * @param {object} [options.renderOptions]
 * @returns {{results: object[], allOk: boolean}}
 */
export function verifyStampSheet(font, options) {
    const opts = options || {};
    const ids = opts.ids || null;
    const stickers = ids ? STAMP_CATALOG.filter(sticker => ids.indexOf(sticker.id) !== -1) : STAMP_CATALOG;
    const results = stickers.map(sticker => verifySticker(font, sticker, {
        fontSize: opts.fontSize,
        renderOptions: opts.renderOptions
    }));
    return { results, allOk: results.every(result => result.ok) };
}

/**
 * Render one sticker as a standalone SVG document, framed by its recorded
 * bounding box inside a 1269.5-wide cell.
 * @param {object} result verifySticker result (contains measurement.path)
 * @param {object} [options]
 * @returns {string} SVG markup
 */
export function stickerSvg(result, options) {
    const opts = options || {};
    const width = opts.width || STAMP_CELL_WIDTH;
    const margin = opts.margin || 40;
    const frame = result.expectedFrame || [
        result.measurement.bbox.left,
        result.measurement.bbox.top,
        result.measurement.bbox.right,
        result.measurement.bbox.bottom
    ];
    // Font coordinates are y-up; the group flips them for SVG (y-down).
    // Place the baseline so the frame's upper edge sits at `margin`.
    const baselineY = margin + frame[3];
    const height = margin + (frame[3] - frame[1]) + margin;
    const d = result.measurement.path.toPathData();
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height.toFixed(1)}" viewBox="0 0 ${width} ${height.toFixed(1)}">`,
        `  <rect x="0" y="0" width="${width}" height="${height.toFixed(1)}" fill="#ffffff"/>`,
        `  <g transform="translate(0 ${baselineY.toFixed(1)}) scale(1 -1)">`,
        `    <path d="${d}" fill="#111111"/>`,
        '  </g>',
        '</svg>'
    ].join('\n');
}

/**
 * Build the print sheet SVG: one 1269.5 cell per Friday sticker, with the
 * recorded outer frame and the die-cut grid lines.
 * @param {object[]} results verify results for the sheet stickers
 * @param {object} [options]
 * @returns {string} SVG markup
 */
export function stampSheetSvg(results, options) {
    const opts = options || {};
    const cellWidth = opts.cellWidth || STAMP_CELL_WIDTH;
    const marginX = opts.marginX || 40;
    const topMargin = 60;
    const baselineY = topMargin + 156.3; // keeps the full em box (-839.8..156.3) on sheet
    const bandBottom = baselineY + 839.8;
    const labelY = bandBottom + 70;
    const sheetHeight = labelY + 120;
    const sheetWidth = marginX * 2 + cellWidth * results.length;
    const parts = [];
    parts.push('<?xml version="1.0" encoding="UTF-8"?>');
    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${sheetWidth}" height="${sheetHeight}" viewBox="0 0 ${sheetWidth} ${sheetHeight}" font-family="sans-serif">`);
    parts.push(`  <rect x="0" y="0" width="${sheetWidth}" height="${sheetHeight}" fill="#ffffff"/>`);
    // Die-cut cell grid (刀线): one 1269.5 cell per sticker.
    for (let c = 0; c <= results.length; c += 1) {
        const x = marginX + c * cellWidth;
        parts.push(`  <line x1="${x.toFixed(1)}" y1="24" x2="${x.toFixed(1)}" y2="${(labelY + 20).toFixed(1)}" stroke="#c0392b" stroke-width="2"/>`);
    }
    parts.push(`  <line x1="${marginX}" y1="24" x2="${(sheetWidth - marginX).toFixed(1)}" y2="24" stroke="#c0392b" stroke-width="2"/>`);
    parts.push(`  <line x1="${marginX}" y1="${(labelY + 20).toFixed(1)}" x2="${(sheetWidth - marginX).toFixed(1)}" y2="${(labelY + 20).toFixed(1)}" stroke="#c0392b" stroke-width="2"/>`);
    for (let c = 0; c < results.length; c += 1) {
        const result = results[c];
        const ox = marginX + c * cellWidth;
        const m = result.measurement;
        // Sticker outline in the cell's font coordinate space, flipped to SVG.
        const d = m.path.toPathData();
        parts.push(`  <g transform="translate(${ox.toFixed(1)} ${baselineY.toFixed(1)}) scale(1 -1)">`);
        parts.push(`    <path d="${d}" fill="#111111"/>`);
        parts.push('  </g>');
        // Recorded outer frame (getBoundingBox rectangle) in SVG coordinates.
        const frame = result.expectedFrame;
        const fx = ox + frame[0];
        const fy = baselineY - frame[3];
        const fw = frame[2] - frame[0];
        const fh = frame[3] - frame[1];
        parts.push(`  <rect x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" width="${fw.toFixed(1)}" height="${fh.toFixed(1)}" fill="none" stroke="#2b6cb0" stroke-width="1.5" stroke-dasharray="8 5"/>`);
        const labelX = ox + cellWidth / 2;
        parts.push(`  <text x="${labelX.toFixed(1)}" y="${(labelY - 18).toFixed(1)}" text-anchor="middle" font-size="44" fill="#111111">${escapeXml(result.label)} ${result.text}</text>`);
        parts.push(`  <text x="${labelX.toFixed(1)}" y="${(labelY + 34).toFixed(1)}" text-anchor="middle" font-size="34" fill="#2b6cb0">${result.expectedFrame.join(',')} · w=${result.expectedWidth}</text>`);
    }
    parts.push('</svg>');
    return parts.join('\n');
}

/**
 * Minimal XML escaping for label text embedded in SVG.
 * @param {string} value
 * @returns {string}
 */
export function escapeXml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

/**
 * Build the JSON manifest for the batch verification.
 * @param {object} verification verifyStampSheet result
 * @param {object} [meta] extra metadata
 * @returns {object}
 */
export function buildManifest(verification, meta) {
    return {
        cellWidth: STAMP_CELL_WIDTH,
        fontSize: STAMP_FONT_SIZE,
        allOk: verification.allOk,
        generatedAt: new Date().toISOString(),
        ...(meta || {}),
        stickers: verification.results.map(result => ({
            id: result.id,
            label: result.label,
            text: result.text,
            glyphIndexes: result.glyphIndexes,
            measuredFrame: result.measuredFrame,
            expectedFrame: result.expectedFrame,
            measuredWidth: result.measuredWidth,
            expectedWidth: result.expectedWidth,
            frameOk: result.frameOk,
            widthOk: result.widthOk,
            singleSticker: result.singleSticker,
            ok: result.ok
        }))
    };
}
