import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));
const upm = font.unitsPerEm;

const strings = ['นำ', 'น่า', 'น้ำ', 'น๊ำ', 'น๋ำ', 'น้'];

function disp(bb) {
    // library coords (y up) -> display coords (y down): x1,-y2,x2,-y1
    return [Math.round(bb.x1), Math.round(-bb.y2), Math.round(bb.x2), Math.round(-bb.y1)];
}

for (const s of strings) {
    console.log('====', s, JSON.stringify([...s].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'))));
    const glyphs = font.stringToGlyphs(s);
    let x = 0;
    const pieces = [];
    for (const g of glyphs) {
        const local = g.getBoundingBox();
        const shifted = { x1: local.x1 + x, y1: local.y1, x2: local.x2 + x, y2: local.y2 };
        pieces.push({ gid: g.index, name: g.name, x, adv: g.advanceWidth, dispBBox: disp(shifted) });
        x += g.advanceWidth;
    }
    for (const p of pieces) console.log('  ', p.gid, p.name, 'x=' + p.x, 'adv=' + p.adv, 'dispBBox=' + JSON.stringify(p.dispBBox));
    const path = font.getPath(s, 0, 0, upm);
    console.log('   total width:', x, ' overall disp bbox:', disp(path.getBoundingBox()));
}
