import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const font = opentype.parse(fs.readFileSync(process.argv[2]));
const upm = font.unitsPerEm;

function disp(bb) { return [Math.round(bb.x1), Math.round(-bb.y2), Math.round(bb.x2), Math.round(-bb.y1)]; }

const words = ['น้ำใจ', 'น้ำตา', 'น่านน้ำ', 'น๋ำ', 'น๊ำ', 'น้ำ', 'aน้ำb', 'น้ำ น่า นำ'];
for (const w of words) {
    const glyphs = font.stringToGlyphs(w);
    const names = glyphs.map(g => g.index + ':' + g.name);
    const text = font.getPath(w, 0, 0, upm).getBoundingBox();
    // total width via advances
    let width = 0; for (const g of glyphs) width += g.advanceWidth;
    console.log(JSON.stringify(w), '->', names.join(','), '| width', width, '| overall', disp(text));
}

// bidi text round trip (getText must be unchanged)
const sample = 'เป็นคนใจดีสำหรับทุกคน';
const bidi = new (await import('/workspace/src/bidi.mjs')).default();
bidi.registerModifier('glyphIndex', null, token => font.charToGlyphIndex(token.char));
bidi.applyFeatures(font, [{ script: 'thai', tags: ['liga', 'rlig', 'ccmp'] }]);
bidi.getTextGlyphs(sample);
console.log('getText roundtrip preserved:', bidi.tokenizer.getText() === sample);
