import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import FeatureQuery from '/workspace/src/features/featureQuery.mjs';
import { ContextParams } from '/workspace/src/tokenizer.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));
const q = new FeatureQuery(font);

function name(i){ return font.glyphs.get(i).name; }

for (const s of [['นำ',[341,367]], ['น้ำ',[341,385,367]], ['น่า',[341,384,366]]]) {
    const [label, ctx] = s;
    console.log('====', label, ctx.map(name).join(','));
    // simulate ccmp feature 2 lookups [3,4,5,11,14]
    const feature = q.features ? null : null;
    const feat = q.getFeature({tag:'ccmp', script:'thai'});
    console.log('ccmp feature lookups:', feat.lookupListIndexes);
    let context = ctx.slice();
    for (const li of feat.lookupListIndexes) {
        const lookupTable = q.getLookupByIndex(li);
        for (let index = 0; index < context.length; index++) {
            const cp = new ContextParams(context, index);
            for (const subtable of q.getLookupSubtables(lookupTable)) {
                const type = q.getSubstitutionType(lookupTable, subtable);
                const method = q.getLookupMethod(lookupTable, subtable);
                let res;
                try { res = type === '41' ? method(cp) : (type==='21'? method(context[index]) : method(cp)); }
                catch (e) { res = 'ERR:' + e.message; }
                if (res && !(typeof res === 'object' && 'ligGlyph' in res === false && Array.isArray(res)===false)) {
                    console.log(' lookup', li, 'type', type, 'at idx', index, 'current', name(context[index]), '=>', JSON.stringify(res));
                }
            }
        }
    }
}
