import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import Bidi from '/workspace/src/bidi.mjs';
import { Token } from '/workspace/src/tokenizer.mjs';

const fontPath = process.argv[2];
const s = process.argv[3];
const font = opentype.parse(fs.readFileSync(fontPath));

const origSetState = Token.prototype.setState;
Token.prototype.setState = function(key, value) {
    if (key === 'deleted' || key === 'ccmp' || key === 'liga' || key === 'rlig') {
        console.log('  setState', key, '=', JSON.stringify(value), 'on char', this.char);
    }
    return origSetState.call(this, key, value);
};

const bidi = new Bidi();
bidi.registerModifier('glyphIndex', null, token => font.charToGlyphIndex(token.char));
bidi.applyFeatures(font, [{ script: 'thai', tags: ['liga', 'rlig', 'ccmp'] }]);
bidi.setText(s);
bidi.processText(s);
const out = bidi.getTextGlyphs(s);
console.log('RESULT', s, '->', out.map(i => i + ':' + font.glyphs.get(i).name).join(' | '));
console.log('token states:');
bidi.tokenizer.tokens.forEach((t, i) => {
    console.log('  ', i, t.char, 'deleted=' + !!t.state.deleted, 'active=', JSON.stringify(t.activeState));
});
