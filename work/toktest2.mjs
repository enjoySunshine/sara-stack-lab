import Tokenizer, { Token } from '/workspace/src/tokenizer.mjs';
import { isThaiChar } from '/workspace/src/char.mjs';

function startCheck(cp) {
    const prev = cp.get(-1);
    return (prev === null && isThaiChar(cp.current)) || (!isThaiChar(prev) && isThaiChar(cp.current));
}
function endCheck(cp) {
    const next = cp.get(1);
    return next === null || !isThaiChar(next);
}

function dump(t, label) {
    console.log(label, 'tokens:', t.tokens.map(x=>x.char).join('|'));
    console.log('  ranges:', t.getContextRanges('thaiWord').map(r => t.getRangeTokens(r).map(x=>x.char).join('')));
}

const t = new Tokenizer();
t.registerContextChecker('thaiWord', startCheck, endCheck);
t.tokenize('กข ำค');
dump(t, 'before');

// NON-silent single insert after idx3
t.insertToken([new Token('า')], 4);
dump(t, 'after insert า at 4 (non-silent)');
t.replaceToken(3, new Token('ํ'));
dump(t, 'after replace idx3 with ํ (non-silent)');
