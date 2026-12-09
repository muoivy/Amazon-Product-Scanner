"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stripDirectionalMarks = stripDirectionalMarks;
exports.normalizeWhitespace = normalizeWhitespace;
exports.normalizeForSearch = normalizeForSearch;
exports.nonEmptyOrNull = nonEmptyOrNull;
exports.uniqueNonEmpty = uniqueNonEmpty;
/** Remove invisible directional marks that often appear in Amazon text. */
function stripDirectionalMarks(value) {
    return value.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");
}
function normalizeWhitespace(value) {
    return stripDirectionalMarks(String(value ?? ""))
        .replace(/\u00a0/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}
function normalizeForSearch(value) {
    return normalizeWhitespace(value).toLocaleLowerCase("en-US");
}
function nonEmptyOrNull(value) {
    const normalized = normalizeWhitespace(value);
    return normalized.length > 0 ? normalized : null;
}
function uniqueNonEmpty(values) {
    return [...new Set(values.map(normalizeWhitespace).filter(Boolean))];
}
