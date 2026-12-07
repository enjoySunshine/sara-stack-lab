import Tokenizer, { Token, ContextParams } from '/workspace/src/tokenizer.mjs';
import { isThaiChar } from '/workspace/src/char.mjs';

function startCheck(cp) {
    const prev = cp.get(-1);
    return (prev === null && isThaiChar(cp.current)) || (!isThaiChar(prev) && isThaiChar(cp.current));
}
function endCheck(cp) {
    const next = cp.get(1);
    return next === null || !isThaiChar(next);
}

const t = new Tokenizer();
t.registerContextChecker('thaiWord', startCheck, endCheck);
const text = 'กข ำค'; // include a space and the precomposed char
t.tokenize(text);
console.log('before ranges:', t.getContextRanges('thaiWord').map(r => ({ s: r.startIndex, o: r.endOffset, txt: t.getRangeTokens(r).map(x=>x.char).join('') })));

// insert two tokens at index 3 (replace the ำ at idx3 with ํ,า)
const idx = 3;
const a = new Token('ํ');
const b = new Token('า');
t.insertToken([a, b], idx + 1, true);
t.replaceToken(idx, new Token('ํ'), true);
console.log('tokens now:', t.tokens.map(x=>x.char).join('|'));
console.log('after ranges:', t.getContextRanges('thaiWord').map(r => ({ s: r.startIndex, o: r.endOffset, txt: t.getRangeTokens(r).map(x=>x.char).join('') })));
