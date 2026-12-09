"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseMoneyAmount = parseMoneyAmount;
exports.parseMoneyValue = parseMoneyValue;
exports.parseMoneyParts = parseMoneyParts;
exports.parseUnitPriceValue = parseUnitPriceValue;
const text_1 = require("shared/parsing/text.js");
const CURRENCY_SYMBOLS = {
    "$": "USD",
    USD: "USD"
};
function parseCurrency(text) {
    for (const [token, currency] of Object.entries(CURRENCY_SYMBOLS)) {
        if (text.toUpperCase().includes(token.toUpperCase()))
            return currency;
    }
    return null;
}
function parseMoneyAmount(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    const match = text.match(/(?:US\$|USD|\$)\s*(\d[\d,]*(?:\.\d{1,2})?)/i) ??
        text.match(/\b(\d[\d,]*\.\d{2})\b/);
    if (!match?.[1])
        return null;
    const amount = Number(match[1].replace(/,/g, ""));
    return Number.isFinite(amount) ? amount : null;
}
function parseMoneyValue(value) {
    const rawText = (0, text_1.normalizeWhitespace)(value);
    const amount = parseMoneyAmount(rawText);
    const currency = parseCurrency(rawText) ?? (amount === null ? null : "USD");
    if (amount === null || currency === null)
        return null;
    return { amount, currency, rawText };
}
/** Build price from visually split Amazon nodes: symbol, whole and fraction. */
function parseMoneyParts(symbol, whole, fraction) {
    const normalizedWhole = (0, text_1.normalizeWhitespace)(whole).replace(/[^\d,]/g, "");
    const normalizedFraction = (0, text_1.normalizeWhitespace)(fraction).replace(/\D/g, "").slice(0, 2);
    if (!normalizedWhole)
        return null;
    const rawText = `${(0, text_1.normalizeWhitespace)(symbol) || "$"}${normalizedWhole}${normalizedFraction ? `.${normalizedFraction}` : ""}`;
    return parseMoneyValue(rawText);
}
/** Examples: "$0.16 / 1 ounce", "($0.22 / count)". */
function parseUnitPriceValue(value) {
    const rawText = (0, text_1.normalizeWhitespace)(value);
    if (!rawText)
        return null;
    const money = parseMoneyValue(rawText);
    if (!money)
        return null;
    const unitMatch = rawText.match(/\/\s*(?:(\d+(?:\.\d+)?)\s*)?([a-z][a-z\s.]*?)(?:\)|$)/i);
    const basisQuantity = unitMatch?.[1] ? Number(unitMatch[1]) : null;
    const unitLabel = unitMatch?.[2]
        ? (0, text_1.normalizeWhitespace)(unitMatch[2]).replace(/\.$/, "").toLowerCase()
        : null;
    const normalizedBasis = basisQuantity !== null && Number.isFinite(basisQuantity) ? basisQuantity : null;
    const amountText = `$${money.amount.toFixed(2)}`;
    const unitText = unitLabel
        ? `${normalizedBasis !== null && normalizedBasis !== 1 ? `${normalizedBasis} ` : ""}${unitLabel}`
        : "unit";
    return {
        ...money,
        rawText: `(${amountText}/${unitText})`,
        unitLabel,
        basisQuantity: normalizedBasis
    };
}
