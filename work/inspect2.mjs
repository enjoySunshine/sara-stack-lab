import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));

console.log('tables:', Object.keys(font.tables).join(', '));
const gsub = font.tables.gsub;
if (gsub) {
    console.log('GSUB scripts:', Object.keys(gsub.scripts || {}));
    console.log('GSUB features:', (gsub.features || []).map(f => f.tag));
    const lookups = gsub.lookups || [];
    lookups.forEach((l, i) => {
        console.log('lookup', i, 'type', l.lookupType, 'subtables:', (l.subtables||[]).length);
        for (const st of (l.subtables || [])) {
            if (st.coverage) {
                console.log('  coverage glyphs:', st.coverage.range ? JSON.stringify(st.coverage.range) : JSON.stringify(st.coverage.glyphs));
            }
            if (st.substitution) console.log('  substitution:', JSON.stringify(st.substitution));
            if (st.ligatures) {
                for (const [k, v] of Object.entries(st.ligatures)) {
                    console.log('  lig', k, '=>', JSON.stringify(v));
                }
            }
        }
    });
}
