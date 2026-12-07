import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import FeatureQuery from '/workspace/src/features/featureQuery.mjs';
import { ContextParams, Token } from '/workspace/src/tokenizer.mjs';
import { SubstitutionAction } from '/workspace/src/features/featureQuery.mjs';

const font = opentype.parse(fs.readFileSync(process.argv[2]));
const q = new FeatureQuery(font);
const name = i => font.glyphs.get(i).name;

// synthetic glyph-id context: pretend 0E33 already decomposed
function probe(prevGid, decomposed) {
    const ctx = [prevGid, ...decomposed];
    const cp = new ContextParams(ctx, 0);
    const res = q.lookupFeature({ tag: 'ccmp', script: 'thai', contextParams: cp });
    const acts = (res || []).filter(x => x instanceof SubstitutionAction);
    return acts.map(a => ({ id: a.id, sub: a.substitution }));
}

for (const [tone, label] of [[385,'tho'],[386,'tri'],[387,'chattawa'],[384,'ek']]) {
    console.log(label, 'tone', tone, name(tone), '=>', JSON.stringify(probe(tone, [389, 366])),
        probe(tone, [389,366]).map(a => a.id===41 && name(a.sub.ligGlyph)));
}
// no preceding tone (solo 0E33): probe from decomposition position
const solo = new ContextParams([341, 389, 366], 1);
const r2 = q.lookupFeature({tag:'ccmp', script:'thai', contextParams: solo});
console.log('solo decomp at idx1 actions:', (r2||[]).filter(x=>x instanceof SubstitutionAction).map(a=>a.id));
