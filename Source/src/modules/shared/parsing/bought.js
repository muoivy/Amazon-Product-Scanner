"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isBoughtSignalText = isBoughtSignalText;
exports.parseBoughtSignal = parseBoughtSignal;
const numbers_1 = require("shared/parsing/numbers.js");
const text_1 = require("shared/parsing/text.js");
const BOUGHT_SIGNAL_PATTERN = /\b(?:bought|purchased)\s+in\s+(?:the\s+)?past\s+(?:month|week)\b/i;
function isBoughtSignalText(value) {
    return BOUGHT_SIGNAL_PATTERN.test((0, text_1.normalizeWhitespace)(value));
}
function parseBoughtSignal(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text || !isBoughtSignalText(text))
        return { text: "", minimum: null };
    const match = text.match(/([\d,.]+\s*[KMB]?\+?)/i);
    return {
        text,
        minimum: match?.[1] ? (0, numbers_1.parseCompactNumber)(match[1]) : null
    };
}
