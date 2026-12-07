import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import Bidi from '/workspace/src/bidi.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));

for (const s of ['นำ', 'น่า', 'น้ำ', 'น๊ำ', 'น๋ำ']) {
    const bidi = new Bidi();
    bidi.registerModifier('glyphIndex', null, token => font.charToGlyphIndex(token.char));
    const features = [{ script: 'thai', tags: ['liga', 'rlig', 'ccmp'] }];
    bidi.applyFeatures(font, features);
    bidi.setText(s);
    bidi.processText(s);
    const out = bidi.getTextGlyphs(s);
    console.log(s, '->', out.map(i => i + ':' + font.glyphs.get(i).name).join(' | '));
}
