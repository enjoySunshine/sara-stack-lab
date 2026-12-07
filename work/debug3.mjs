import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';
import FeatureQuery from '/workspace/src/features/featureQuery.mjs';
import { ContextParams } from '/workspace/src/tokenizer.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));
const q = new FeatureQuery(font);
const name = i => font.glyphs.get(i).name;

function tryLookup(li, context, index) {
    const lookupTable = q.getLookupByIndex(li);
    const cp = new ContextParams(context, index);
    const out = [];
    for (const subtable of q.getLookupSubtables(lookupTable)) {
        const type = q.getSubstitutionType(lookupTable, subtable);
        const method = q.getLookupMethod(lookupTable, subtable);
        let res;
        try { res = type === '21' ? method(context[index]) : method(cp); } catch (e) { res = 'ERR:' + e.message; }
        out.push({ type, res });
    }
    return out;
}

for (const [label, raw] of [['น้ำ', [341,385,367]], ['น๊ำ', [341,386,367]], ['น๋ำ', [341,387,367]], ['นำ', [341,367]], ['น่า', [341,384,366]]]) {
    console.log('====', label);
    // step 1: lookup 3 decomposition of 0E33 if present
    let ctx = raw.slice();
    for (let i = 0; i < ctx.length; i++) {
        if (ctx[i] === 367) {
            const r = tryLookup(3, ctx, i);
            for (const x of r) if (Array.isArray(x.res)) {
                console.log(' lookup3 at', i, name(ctx[i]), '=>', JSON.stringify(x.res), x.res.map(name));
                ctx.splice(i, 1, ...x.res);
            }
        }
    }
    console.log(' after lookup3:', ctx.map(name).join(','));
    // step 2: lookup 4 ligature over each index
    for (let i = 0; i < ctx.length; i++) {
        const r = tryLookup(4, ctx, i);
        for (const x of r) {
            if (x.res && x.res.ligGlyph) {
                console.log(' lookup4 at', i, name(ctx[i]), 'ligGlyph=', x.res.ligGlyph, name(x.res.ligGlyph), 'components', x.res.components.map(name));
            }
        }
    }
}
