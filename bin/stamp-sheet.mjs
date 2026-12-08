#!/usr/bin/env node
/**
 * stamp-sheet-lab command line.
 *
 * Verifies the returned emoji stickers against the workshop frames recorded
 * in the task brief and writes the Friday print sheet (SVG + JSON manifest)
 * into ./stamp-sheet by default.
 *
 * Usage:
 *   node bin/stamp-sheet.mjs [--font=test/fonts/noto-emoji.ttf]
 *                            [--out=stamp-sheet] [--check] [--json]
 *
 * Exit code is non-zero if any catalog sticker no longer lands in its cell
 * with the signed-off frame / single-glyph consolidation.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '../src/opentype.mjs';
import {
    STAMP_CATALOG,
    FRIDAY_REPRINT_IDS,
    verifyStampSheet,
    stampSheetSvg,
    stickerSvg,
    buildManifest
} from '../src/stamp-sheet.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
    const args = {
        font: path.join(repoRoot, 'test', 'fonts', 'noto-emoji.ttf'),
        out: path.join(repoRoot, 'stamp-sheet'),
        check: false,
        json: false
    };
    for (const arg of argv.slice(2)) {
        if (arg === '--check') {
            args.check = true;
        } else if (arg === '--json') {
            args.json = true;
        } else if (arg.startsWith('--font=')) {
            args.font = path.resolve(repoRoot, arg.slice('--font='.length));
        } else if (arg.startsWith('--out=')) {
            args.out = path.resolve(repoRoot, arg.slice('--out='.length));
        } else if (arg === '--help' || arg === '-h') {
            args.help = true;
        } else {
            throw new Error(`Unknown argument: ${arg}`);
        }
    }
    return args;
}

function printTable(verification) {
    const header = ['id', 'glyphs', 'frame (rounded)', 'width', 'check'];
    console.log(header.join('\t'));
    for (const result of verification.results) {
        const check = result.ok ? 'PASS' : 'FAIL';
        console.log([
            result.id,
            `[${result.glyphIndexes.join(',')}]`,
            result.measuredFrame.join(','),
            String(result.measuredWidth),
            `${check}${result.frameOk ? '' : ' frame'}${result.widthOk ? '' : ' width'}${result.singleSticker ? '' : ' glyphs'}`
        ].join('\t'));
    }
}

function main() {
    const args = parseArgs(process.argv);
    if (args.help) {
        console.log('Usage: node bin/stamp-sheet.mjs [--font=PATH] [--out=DIR] [--check] [--json]');
        return 0;
    }
    if (!fs.existsSync(args.font)) {
        console.error(`Font not found: ${args.font}`);
        return 2;
    }
    const font = parse(fs.readFileSync(args.font));
    const verification = verifyStampSheet(font);
    const manifest = buildManifest(verification, {
        font: path.relative(repoRoot, args.font),
        fridayReprintIds: FRIDAY_REPRINT_IDS
    });

    if (args.json) {
        process.stdout.write(JSON.stringify(manifest, null, 2) + '\n');
    } else {
        printTable(verification);
    }

    if (!verification.allOk) {
        console.error('\nStamp sheet verification FAILED: one or more stickers are not in their cell.');
        return 1;
    }
    if (!args.json) {
        console.log(`\nAll ${verification.results.length} catalog stickers land in one ${STAMP_CATALOG[0].width} cell.`);
    }

    if (args.check) {
        if (!args.json) console.log('--check: no files written.');
        return 0;
    }

    fs.mkdirSync(args.out, { recursive: true });
    const stickersDir = path.join(args.out, 'stickers');
    fs.mkdirSync(stickersDir, { recursive: true });

    const fridayResults = FRIDAY_REPRINT_IDS.map(id =>
        verification.results.find(result => result.id === id)
    ).filter(Boolean);
    const sheetSvg = stampSheetSvg(fridayResults);
    const sheetPath = path.join(args.out, 'friday-stamp-sheet.svg');
    fs.writeFileSync(sheetPath, sheetSvg, 'utf8');

    const manifestPath = path.join(args.out, 'stamp-manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

    for (const result of verification.results) {
        const svg = stickerSvg(result);
        fs.writeFileSync(path.join(stickersDir, `${result.id}.svg`), svg, 'utf8');
    }

    if (!args.json) {
        console.log(`Wrote ${path.relative(repoRoot, sheetPath)}`);
        console.log(`Wrote ${path.relative(repoRoot, manifestPath)}`);
        console.log(`Wrote ${verification.results.length} per-sticker SVGs under ${path.relative(repoRoot, stickersDir)}/`);
    }
    return 0;
}

try {
    process.exitCode = main();
} catch (error) {
    console.error(error && error.stack ? error.stack : String(error));
    process.exit(2);
}
