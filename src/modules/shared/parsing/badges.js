"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.classifyAmazonBadge = classifyAmazonBadge;
exports.parseAmazonBadges = parseAmazonBadges;
const text_1 = require("shared/parsing/text.js");
function classifyAmazonBadge(value) {
    const normalized = (0, text_1.normalizeForSearch)(value);
    if (normalized.includes("best seller"))
        return "best-seller";
    if (normalized.includes("amazon's choice") || normalized.includes("amazons choice")) {
        return "amazon-choice";
    }
    if (normalized.includes("overall pick"))
        return "overall-pick";
    return "other";
}
function parseAmazonBadges(values) {
    return (0, text_1.uniqueNonEmpty)(values.map(text_1.normalizeWhitespace)).map((label) => ({
        code: classifyAmazonBadge(label),
        label
    }));
}
