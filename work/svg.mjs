import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const font = opentype.parse(fs.readFileSync(process.argv[2]));
const upm = font.unitsPerEm;
const words = process.argv.slice(3);

let svg = '<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1100 1200 1250">\n';
let xOffset = 0;
for (const w of words) {
    const glyphs = font.stringToGlyphs(w);
    let x = 0;
    for (const g of glyphs) {
        const p = g.getPath(x, 0, upm);
        svg += '<g fill="' + (g.index === 341 ? '#222' : g.index === 366 ? '#c0392b' : '#1f6feb') + '">' + p.toPathData({}) + '</g>\n';
        x += g.advanceWidth;
    }
    // group label spacing
    xOffset += x + 80;
}
svg += '</svg>\n';
fs.writeFileSync('/workspace/work/render.svg', svg);
console.log('wrote /workspace/work/render.svg, groups:', words.join(' | '));

// Geometric confirmation: the stacked mark glyph must be a single glyph whose
// outline covers both the NIKHAHIT circle band and the raised tone band.
for (const [w, expectedGid] of [['น้ำ', 453], ['น๊ำ', 455], ['น๋ำ', 449]]) {
    const g = font.stringToGlyphs(w)[1];
    const bb = g.getBoundingBox();
    console.log(w, 'middle glyph gid=' + g.index, 'expected=' + expectedGid,
        'match=' + (g.index === expectedGid),
        'displayBox=[' + Math.round(bb.x1) + ',' + Math.round(-bb.y2) + ',' + Math.round(bb.x2) + ',' + Math.round(-bb.y1) + ']',
        'reachesY-1017=' + (Math.round(-bb.y2) === -1017));
}
