/**
 * Apply Thai Glyph Composition feature to tokens
 */

import { ContextParams } from '../../tokenizer.mjs';
import { SubstitutionAction } from '../featureQuery.mjs';
import applySubstitution from '../applySubstitution.mjs';

/**
  * Update context params
  * @param {any} tokens a list of tokens
  * @param {number} index current item index
  */
function getContextParams(tokens, index) {
    const context = tokens.map(token => token.activeState.value);
    return new ContextParams(context, index || 0);
}

/**
  * A lookupFeature result mixes raw glyph indexes with SubstitutionAction
  * objects; only the latter represent an actual substitution to apply.
  * @param {any} item a returned context entry
  * @returns {boolean}
  */
function isSubstitutionAction(item) {
    return item instanceof SubstitutionAction;
}

/**
  * Handle a one-to-many glyph decomposition (GSUB Multiple Substitution,
  * lookup type 2), e.g. SARA AM (U+0E33) -> NIKHAHIT (U+0E4D) + SARA AA
  * (U+0E32). The generic substitution applier can only keep or shrink the
  * token stream, never grow it, so a decomposition is resolved against the
  * preceding combining mark without adding tokens:
  *
  *   [tone mark][SARA AM]  ->  [tone+NIKHAHIT ligature][SARA AA]
  *
  * The ligature itself is produced by the font's own ccmp ligature lookup,
  * queried on the context as if SARA AM had already been decomposed. When
  * there is no preceding mark to compose with, SARA AM is left untouched
  * because its composite outline already matches the decomposed rendering.
  *
  * @param {object} query the feature query
  * @param {any} tokens the tokens of the current range
  * @param {number} index token index of the glyph being decomposed
  * @param {number[]} decomposition replacement glyph indexes of the lookup 2
  * @returns {boolean} whether a substitution was applied
  */
function applyDecomposition(query, tokens, index, decomposition) {
    if (index === 0) return false;
    const markGlyph = tokens[index - 1].activeState.value;
    const syntheticContext = [markGlyph].concat(decomposition);
    const probeParams = new ContextParams(syntheticContext, 0);
    const result = query.lookupFeature({
        tag: 'ccmp', script: 'thai', contextParams: probeParams
    });
    const ligatureActions = (Array.isArray(result) ? result : [])
        .filter(action => isSubstitutionAction(action) && action.id === 41);
    if (!ligatureActions.length) return false;

    // First decomposed glyph + the preceding mark become the ligature.
    tokens[index - 1].setState('ccmp', ligatureActions[0].substitution.ligGlyph);
    // The remaining decomposed glyphs (SARA AA) reuse the SARA AM token, so
    // no token is added and the source character / word range stay intact.
    tokens[index].setState('ccmp', decomposition[decomposition.length - 1]);
    return true;
}

/**
  * Apply Thai required glyphs composition substitutions
  * @param {ContextRange} range a range of tokens
  */
function thaiGlyphComposition(range) {
    const script = 'thai';
    let changed = true;
    while (changed) {
        changed = false;
        const tokens = this.tokenizer.getRangeTokens(range);
        let contextParams = getContextParams(tokens, 0);
        for (let index = 0; index < contextParams.context.length; index++) {
            contextParams.setCurrentIndex(index);
            const substitutions = this.query.lookupFeature({
                tag: 'ccmp', script, contextParams
            });
            if (!Array.isArray(substitutions)) continue;
            const actions = substitutions.filter(isSubstitutionAction);
            if (!actions.length) continue;
            for (let i = 0; i < actions.length; i++) {
                const action = actions[i];
                if (action.id === 21) {
                    // Resolve the decomposition without growing the token list.
                    if (applyDecomposition(this.query, tokens, index, action.substitution)) {
                        changed = true;
                    }
                } else {
                    applySubstitution(action, tokens, index);
                    changed = true;
                }
            }
            // A resolved decomposition can enable a ligature checked elsewhere
            // in the range, so restart the scan until nothing changes.
            if (changed) break;
        }
    }
}

export default thaiGlyphComposition;
