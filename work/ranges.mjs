import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import Bidi from '/workspace/src/bidi.mjs';

const fontPath = process.argv[2];
const s = process.argv[3];
const font = opentype.parse(fs.readFileSync(fontPath));

const bidi = new Bidi();
bidi.registerModifier('glyphIndex', null, token => font.charToGlyphIndex(token.char));
bidi.applyFeatures(font, [{ script: 'thai', tags: ['liga', 'rlig', 'ccmp'] }]);
bidi.getTextGlyphs(s); // trigger tokenize
const ranges = bidi.tokenizer.getContextRanges('thaiWord');
console.log('word:', s, '[...' + [...s].map(c=>c.codePointAt(0).toString(16)) + ']');
for (const r of ranges) {
    const toks = bidi.tokenizer.getRangeTokens(r);
    console.log('  range start=' + r.startIndex, 'endOffset=' + r.endOffset, 'text=', JSON.stringify(toks.map(t => t.char).join('')));
}
