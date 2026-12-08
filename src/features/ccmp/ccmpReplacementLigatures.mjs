import { ContextParams } from '../../tokenizer.mjs';
import applySubstitution from '../applySubstitution.mjs';
import { isVariationSelectorChar } from '../../char.mjs';

// @TODO: use commonFeatureUtils.js for reduction of code duplication
// once #564 has been merged.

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
 * Apply ccmp replacement ligatures to a context range
 *
 * Variation selectors (e.g. U+FE0F emoji presentation) are invisible markers
 * that may sit inside a ZWJ/emoji sequence, between the base glyph and the
 * ZWJ or between ligature components. GSUB ccmp ligature rules never include
 * variation selector glyphs, and the Unicode Variation Sequence pass runs
 * after this one, so without removing the markers from the composition context
 * the strict component match fails and the sequence is laid out as several
 * adjacent glyphs instead of one composed sticker.
 *
 * The markers are taken out of the composition working set before matching
 * (and marked deleted in the token stream); the remaining tokens are exactly
 * the glyph sequence described by the ccmp ligature rules, so substitution
 * span accounting stays aligned.
 * @param {ContextRange} range a range of tokens
 */
function ccmpReplacementLigatures(range) {
    const script = 'delf';
    const tag = 'ccmp';
    const rangeTokens = this.tokenizer.getRangeTokens(range);
    const tokens = [];
    for (let i = 0; i < rangeTokens.length; i += 1) {
        const token = rangeTokens[i];
        if (isVariationSelectorChar(token.char)) {
            // The marker has no glyph of its own in the composed result.
            token.setState('deleted', true);
            continue;
        }
        tokens.push(token);
    }
    let contextParams = getContextParams(tokens);
    for(let index = 0; index < contextParams.context.length; index++) {
        if (!this.query.getFeature({tag, script, contextParams})){
            continue;
        }
        contextParams.setCurrentIndex(index);
        let substitutions = this.query.lookupFeature({
            tag, script, contextParams
        });
        if (substitutions.length) {
            for(let i = 0; i < substitutions.length; i++) {
                const action = substitutions[i];
                applySubstitution(action, tokens, index);
            }
            contextParams = getContextParams(tokens);
        }
    }
}

export default ccmpReplacementLigatures;
