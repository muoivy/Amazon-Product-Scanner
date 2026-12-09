"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonRating = parseAmazonRating;
const numbers_1 = require("shared/parsing/numbers.js");
const text_1 = require("shared/parsing/text.js");
function parseAmazonRating(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    const parsed = (0, numbers_1.parseDecimalNumber)(text);
    if (parsed === null || parsed < 0 || parsed > 5)
        return null;
    return parsed;
}
