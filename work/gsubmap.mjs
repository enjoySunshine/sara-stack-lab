import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));
const gsub = font.tables.gsub;

console.log('scripts:');
for (const sc of gsub.scripts) {
    const s = sc.script;
    const def = s.defaultLangSys;
    console.log(' script tag', sc.tag, 'default featureIndexes', def && def.featureIndexes);
    if (s.langSysRecords) {
        for (const lr of s.langSysRecords) {
            console.log('   lang', lr.tag, lr.langSys.featureIndexes);
        }
    }
}
console.log('features:');
gsub.features.forEach((f, i) => {
    console.log(' feature', i, f.tag, 'lookups', f.feature.lookupListIndexes);
});
