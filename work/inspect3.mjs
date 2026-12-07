import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));
const gsub = font.tables.gsub;

function gname(i) {
    try { return font.glyphs.get(i).name; } catch { return '#' + i; }
}

// feature -> lookup indices
for (const f of gsub.features) {
    console.log('FEATURE', f.tag, 'lookups', f.feature.lookupListIndices);
}

const lookups = gsub.lookups;
lookups.forEach((l, i) => {
    console.log('--- lookup', i, 'type', l.lookupType, 'flag', l.lookupFlag);
    for (const st of (l.subtables || [])) {
        console.log(JSON.stringify(st, (k, v) => {
            if (k === 'range' || k === 'glyphs') return v;
            return v;
        }, 1).slice(0, 4000));
    }
});
