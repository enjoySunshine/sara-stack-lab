import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const font = opentype.parse(fs.readFileSync(process.argv[2]));
for (const gid of [389, 366, 341, 385]) {
    const g = font.glyphs.get(gid);
    console.log(gid, g.name, 'unicode=', g.unicode, 'char=', g.unicode ? String.fromCodePoint(g.unicode) : null, '0x' + (g.unicode||0).toString(16));
}
// verify reverse: charToGlyph of those unicodes
for (const cp of [0x0E4D, 0x0E32]) {
    const ch = String.fromCodePoint(cp);
    console.log('char', cp.toString(16), '-> gid', font.charToGlyphIndex(ch));
}
