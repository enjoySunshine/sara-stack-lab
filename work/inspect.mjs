import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));

console.log('unitsPerEm:', font.unitsPerEm);
console.log('numGlyphs:', font.glyphs.length);

const samples = [
    ['น', 'THAI CHARACTER NO NU'],
    ['นำ', 'no nu + sara am (U+0E33)'],
    ['น่า', 'no nu + mai ek + sara am'],
    ['น้ำ', 'no nu + mai tho + sara am'],
    ['น๊ำ', 'no nu + mai tri + nik + sara aa'],
    ['น๋ำ', 'no nu + mai chattawa + nik + sara aa'],
    ['น้', 'no nu + mai tho alone'],
];

function glyphInfo(name) {
    const idx = font.charToGlyphIndex(name);
    const g = font.glyphs.get(idx);
    const bb = g.getBoundingBox();
    return { idx, name: g.name, unicode: g.unicode, advanceWidth: g.advanceWidth, bbox: bb, numberOfContours: g.numberOfContours };
}

for (const [s, desc] of samples) {
    console.log('====', s, JSON.stringify([...s].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'))), desc);
    for (const ch of s) {
        console.log('  char', ch, JSON.stringify(glyphInfo(ch)));
    }
    // full string layout
    const path = font.getPath(s, 0, 0, font.unitsPerEm);
    const bb = path.getBoundingBox();
    console.log('  string bbox @1000:', bb);
    const glyphs = font.stringToGlyphs(s);
    console.log('  string glyphs:', glyphs.map(g => g.index + ':' + g.name).join(', '));
}
