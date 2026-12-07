import fs from 'fs';
import * as opentype from '/workspace/src/opentype.mjs';

const fontPath = process.argv[2];
const font = opentype.parse(fs.readFileSync(fontPath));
const upm = font.unitsPerEm;

function disp(bb) {
    return [Math.round(bb.x1), Math.round(-bb.y2), Math.round(bb.x2), Math.round(-bb.y1)];
}

const ids = [366, 367, 384, 385, 386, 387, 388, 389, 390, 437, 438, 439, 440, 441, 442, 443, 444, 445, 446, 447, 448, 449, 450, 451, 452, 453, 454, 455, 456, 457, 458, 466, 467];
for (const id of ids) {
    const g = font.glyphs.get(id);
    if (!g) { console.log(id, 'MISSING'); continue; }
    const bb = g.getBoundingBox();
    const comps = (g.path && g.path.contours) ? undefined : undefined;
    console.log(String(id).padStart(4), (g.name || '').padEnd(12),
        'nc=' + String(g.numberOfContours).padStart(3),
        'adv=' + String(g.advanceWidth).padStart(4),
        'dispBB=' + JSON.stringify(disp(bb)),
        g.isComposite ? ('composite refs=' + JSON.stringify((g.components||[]).map(c => c.glyphIndex))) : '');
}
