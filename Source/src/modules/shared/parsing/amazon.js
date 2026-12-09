"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_ASIN_PATTERN = exports.AMAZON_US_ORIGIN = void 0;
exports.normalizeAmazonAsin = normalizeAmazonAsin;
exports.extractAmazonAsinFromUrl = extractAmazonAsinFromUrl;
exports.buildAmazonCanonicalUrl = buildAmazonCanonicalUrl;
exports.canonicalizeAmazonProductUrl = canonicalizeAmazonProductUrl;
exports.normalizeAmazonImageUrl = normalizeAmazonImageUrl;
const text_1 = require("shared/parsing/text.js");
exports.AMAZON_US_ORIGIN = "https://www.amazon.com";
exports.AMAZON_ASIN_PATTERN = /^[A-Z0-9]{10}$/;
const URL_ASIN_PATTERNS = [
    /\/dp\/([A-Z0-9]{10})(?:[/?]|$)/i,
    /\/gp\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,
    /\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,
    /[?&](?:asin|ASIN)=([A-Z0-9]{10})(?:&|$)/
];
function normalizeAmazonAsin(value) {
    const normalized = (0, text_1.normalizeWhitespace)(value).toUpperCase();
    return exports.AMAZON_ASIN_PATTERN.test(normalized) ? normalized : null;
}
function extractAmazonAsinFromUrl(value) {
    const url = (0, text_1.normalizeWhitespace)(value);
    if (!url)
        return null;
    for (const pattern of URL_ASIN_PATTERNS) {
        const match = url.match(pattern);
        const asin = normalizeAmazonAsin(match?.[1]);
        if (asin)
            return asin;
    }
    // Sponsored Amazon links often wrap the real /dp/ URL in a query parameter.
    try {
        const parsed = new URL(url, exports.AMAZON_US_ORIGIN);
        for (const key of ["url", "redirectUrl", "u"]) {
            const wrapped = parsed.searchParams.get(key);
            if (!wrapped)
                continue;
            let decoded = wrapped;
            for (let attempt = 0; attempt < 2; attempt += 1) {
                try {
                    decoded = decodeURIComponent(decoded);
                }
                catch {
                    break;
                }
            }
            for (const pattern of URL_ASIN_PATTERNS) {
                const match = decoded.match(pattern);
                const asin = normalizeAmazonAsin(match?.[1]);
                if (asin)
                    return asin;
            }
        }
    }
    catch {
        // Invalid URL falls through to null.
    }
    return null;
}
function buildAmazonCanonicalUrl(asin) {
    return `${exports.AMAZON_US_ORIGIN}/dp/${asin}`;
}
function canonicalizeAmazonProductUrl(url, fallbackAsin) {
    const asin = extractAmazonAsinFromUrl(url) ?? normalizeAmazonAsin(fallbackAsin);
    return asin ? buildAmazonCanonicalUrl(asin) : null;
}
/** Remove optional resizing suffixes while preserving the direct media URL. */
function normalizeAmazonImageUrl(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    let parsed;
    try {
        parsed = new URL(text, exports.AMAZON_US_ORIGIN);
    }
    catch {
        return null;
    }
    if (!/^https?:$/.test(parsed.protocol))
        return null;
    if (!/(?:^|\.)media-amazon\.com$/i.test(parsed.hostname))
        return parsed.toString();
    parsed.search = "";
    parsed.hash = "";
    parsed.pathname = parsed.pathname.replace(/\._[A-Z0-9_,]+_\.(?=[a-z]+$)/i, ".");
    return parsed.toString();
}
