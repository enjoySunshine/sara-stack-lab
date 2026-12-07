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
bidi.getTextGlyphs(s);
const q = bidi.query;
const tokens = bidi.tokenizer.tokens;

// Replicate thaiGlyphComposition loop manually with logging
let contextParams = new ContextParams(tokens.map(t => t.activeState.value), 0);
console.log('initial context:', contextParams.context, contextParams.context.map(i => font.glyphs.get(i).name));
for (let index = 0; index < contextParams.context.length; index++) {
    contextParams.setCurrentIndex(index);
    const subs = q.lookupFeature({ tag: 'ccmp', script: 'thai', contextParams });
    console.log('index', index, 'current', contextParams.current, font.glyphs.get(contextParams.current).name);
    if (subs instanceof Error) { console.log('  ERROR', subs.message); continue; }
    console.log('  substitutions:', subs ? subs.map(x => x && x.tag ? x.tag + ':' + JSON.stringify(x.substitution) : String(x)) : null);
}
