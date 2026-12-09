"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDecimalNumber = parseDecimalNumber;
exports.parseCompactNumber = parseCompactNumber;
exports.clampInteger = clampInteger;
const text_1 = require("shared/parsing/text.js");
const COMPACT_MULTIPLIERS = {
    k: 1_000,
    m: 1_000_000,
    b: 1_000_000_000
};
/** Parse a plain localized number such as 17,400 or 4.6. */
function parseDecimalNumber(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    const normalized = text.replace(/,/g, "");
    const match = normalized.match(/-?\d+(?:\.\d+)?/);
    if (!match)
        return null;
    const result = Number(match[0]);
    return Number.isFinite(result) ? result : null;
}
/** Parse compact counts such as 1.2K, 10K+, 2M. */
function parseCompactNumber(value) {
    const text = (0, text_1.normalizeWhitespace)(value).replace(/,/g, "");
    if (!text)
        return null;
    const compact = text.match(/(-?\d+(?:\.\d+)?)\s*([kmb])\+?/i);
    if (compact?.[1] && compact[2]) {
        const amount = Number(compact[1]);
        const multiplier = COMPACT_MULTIPLIERS[compact[2].toLowerCase()];
        if (Number.isFinite(amount) && multiplier) {
            return Math.round(amount * multiplier);
        }
    }
    return parseDecimalNumber(text);
}
function clampInteger(value, min, max) {
    return Math.min(max, Math.max(min, Math.trunc(value)));
}
