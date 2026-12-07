import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import Bidi from '/workspace/src/bidi.mjs';
import FeatureQuery from '/workspace/src/features/featureQuery.mjs';
import { ContextParams } from '/workspace/src/tokenizer.mjs';

const fontPath = process.argv[2];
const s = process.argv[3];
const font = opentype.parse(fs.readFileSync(fontPath));

const bidi = new Bidi();
bidi.registerModifier('glyphIndex', null, token => font.charToGlyphIndex(token.char));
bidi.applyFeatures(font, [{ script: 'thai', tags: ['liga', 'rlig', 'ccmp'] }]);
// build tokens via a fresh tokenize without applying contexts
bidi.setText(s);
const tokenizer = bidi.tokenizer;
tokenizer.tokenize(s);
const q = bidi.query;
const tokens = tokenizer.tokens;

let contextParams = new ContextParams(tokens.map(t => t.activeState.value), 0);
console.log('initial:', contextParams.context.map(i => i + ':' + font.glyphs.get(i).name).join(','));
for (let index = 0; index < contextParams.context.length; index++) {
    contextParams.setCurrentIndex(index);
    const subs = q.lookupFeature({ tag: 'ccmp', script: 'thai', contextParams });
    if (subs instanceof Error) { console.log('index', index, 'ERROR', subs.message); continue; }
    const acts = (subs || []).filter(x => x && x.tag);
    if (acts.length) console.log('index', index, '->', acts.map(x => x.tag + ':' + JSON.stringify(x.substitution)).join('; '));
}
