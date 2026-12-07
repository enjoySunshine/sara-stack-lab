import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import Bidi from '/workspace/src/bidi.mjs';
import { Token } from '/workspace/src/tokenizer.mjs';

const fontPath = process.argv[2];
const s = process.argv[3];
console.log('input codepoints:', [...s].map(c => c.codePointAt(0).toString(16)));
const font = opentype.parse(fs.readFileSync(fontPath));

const origSetState = Token.prototype.setState;
Token.prototype.setState = function(key, value) {
    console.log('  setState', key, '=', JSON.stringify(value), 'on char', this.char);
    return origSetState.call(this, key, value);
};

const bidi = new Bidi();
bidi.registerModifier('glyphIndex', null, token => font.charToGlyphIndex(token.char));
bidi.applyFeatures(font, [{ script: 'thai', tags: ['liga', 'rlig', 'ccmp'] }]);
const indexes = bidi.getTextGlyphs(s);
console.log('RESULT ->', indexes.map(i => i + ':' + font.glyphs.get(i).name).join(' | '));
console.log('num tokens:', bidi.tokenizer.tokens.length);
bidi.tokenizer.tokens.forEach((t, i) => {
    console.log('  ', i, t.char, 'deleted=' + !!t.state.deleted, 'active=', JSON.stringify(t.activeState));
});
