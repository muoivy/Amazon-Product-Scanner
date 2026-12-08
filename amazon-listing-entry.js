"use strict";
(() => {
const __modules = {
"shared/parsing/text.js": function(require, module, exports) {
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
},
"shared/parsing/amazon.js": function(require, module, exports) {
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
},
"shared/parsing/badges.js": function(require, module, exports) {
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
},
"shared/parsing/numbers.js": function(require, module, exports) {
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
},
"shared/parsing/bought.js": function(require, module, exports) {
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
},
"shared/parsing/money.js": function(require, module, exports) {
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
},
"shared/parsing/rating.js": function(require, module, exports) {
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
},
"shared/parsing/search-url.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAmazonBestSellersRootUrl = isAmazonBestSellersRootUrl;
exports.parseAmazonBestSellersPath = parseAmazonBestSellersPath;
exports.detectAmazonSourcePageType = detectAmazonSourcePageType;
exports.parseAmazonSearchKeyword = parseAmazonSearchKeyword;
exports.parseAmazonPageNumber = parseAmazonPageNumber;
exports.parseAmazonSortDescriptor = parseAmazonSortDescriptor;
exports.sortCodeToLabel = sortCodeToLabel;
exports.describeAmazonListingUrl = describeAmazonListingUrl;
exports.buildAmazonSearchPageUrl = buildAmazonSearchPageUrl;
exports.buildAmazonBestSellersPageUrl = buildAmazonBestSellersPageUrl;
exports.buildAmazonListingPageUrl = buildAmazonListingPageUrl;
const amazon_1 = require("shared/parsing/amazon.js");
const numbers_1 = require("shared/parsing/numbers.js");
const text_1 = require("shared/parsing/text.js");
function parsedAmazonUrl(value) {
    try {
        const url = new URL((0, text_1.normalizeWhitespace)(value), amazon_1.AMAZON_US_ORIGIN);
        if (url.hostname.toLowerCase() !== "www.amazon.com")
            return null;
        return url;
    }
    catch {
        return null;
    }
}
function isAmazonBestSellersRootUrl(value) {
    const url = parsedAmazonUrl(value);
    return Boolean(url && /^\/gp\/bestsellers\/?$/i.test(url.pathname));
}
function parseAmazonBestSellersPath(value) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return null;
    const parts = url.pathname.split("/").filter(Boolean);
    const zgbsIndex = parts.findIndex((part) => part.toLowerCase() === "zgbs");
    if (zgbsIndex < 0 || !parts[zgbsIndex + 1])
        return null;
    const departmentSlug = decodeURIComponent(parts[zgbsIndex + 1]).trim().toLowerCase();
    if (!departmentSlug)
        return null;
    const nodeCandidate = parts[zgbsIndex + 2] ?? "";
    return {
        departmentSlug,
        categoryNodeId: /^\d+$/.test(nodeCandidate) ? nodeCandidate : null,
    };
}
function detectAmazonSourcePageType(value) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return "unsupported";
    if (/^\/s\/?$/i.test(url.pathname))
        return "search";
    const bestSellers = parseAmazonBestSellersPath(url.toString());
    if (bestSellers) {
        return bestSellers.categoryNodeId ? "best-sellers-category" : "best-sellers-department";
    }
    return "unsupported";
}
function parseAmazonSearchKeyword(value) {
    const url = parsedAmazonUrl(value);
    return url ? (0, text_1.normalizeWhitespace)(url.searchParams.get("k")) : "";
}
function parseAmazonPageNumber(value) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return 1;
    const sourceType = detectAmazonSourcePageType(url.toString());
    const raw = sourceType === "best-sellers-department" || sourceType === "best-sellers-category"
        ? url.searchParams.get("pg") ?? "1"
        : url.searchParams.get("page") ?? "1";
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? (0, numbers_1.clampInteger)(parsed, 1, 400) : 1;
}
function parseAmazonSortDescriptor(value) {
    const sourceType = detectAmazonSourcePageType(value);
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        return { code: "best-sellers-rank", label: "Best Sellers" };
    }
    const url = parsedAmazonUrl(value);
    const code = url ? (0, text_1.normalizeWhitespace)(url.searchParams.get("s")) : "";
    return { code, label: sortCodeToLabel(code) };
}
function sortCodeToLabel(code) {
    const labels = {
        "": "Featured",
        "price-asc-rank": "Price: Low to High",
        "price-desc-rank": "Price: High to Low",
        "review-rank": "Avg. Customer Review",
        "date-desc-rank": "Newest Arrivals",
        "exact-aware-popularity-rank": "Best Sellers",
        "best-sellers-rank": "Best Sellers",
    };
    return labels[code] ?? code;
}
function describeAmazonListingUrl(value) {
    const sourcePageType = detectAmazonSourcePageType(value);
    const bestSellers = parseAmazonBestSellersPath(value);
    return {
        sourcePageType,
        departmentSlug: bestSellers?.departmentSlug ?? "",
        categoryNodeId: bestSellers?.categoryNodeId ?? null,
        keyword: parseAmazonSearchKeyword(value),
        sort: parseAmazonSortDescriptor(value),
        pageNumber: parseAmazonPageNumber(value),
    };
}
function buildAmazonSearchPageUrl(value, pageNumber) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return null;
    url.searchParams.set("page", String((0, numbers_1.clampInteger)(pageNumber, 1, 400)));
    url.hash = "";
    return url.toString();
}
function buildAmazonBestSellersPageUrl(value, pageNumber) {
    const url = parsedAmazonUrl(value);
    if (!url || !parseAmazonBestSellersPath(url.toString()))
        return null;
    const page = (0, numbers_1.clampInteger)(pageNumber, 1, 400);
    url.searchParams.delete("page");
    if (page === 1)
        url.searchParams.delete("pg");
    else
        url.searchParams.set("pg", String(page));
    url.hash = "";
    return url.toString();
}
function buildAmazonListingPageUrl(value, pageNumber) {
    const sourceType = detectAmazonSourcePageType(value);
    if (sourceType === "search")
        return buildAmazonSearchPageUrl(value, pageNumber);
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        return buildAmazonBestSellersPageUrl(value, pageNumber);
    }
    return null;
}
},
"shared/parsing/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/parsing/amazon.js"), exports);
__exportStar(require("shared/parsing/badges.js"), exports);
__exportStar(require("shared/parsing/bought.js"), exports);
__exportStar(require("shared/parsing/money.js"), exports);
__exportStar(require("shared/parsing/numbers.js"), exports);
__exportStar(require("shared/parsing/rating.js"), exports);
__exportStar(require("shared/parsing/search-url.js"), exports);
__exportStar(require("shared/parsing/text.js"), exports);
},
"shared/utils/date.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nowIso = nowIso;
exports.isIsoDateTime = isIsoDateTime;
function nowIso() {
    return new Date().toISOString();
}
function isIsoDateTime(value) {
    return value.length >= 20 && Number.isFinite(Date.parse(value));
}
},
"shared/utils/id.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createId = createId;
function createId(prefix) {
    const suffix = globalThis.crypto?.randomUUID?.() ??
        `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    return `${prefix}_${suffix}`;
}
},
"shared/utils/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/utils/date.js"), exports);
__exportStar(require("shared/utils/id.js"), exports);
},
"marketplaces/amazon/search/dom.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.queryFirst = queryFirst;
exports.queryAll = queryAll;
exports.firstText = firstText;
exports.textFromElement = textFromElement;
exports.absoluteUrl = absoluteUrl;
exports.getAttribute = getAttribute;
exports.closestAnchor = closestAnchor;
const parsing_1 = require("shared/parsing/index.js");
function queryFirst(root, selectors) {
    for (const selector of selectors) {
        try {
            const element = root.querySelector(selector);
            if (element)
                return element;
        }
        catch {
            // A single experimental selector must never stop the parser.
        }
    }
    return null;
}
function queryAll(root, selectors) {
    const seen = new Set();
    const elements = [];
    for (const selector of selectors) {
        try {
            for (const element of root.querySelectorAll(selector)) {
                if (!seen.has(element)) {
                    seen.add(element);
                    elements.push(element);
                }
            }
        }
        catch {
            // Ignore invalid/unsupported selector and continue with fallbacks.
        }
    }
    return elements;
}
function firstText(root, selectors) {
    for (const selector of selectors) {
        try {
            const elements = root.querySelectorAll(selector);
            for (const element of elements) {
                const text = (0, parsing_1.normalizeWhitespace)(element.textContent);
                if (text)
                    return text;
            }
        }
        catch {
            // Ignore selector and continue.
        }
    }
    return "";
}
function textFromElement(element) {
    return (0, parsing_1.normalizeWhitespace)(element?.textContent);
}
function absoluteUrl(value, baseUrl) {
    const text = (0, parsing_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    try {
        const url = new URL(text, baseUrl);
        if (!/^https?:$/.test(url.protocol))
            return null;
        return url.toString();
    }
    catch {
        return null;
    }
}
function getAttribute(element, name) {
    return (0, parsing_1.normalizeWhitespace)(element?.getAttribute(name));
}
function closestAnchor(element) {
    if (!element)
        return null;
    if (element instanceof HTMLAnchorElement)
        return element;
    return element.closest("a[href]");
}
},
"marketplaces/amazon/best-sellers/selectors.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_BEST_SELLERS_SELECTORS = exports.AMAZON_BEST_SELLERS_SELECTOR_VERSION = void 0;
exports.AMAZON_BEST_SELLERS_SELECTOR_VERSION = "amazon-us-best-sellers-v4";
/**
 * Selector groups intentionally combine stable semantic hooks with known
 * Amazon Best Sellers fallbacks. Hash-like class names are fallbacks only.
 */
exports.AMAZON_BEST_SELLERS_SELECTORS = {
    rankingRoot: [
        "#zg-ordered-list",
        "#zg-center-div",
        '[data-card-metrics-id*="p13n-zg-list-grid" i]',
        "main",
    ],
    card: [
        '[id="gridItemRoot"]',
        ".zg-grid-general-faceout",
        ".zg-item-immersion",
        ".p13n-sc-uncoverable-faceout",
    ],
    rank: [
        ".zg-bdg-text",
        '[class*="zg-bdg-text"]',
    ],
    productLink: [
        'a.a-link-normal[href*="/dp/"]',
        'a[href*="/gp/product/"]',
        'a[href*="/dp/"]',
    ],
    title: [
        '[class*="p13n-sc-css-line-clamp"]',
        ".p13n-sc-truncate-desktop-type2",
        ".p13n-sc-truncated",
        '[data-rows] > span',
        "a.a-link-normal > span",
    ],
    image: [
        "img.a-dynamic-image",
        "img.p13n-sc-dynamic-image",
        'img[src*="media-amazon.com"]',
        "img",
    ],
    price: [
        '[class*="p13n-sc-price"]',
        ".p13n-sc-price",
        ".a-price:not(.a-text-price) .a-offscreen",
        ".a-color-price",
    ],
    listPrice: [
        ".a-text-price .a-offscreen",
        ".a-price.a-text-price",
    ],
    rating: [
        "i.a-icon-star-small span.a-icon-alt",
        "i.a-icon-star span.a-icon-alt",
        '[aria-label*="out of 5 stars" i]',
        'span.a-icon-alt',
    ],
    reviewCount: [
        'a[href*="/product-reviews/"]',
        'a[href*="#customerReviews"]',
        'a[href*="customerReviews"]',
        'a.a-size-small.a-link-normal',
        '.a-size-small',
    ],
    bought: [
        '[data-cy="social-proofing-faceout-title"]',
        '[data-csa-c-content-id*="social-proofing" i]',
        '[data-component-type*="social-proofing" i]',
        ".a-size-base.a-color-secondary",
    ],
    heading: [
        "#zg_banner_text",
        "h1",
        "h2",
    ],
    selectedCategory: [
        "#zg_browseRoot .zg_selected",
        ".zg-browse-group .zg_selected",
        '[aria-current="page"]',
        '[class*="zg-selected"]',
    ],
    nextPage: [
        ".a-pagination .a-last:not(.a-disabled) a",
        "li.a-last:not(.a-disabled) a",
        'a[aria-label="Next page" i]',
        'a[aria-label="Go to next page" i]',
    ],
    previousPage: [
        ".a-pagination .a-first:not(.a-disabled) a",
        "li.a-first:not(.a-disabled) a",
        'a[aria-label="Previous page" i]',
    ],
    paginationItems: [
        ".a-pagination li",
        ".a-pagination a",
    ],
    location: ["#glow-ingress-line2", "#glow-ingress-block"],
};
},
"marketplaces/amazon/best-sellers/rank-policy.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE = void 0;
exports.expectedBestSellersRankRange = expectedBestSellersRankRange;
exports.parseBestSellersRank = parseBestSellersRank;
exports.summarizeBestSellersRanks = summarizeBestSellersRanks;
const parsing_1 = require("shared/parsing/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE = 50;
function expectedBestSellersRankRange(pageNumber) {
    const safePage = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
    return {
        start: (safePage - 1) * exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE + 1,
        end: safePage * exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE,
    };
}
function parseBestSellersRank(element) {
    for (const rankElement of (0, dom_1.queryAll)(element, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rank)) {
        const rankText = (0, parsing_1.normalizeWhitespace)(rankElement.getAttribute("aria-label")
            || rankElement.getAttribute("title")
            || rankElement.textContent);
        const match = rankText.match(/#?\s*(\d{1,3})\b/);
        if (!match)
            continue;
        const rank = Number(match[1]);
        if (Number.isInteger(rank) && rank >= 1 && rank <= 1_000)
            return rank;
    }
    return null;
}
function summarizeBestSellersRanks(cards, pageNumber) {
    const range = expectedBestSellersRankRange(pageNumber);
    const rankSet = new Set();
    for (const card of cards) {
        const rank = parseBestSellersRank(card);
        if (rank !== null && rank >= range.start && rank <= range.end)
            rankSet.add(rank);
    }
    const loadedRanks = [...rankSet].sort((left, right) => left - right);
    const missingRanks = [];
    for (let rank = range.start; rank <= range.end; rank += 1) {
        if (!rankSet.has(rank))
            missingRanks.push(rank);
    }
    return {
        range,
        loadedRanks,
        missingRanks,
        loadedCount: loadedRanks.length,
        maxRank: loadedRanks.at(-1) ?? null,
        complete: missingRanks.length === 0,
    };
}
},
"marketplaces/amazon/best-sellers/product-card-collector.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectAmazonBestSellersProductCards = collectAmazonBestSellersProductCards;
exports.getAmazonBestSellersRankingRoot = getAmazonBestSellersRankingRoot;
const parsing_1 = require("shared/parsing/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
const rank_policy_1 = require("marketplaces/amazon/best-sellers/rank-policy.js");
function asinsIn(element) {
    const result = new Set();
    const own = (0, parsing_1.normalizeAmazonAsin)(element.getAttribute("data-asin"));
    if (own)
        result.add(own);
    for (const link of element.querySelectorAll('a[href*="/dp/"], a[href*="/gp/product/"]')) {
        const asin = (0, parsing_1.extractAmazonAsinFromUrl)(link.getAttribute("href"));
        if (asin)
            result.add(asin);
    }
    return result;
}
function rankIn(element) {
    for (const rankElement of (0, dom_1.queryAll)(element, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rank)) {
        const rankText = (0, parsing_1.normalizeWhitespace)(rankElement.getAttribute("aria-label")
            || rankElement.getAttribute("title")
            || rankElement.textContent);
        const match = rankText.match(/#?\s*(\d{1,3})\b/);
        if (!match)
            continue;
        const rank = Number(match[1]);
        if (Number.isInteger(rank) && rank >= 1 && rank <= 1000)
            return rank;
    }
    return null;
}
function identityOf(element) {
    const asins = asinsIn(element);
    if (asins.size !== 1)
        return null;
    const rank = rankIn(element);
    if (rank === null)
        return null;
    return { asin: [...asins][0], rank };
}
function isProductCard(element) {
    if (!identityOf(element))
        return false;
    if (!(0, dom_1.queryFirst)(element, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.productLink))
        return false;
    if (!(0, dom_1.queryFirst)(element, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.image))
        return false;
    return true;
}
/**
 * Amazon's current Best Sellers markup nests several card-like wrappers for the
 * same product (for example `#gridItemRoot` around a faceout). Prefer exactly
 * one canonical wrapper instead of treating every nested wrapper as a product.
 */
function candidatePriority(element) {
    let priority = 0;
    if (element.matches('[id="gridItemRoot"]'))
        priority += 1_000;
    if (element.matches(".zg-item-immersion"))
        priority += 800;
    if (element.matches(".p13n-sc-uncoverable-faceout"))
        priority += 600;
    if (element.matches(".zg-grid-general-faceout"))
        priority += 400;
    if (element.hasAttribute("data-asin"))
        priority += 100;
    // Prefer the outer canonical wrapper when two candidates have the same hook.
    priority += Math.min(50, element.querySelectorAll("*").length / 10);
    return priority;
}
function nearestCanonicalCard(rankElement, root) {
    const preferred = rankElement.closest('[id="gridItemRoot"]')
        || rankElement.closest(".zg-item-immersion")
        || rankElement.closest(".p13n-sc-uncoverable-faceout")
        || rankElement.closest(".zg-grid-general-faceout");
    if (preferred && root.contains(preferred) && isProductCard(preferred))
        return preferred;
    const candidates = [];
    let current = rankElement;
    for (let depth = 0; current && depth < 12; depth += 1, current = current.parentElement) {
        if (current === root.parentElement || current.tagName === "BODY")
            break;
        if (isProductCard(current))
            candidates.push(current);
        if (current === root)
            break;
    }
    return candidates.sort((left, right) => candidatePriority(right) - candidatePriority(left))[0] ?? null;
}
function compareDomOrder(left, right) {
    if (left === right)
        return 0;
    const relation = left.compareDocumentPosition(right);
    if (relation & 4)
        return -1;
    if (relation & 2)
        return 1;
    return 0;
}
function rankingRoot(document) {
    const roots = (0, dom_1.queryAll)(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rankingRoot);
    return roots.find((candidate) => candidate.querySelector(selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rank.join(",")))
        ?? document.querySelector("main")
        ?? document.body
        ?? document.documentElement;
}
function expectedRankRange(pageNumber) {
    if (!pageNumber || !Number.isInteger(pageNumber) || pageNumber < 1)
        return null;
    const range = (0, rank_policy_1.expectedBestSellersRankRange)(pageNumber);
    return { min: range.start, max: range.end };
}
function addCandidate(candidates, element, domOrder, range) {
    const identity = identityOf(element);
    if (!identity)
        return;
    if (range && (identity.rank < range.min || identity.rank > range.max))
        return;
    if (!isProductCard(element))
        return;
    // Rank + ASIN is the stable identity of one card on a Best Sellers page.
    const key = `${identity.rank}:${identity.asin}`;
    const next = {
        element,
        asin: identity.asin,
        rank: identity.rank,
        priority: candidatePriority(element),
        domOrder,
    };
    const current = candidates.get(key);
    if (!current || next.priority > current.priority)
        candidates.set(key, next);
}
/**
 * Collect only unique ranked cards from the main Best Sellers grid.
 *
 * The result is deduplicated by `rank + ASIN`, capped to the 50-rank range of
 * the requested page, and therefore excludes nested duplicate wrappers left in
 * the DOM by Amazon's client rendering.
 */
function collectAmazonBestSellersProductCards(document, pageNumber) {
    const root = rankingRoot(document);
    const range = expectedRankRange(pageNumber);
    const candidates = new Map();
    let domOrder = 0;
    for (const rankElement of (0, dom_1.queryAll)(root, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rank)) {
        const card = nearestCanonicalCard(rankElement, root);
        if (card)
            addCandidate(candidates, card, domOrder++, range);
    }
    // Fallback for layouts where the rank is rendered inside a known card but
    // its ancestry does not match a preferred wrapper.
    for (const candidate of (0, dom_1.queryAll)(root, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.card)) {
        addCandidate(candidates, candidate, domOrder++, range);
    }
    return [...candidates.values()]
        .sort((left, right) => left.rank - right.rank || left.domOrder - right.domOrder || compareDomOrder(left.element, right.element))
        .slice(0, rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE)
        .map((candidate) => candidate.element);
}
function getAmazonBestSellersRankingRoot(document) {
    return rankingRoot(document);
}
},
"domain/contracts/common.js": function(require, module, exports) {
"use strict";
/**
 * Các kiểu dữ liệu nền tảng dùng chung giữa Side Panel, service worker,
 * content script, storage và export Excel.
 *
 * Quy tắc: chỉ dùng dữ liệu Structured Clone / JSON-safe tại các boundary.
 * Không truyền Date, Error, Map, Set hoặc DOM Node qua runtime messaging.
 */
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/errors.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/export.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/config/default-exclusions.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS = exports.SYSTEM_TITLE_EXCLUSION_KEYWORDS = void 0;
exports.mergeExclusionKeywords = mergeExclusionKeywords;
/**
 * Quy tắc loại bỏ cấp hệ thống. Thêm keyword tại đây khi một nhóm sản phẩm
 * phải luôn bị loại khỏi mọi scan job, bất kể cấu hình người dùng.
 */
exports.SYSTEM_TITLE_EXCLUSION_KEYWORDS = [
    "Amazon Grocery",
];
/**
 * Category được lấy best-effort từ search department hiện tại của Amazon.
 * Danh sách để trống mặc định; có thể thêm keyword mà không sửa filter engine.
 */
exports.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS = [];
function mergeExclusionKeywords(systemKeywords, customKeywords) {
    const normalized = new Map();
    for (const keyword of [...systemKeywords, ...customKeywords]) {
        const clean = keyword.trim();
        if (!clean)
            continue;
        normalized.set(clean.toLocaleLowerCase("en-US"), clean);
    }
    return [...normalized.values()];
}
},
"domain/config/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("domain/config/default-exclusions.js"), exports);
},
"domain/contracts/filters.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LOW_PRICE_HIGH_RATING_FILTER = exports.DEFAULT_MAX_CURRENT_PRICE_USD = void 0;
const config_1 = require("domain/config/index.js");
/**
 * Default value shown when a new scan job is created. This is intentionally
 * not a hard cap: users may enter any non-negative finite maximum price.
 */
exports.DEFAULT_MAX_CURRENT_PRICE_USD = 15;
exports.LOW_PRICE_HIGH_RATING_FILTER = {
    version: 1,
    text: {
        contains: [],
        excludes: [...config_1.SYSTEM_TITLE_EXCLUSION_KEYWORDS],
        categoryExcludes: [...config_1.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS],
        asinQuery: "",
    },
    currentPrice: { min: 1, max: exports.DEFAULT_MAX_CURRENT_PRICE_USD },
    rating: { min: 4.3, max: null },
    reviewCount: { min: 100, max: null },
    boughtMinimum: { min: null, max: null },
    pageNumber: { min: null, max: null },
    sponsored: "all",
    bestSeller: "all",
    amazonChoice: "all",
    missing: {
        currentPrice: "exclude",
        rating: "exclude",
        reviewCount: "exclude",
        boughtMinimum: "include",
    },
};
},
"domain/contracts/job.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SCAN_DATA_POLICY_VERSION = exports.SCAN_JOB_SCHEMA_VERSION = void 0;
exports.SCAN_JOB_SCHEMA_VERSION = 7;
exports.SCAN_DATA_POLICY_VERSION = 4;
},
"domain/contracts/messages.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RUNTIME_PROTOCOL_VERSION = void 0;
exports.RUNTIME_PROTOCOL_VERSION = 1;
},
"domain/contracts/product.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildAmazonProductId = buildAmazonProductId;
function buildAmazonProductId(asin) {
    return `amazon-us:${asin.toUpperCase()}`;
}
},
"domain/contracts/search-page.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/storage.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INDEXED_DB_VERSION = exports.INDEXED_DB_NAME = void 0;
exports.INDEXED_DB_NAME = "amazon-spy-phase1";
exports.INDEXED_DB_VERSION = 3;
},
"domain/contracts/ui.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("domain/contracts/common.js"), exports);
__exportStar(require("domain/contracts/errors.js"), exports);
__exportStar(require("domain/contracts/export.js"), exports);
__exportStar(require("domain/contracts/filters.js"), exports);
__exportStar(require("domain/contracts/job.js"), exports);
__exportStar(require("domain/contracts/messages.js"), exports);
__exportStar(require("domain/contracts/product.js"), exports);
__exportStar(require("domain/contracts/search-page.js"), exports);
__exportStar(require("domain/contracts/storage.js"), exports);
__exportStar(require("domain/contracts/ui.js"), exports);
},
"marketplaces/amazon/best-sellers/card-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseBestSellerRank = parseBestSellerRank;
exports.parseAmazonBestSellersCard = parseAmazonBestSellersCard;
const contracts_1 = require("domain/contracts/index.js");
const parsing_1 = require("shared/parsing/index.js");
const utils_1 = require("shared/utils/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
function warning(code, message) {
    return { code, message };
}
function elementText(element) {
    if (!element)
        return "";
    return (0, parsing_1.normalizeWhitespace)(element.getAttribute("aria-label")
        || element.getAttribute("title")
        || element.textContent);
}
function parseBestSellerRank(card) {
    for (const element of (0, dom_1.queryAll)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rank)) {
        const match = elementText(element).match(/#?\s*(\d{1,3})\b/);
        if (!match)
            continue;
        const rank = Number(match[1]);
        if (Number.isInteger(rank) && rank >= 1 && rank <= 1000)
            return rank;
    }
    return null;
}
function parseAsin(card) {
    const own = (0, parsing_1.normalizeAmazonAsin)(card.getAttribute("data-asin"));
    if (own)
        return own;
    for (const link of (0, dom_1.queryAll)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.productLink)) {
        const asin = (0, parsing_1.extractAmazonAsinFromUrl)(link.getAttribute("href"));
        if (asin)
            return asin;
    }
    return null;
}
function parseTitle(card) {
    for (const element of (0, dom_1.queryAll)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.title)) {
        const text = elementText(element);
        if (text && !/^\$/.test(text) && !/out of 5 stars/i.test(text))
            return text;
    }
    for (const link of (0, dom_1.queryAll)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.productLink)) {
        const text = (0, parsing_1.normalizeWhitespace)(link.textContent);
        if (text)
            return text;
    }
    return (0, parsing_1.normalizeWhitespace)((0, dom_1.queryFirst)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.image)?.getAttribute("alt"));
}
function parseDynamicImage(value) {
    if (!value)
        return "";
    try {
        const entries = Object.entries(JSON.parse(value));
        const ranked = entries
            .map(([url, dimensions]) => {
            const size = Array.isArray(dimensions) && dimensions.length >= 2
                ? Number(dimensions[0]) * Number(dimensions[1])
                : 0;
            return { url: (0, parsing_1.normalizeAmazonImageUrl)(url) ?? "", size: Number.isFinite(size) ? size : 0 };
        })
            .filter((item) => item.url)
            .sort((left, right) => right.size - left.size);
        return ranked[0]?.url ?? "";
    }
    catch {
        return "";
    }
}
function parseImage(card) {
    const image = (0, dom_1.queryFirst)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.image);
    return parseDynamicImage(image?.getAttribute("data-a-dynamic-image") ?? null)
        || (0, parsing_1.normalizeAmazonImageUrl)(image?.getAttribute("data-old-hires")
            || image?.getAttribute("data-src")
            || image?.getAttribute("src"))
        || "";
}
function parsePriceFromSelectors(card, selectors) {
    for (const element of (0, dom_1.queryAll)(card, selectors)) {
        const text = elementText(element);
        if (!text || /\/(?:count|ounce|oz|fl\s*oz|lb|pound|each)\b/i.test(text))
            continue;
        const value = (0, parsing_1.parseMoneyValue)(text);
        if (value)
            return value;
    }
    return null;
}
function parseUnitPrice(card) {
    const candidates = [...card.querySelectorAll("span, div")]
        .map((element) => elementText(element))
        .filter((text) => /\$\s*\d/.test(text) && /\/(?:count|ounce|oz|fl\s*oz|lb|pound|each)\b/i.test(text))
        .sort((left, right) => left.length - right.length);
    for (const candidate of candidates) {
        const parsed = (0, parsing_1.parseUnitPriceValue)(candidate);
        if (parsed)
            return parsed;
    }
    return null;
}
function parseRating(card) {
    for (const element of (0, dom_1.queryAll)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rating)) {
        const parsed = (0, parsing_1.parseAmazonRating)(elementText(element));
        if (parsed !== null)
            return parsed;
    }
    return null;
}
function parseReviewCount(card) {
    for (const element of (0, dom_1.queryAll)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.reviewCount)) {
        const text = elementText(element);
        if (!text || /out of 5 stars/i.test(text) || /^\$/.test(text))
            continue;
        const parsed = (0, parsing_1.parseCompactNumber)(text);
        if (parsed !== null)
            return parsed;
    }
    return null;
}
function parseBought(card) {
    const texts = (0, dom_1.queryAll)(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.bought)
        .map(elementText)
        .filter(parsing_1.isBoughtSignalText)
        .sort((left, right) => left.length - right.length);
    return (0, parsing_1.parseBoughtSignal)(texts[0] ?? "");
}
function parseAmazonBestSellersCard(card, options) {
    const asin = parseAsin(card);
    const rank = parseBestSellerRank(card);
    if (!asin || rank === null)
        return null;
    const warnings = [];
    const title = parseTitle(card);
    const imageUrl = parseImage(card);
    const current = parsePriceFromSelectors(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.price);
    const list = parsePriceFromSelectors(card, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.listPrice);
    const rating = parseRating(card);
    const reviewCount = parseReviewCount(card);
    if (!title)
        warnings.push(warning("MISSING_TITLE", "Product title was not found."));
    if (!imageUrl)
        warnings.push(warning("MISSING_IMAGE", "Product image was not found."));
    if (!current)
        warnings.push(warning("MISSING_CURRENT_PRICE", "Current purchase price was not found."));
    if (rating === null)
        warnings.push(warning("MISSING_RATING", "Rating was not found."));
    if (reviewCount === null)
        warnings.push(warning("MISSING_REVIEW_COUNT", "Review count was not found."));
    const best = options.pageContext.bestSellers;
    const productId = (0, contracts_1.buildAmazonProductId)(asin);
    const badges = [{ code: "best-seller", label: `#${rank} Best Seller` }];
    return {
        snapshotId: (0, utils_1.createId)("snapshot"),
        jobId: options.jobId,
        marketplace: "amazon-us",
        source: "Amazon",
        productId,
        asin,
        sku: asin,
        title,
        category: best?.categoryName || options.pageContext.category,
        canonicalUrl: (0, parsing_1.buildAmazonCanonicalUrl)(asin),
        imageUrl,
        pricing: { current, list, unit: parseUnitPrice(card) },
        rating,
        reviewCount,
        bought: parseBought(card),
        badges,
        occurrence: {
            occurrenceId: (0, utils_1.createId)("occ"),
            jobId: options.jobId,
            productId,
            sourceUrl: options.pageContext.url,
            sourcePageType: options.pageContext.sourcePageType,
            keyword: options.pageContext.keyword,
            sortCode: options.pageContext.sort.code,
            sortLabel: options.pageContext.sort.label,
            pageNumber: options.pageContext.pagination.currentPage,
            visualPosition: options.visualPosition,
            organicPosition: null,
            isSponsored: false,
            sponsoredText: "",
            bestSellerRank: rank,
            bestSellerCategory: best?.categoryName || options.pageContext.category,
            categoryPath: best?.categoryPath ?? [],
            categoryNodeId: best?.categoryNodeId ?? null,
            departmentName: best?.departmentName ?? "",
            departmentSlug: best?.departmentSlug ?? "",
            scannedAt: options.scannedAt,
        },
        selectorVersion: selectors_1.AMAZON_BEST_SELLERS_SELECTOR_VERSION,
        warnings,
    };
}
},
"marketplaces/amazon/best-sellers/page-context-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonBestSellersPageContext = parseAmazonBestSellersPageContext;
const parsing_1 = require("shared/parsing/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
function titleCaseSlug(slug) {
    return slug
        .split(/[-_]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}
function stripHeadingPrefix(value) {
    return (0, parsing_1.normalizeWhitespace)(value)
        .replace(/^amazon\s+best\s+sellers\s*:?\s*/i, "")
        .replace(/^best\s+sellers\s+in\s+/i, "")
        .replace(/^best\s+sellers\s*:?\s*/i, "")
        .trim();
}
function cleanBrowseText(value) {
    return (0, parsing_1.normalizeWhitespace)(value)
        .replace(/^[‹<›>\-–—]+\s*/, "")
        .replace(/\s*[›>]+$/, "")
        .replace(/\s*\(\s*current\s*\)\s*$/i, "")
        .trim();
}
/**
 * Amazon renders sibling categories under the selected node. Only elements
 * marked as browse-up ancestors or the selected node belong to the active
 * category path; collecting every left-nav link would mix unrelated siblings.
 */
function directBrowseLabel(item) {
    const directAnchor = item.querySelector(":scope > .a-list-item > a, :scope > span.a-list-item > a, :scope > a");
    const directSelected = item.querySelector(":scope > .a-list-item > [aria-current='page'], :scope > span.a-list-item > [aria-current='page'], :scope > [aria-current='page'], :scope > .a-list-item > [class*='zg-selected'], :scope > span.a-list-item > [class*='zg-selected']");
    const directBrowseUp = item.querySelector(":scope > .a-list-item > .zg_browseUp, :scope > span.a-list-item > .zg_browseUp, :scope > .a-list-item > [class*='zg-browse-up'], :scope > span.a-list-item > [class*='zg-browse-up']");
    return cleanBrowseText(directAnchor?.textContent || directSelected?.textContent || directBrowseUp?.textContent || "");
}
function parseCategoryPath(document) {
    const root = document.querySelector("#zg_browseRoot, .zg-browse-group, [role='group'][aria-label='Navigation Tree'], [class*='zg-browse-root']");
    if (!root)
        return [];
    const selectedMarker = root.querySelector("[aria-current='page'], .zg_selected, [class*='zg-selected']");
    if (selectedMarker) {
        const reversed = [];
        const selectedItem = selectedMarker.closest("li");
        const selectedText = selectedItem ? directBrowseLabel(selectedItem) : cleanBrowseText(selectedMarker.textContent || "");
        if (selectedText && !/^any department$/i.test(selectedText))
            reversed.push(selectedText);
        let currentList = selectedItem?.parentElement ?? null;
        while (currentList && root.contains(currentList)) {
            const branchItem = currentList.parentElement?.closest("li") ?? null;
            if (!branchItem || !root.contains(branchItem))
                break;
            let parentItem = branchItem.previousElementSibling;
            while (parentItem && parentItem.tagName !== "LI")
                parentItem = parentItem.previousElementSibling;
            const parentText = parentItem ? directBrowseLabel(parentItem) : "";
            if (parentText && !/^any department$/i.test(parentText))
                reversed.push(parentText);
            currentList = branchItem.parentElement;
        }
        const path = [];
        for (const text of reversed.reverse()) {
            if (!path.some((existing) => existing.toLocaleLowerCase("en-US") === text.toLocaleLowerCase("en-US")))
                path.push(text);
        }
        if (path.length)
            return path;
    }
    // Legacy fallback for older Best Sellers navigation markup.
    const markerSelector = ".zg_browseUp, .zg_selected, [class*='zg-browse-up'], [class*='zg-selected'], [aria-current='page']";
    const path = [];
    for (const marker of root.querySelectorAll(markerSelector)) {
        const item = marker.closest("li");
        const text = item ? directBrowseLabel(item) : cleanBrowseText(marker.textContent || "");
        if (!text || /^any department$/i.test(text))
            continue;
        if (!path.some((existing) => existing.toLocaleLowerCase("en-US") === text.toLocaleLowerCase("en-US")))
            path.push(text);
    }
    return path;
}
function parseSelectedCategory(document) {
    for (const element of (0, dom_1.queryAll)(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.selectedCategory)) {
        const text = cleanBrowseText(element.textContent || "");
        if (text && !/^any department$/i.test(text))
            return text;
    }
    return "";
}
function parseHeading(document) {
    for (const selector of selectors_1.AMAZON_BEST_SELLERS_SELECTORS.heading) {
        for (const element of document.querySelectorAll(selector)) {
            const text = (0, parsing_1.normalizeWhitespace)(element.textContent);
            if (!/best sellers/i.test(text))
                continue;
            const stripped = stripHeadingPrefix(text);
            if (stripped)
                return stripped;
        }
    }
    const title = stripHeadingPrefix(document.title);
    return title && !/^amazon$/i.test(title) ? title : "";
}
function hrefFrom(document, selectors, baseUrl) {
    return (0, dom_1.absoluteUrl)((0, dom_1.queryFirst)(document, selectors)?.getAttribute("href"), baseUrl);
}
function parseTotalPages(document) {
    const values = (0, dom_1.queryAll)(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.paginationItems)
        .map((element) => (0, parsing_1.parseCompactNumber)((0, parsing_1.normalizeWhitespace)(element.textContent)))
        .filter((value) => value !== null && value >= 1 && value <= 400)
        .map(Math.trunc);
    return values.length ? Math.max(...values) : null;
}
function normalizePath(values, departmentName, categoryName) {
    const result = [];
    for (const value of [departmentName, ...values, categoryName]) {
        const text = (0, parsing_1.normalizeWhitespace)(value);
        if (!text)
            continue;
        if (!result.some((existing) => existing.toLocaleLowerCase("en-US") === text.toLocaleLowerCase("en-US"))) {
            result.push(text);
        }
    }
    return result;
}
function parseAmazonBestSellersPageContext(document, url, detectedAt) {
    const path = (0, parsing_1.parseAmazonBestSellersPath)(url);
    const departmentSlug = path?.departmentSlug ?? "";
    const heading = parseHeading(document);
    const selected = parseSelectedCategory(document);
    const parsedPath = parseCategoryPath(document);
    const fallbackDepartment = titleCaseSlug(departmentSlug);
    const departmentName = parsedPath[0]
        || (!path?.categoryNodeId ? selected || heading : "")
        || fallbackDepartment;
    const categoryName = selected || heading || parsedPath.at(-1) || departmentName;
    const categoryPath = normalizePath(parsedPath, departmentName, categoryName);
    const sourcePageType = path?.categoryNodeId ? "best-sellers-category" : "best-sellers-department";
    const currentPage = (0, parsing_1.parseAmazonPageNumber)(url);
    return {
        marketplace: "amazon-us",
        kind: "best-sellers-results",
        sourcePageType,
        url,
        keyword: categoryName || departmentName,
        category: categoryName || departmentName,
        sort: { code: "best-sellers-rank", label: "Best Sellers" },
        locationText: (0, parsing_1.normalizeWhitespace)((0, dom_1.queryFirst)(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.location)?.textContent),
        resultSummaryText: categoryName ? `Amazon Best Sellers in ${categoryName}` : "Amazon Best Sellers",
        estimatedTotalResults: 100,
        pagination: {
            currentPage,
            totalPages: parseTotalPages(document),
            nextPageUrl: hrefFrom(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.nextPage, url),
            previousPageUrl: hrefFrom(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.previousPage, url),
        },
        bestSellers: {
            departmentSlug,
            departmentName,
            categoryName,
            categoryPath,
            categoryNodeId: path?.categoryNodeId ?? null,
        },
        detectedAt,
    };
}
},
"marketplaces/amazon/best-sellers/page-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonBestSellersPage = parseAmazonBestSellersPage;
const utils_1 = require("shared/utils/index.js");
const product_card_collector_1 = require("marketplaces/amazon/best-sellers/product-card-collector.js");
const card_parser_1 = require("marketplaces/amazon/best-sellers/card-parser.js");
const page_context_parser_1 = require("marketplaces/amazon/best-sellers/page-context-parser.js");
function elapsedMs(start) {
    const end = globalThis.performance?.now?.() ?? Date.now();
    return Math.max(0, Math.round((end - start) * 100) / 100);
}
function warning(request, code, userMessage) {
    return {
        code,
        message: userMessage,
        userMessage,
        severity: "warning",
        retryable: true,
        occurredAt: (0, utils_1.nowIso)(),
        jobId: request.jobId,
        pageNumber: request.expectedPageNumber,
        url: request.sourceUrl,
    };
}
function parseAmazonBestSellersPage(document, request) {
    const started = globalThis.performance?.now?.() ?? Date.now();
    const parsedAt = (0, utils_1.nowIso)();
    const pageContext = (0, page_context_parser_1.parseAmazonBestSellersPageContext)(document, request.sourceUrl, parsedAt);
    const cards = (0, product_card_collector_1.collectAmazonBestSellersProductCards)(document, pageContext.pagination.currentPage);
    const products = cards
        .map((card, index) => (0, card_parser_1.parseAmazonBestSellersCard)(card, {
        jobId: request.jobId,
        pageContext,
        visualPosition: index + 1,
        scannedAt: parsedAt,
    }))
        .filter((product) => Boolean(product));
    const warnings = [];
    if (!cards.length)
        warnings.push(warning(request, "SEARCH_CONTAINER_NOT_FOUND", "Không tìm thấy ranking product card trên trang Amazon Best Sellers."));
    return {
        requestId: request.requestId,
        jobId: request.jobId,
        pageContext,
        products,
        stats: {
            cardNodesFound: cards.length,
            cardsParsed: products.length,
            cardsSkipped: cards.length - products.length,
            uniqueAsinsInPage: new Set(products.map((product) => product.asin)).size,
            sponsoredCards: 0,
            organicCards: products.length,
            parseDurationMs: elapsedMs(started),
            hydration: {
                status: "complete",
                reason: "no-more-results",
                loadedCards: cards.length,
                targetCards: cards.length,
                maxRank: products.map((product) => product.occurrence.bestSellerRank).filter((rank) => rank !== null).at(-1) ?? null,
                loadedRanks: products.map((product) => product.occurrence.bestSellerRank).filter((rank) => rank !== null),
                missingRanks: [],
                expectedRankStart: null,
                expectedRankEnd: null,
                durationMs: 0,
            },
        },
        warnings,
        parsedAt,
    };
}
},
"marketplaces/amazon/search/selectors.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_SEARCH_SELECTORS = exports.AMAZON_SEARCH_SELECTOR_VERSION = void 0;
/**
 * Central selector registry for Amazon US search result pages.
 * Keep selectors ordered from most specific/current to broad fallback.
 * Every DOM change should first be represented by an HTML fixture and test.
 */
exports.AMAZON_SEARCH_SELECTOR_VERSION = "amazon-us-search-v7";
exports.AMAZON_SEARCH_SELECTORS = {
    resultContainer: [
        "div.s-main-slot",
        "[data-component-type='s-search-results']",
        "main"
    ],
    productCard: [
        '[data-component-type="s-search-result"][data-asin]',
        'div.s-result-item[data-asin]'
    ],
    title: [
        // Current Amazon desktop layout places a brand heading before the real
        // product title. Only accept H2 text that is inside the product link.
        '[data-cy="title-recipe"] > a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2 span',
        '[data-cy="title-recipe"] > a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2',
        '[data-cy="title-recipe"] a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2 span',
        '[data-cy="title-recipe"] a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2',
        'a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2 span',
        'a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2',
        // Older Search layout: H2 wraps the product anchor.
        'h2 a[href] span',
        'h2 a[href]'
    ],
    productLink: [
        '[data-cy="title-recipe"] > a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal[href]',
        '[data-cy="title-recipe"] a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal[href]',
        'a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal[href]',
        'h2 a[href]',
        'a[href*="/sspa/click"]',
        'a[href*="/dp/"]'
    ],
    image: [
        "img.s-image",
        '[data-component-type="s-product-image"] img',
        "img[data-image-latency]"
    ],
    rating: [
        "i.a-icon-star-small span.a-icon-alt",
        "span.a-icon-alt",
        '[aria-label*="out of 5 stars" i]'
    ],
    reviewCount: [
        'a[aria-label*="ratings" i]',
        'a[href*="#customerReviews"][aria-label]',
        'a[href*="customerReviews"][aria-label]',
        'a[href*="#customerReviews"] span',
        'a[href*="customerReviews"] span',
        'a[aria-label*="ratings" i] span',
        ".s-underline-text"
    ],
    bought: [
        '[data-cy="social-proofing-faceout-title"]',
        '[data-csa-c-content-id*="social-proofing" i]',
        '[data-component-type*="social-proofing" i]',
        '.a-row.a-size-base .a-size-base.a-color-secondary',
        '.a-size-base.a-color-secondary'
    ],
    sponsored: [
        '[data-csa-c-asintype="SPONSORED"]',
        ".AdHolder",
        '[aria-label="Sponsored"]',
        '[aria-label^="Sponsored" i]',
        ".puis-sponsored-label-text",
        '[data-component-type="s-sponsored-label-info-icon"]'
    ],
    badges: [
        ".a-badge-text",
        '[data-a-badge-color] .a-badge-text',
        ".a-color-state"
    ],
    location: ["#glow-ingress-line2", "#glow-ingress-block"],
    keywordInput: ["#twotabsearchtextbox", 'input[name="field-keywords"]'],
    category: [
        "#searchDropdownBox option:checked",
        "#searchDropdownBox option[selected]",
        ".nav-search-label",
        "#nav-search-label-id"
    ],
    sortLabel: [
        "span.a-dropdown-prompt",
        '#s-result-sort-select option:checked',
        '[data-action="a-dropdown-button"] .a-dropdown-prompt'
    ],
    resultSummary: [
        "div.a-section.a-spacing-small.a-spacing-top-small span",
        '[data-component-type="s-result-info-bar"] h2',
        ".s-desktop-toolbar .a-size-base",
        ".s-breadcrumb span"
    ],
    currentPage: [
        ".s-pagination-item.s-pagination-selected",
        ".s-pagination-selected"
    ],
    nextPage: [
        "a.s-pagination-next:not(.s-pagination-disabled)",
        'a[aria-label="Go to next page"]'
    ],
    previousPage: [
        "a.s-pagination-previous:not(.s-pagination-disabled)",
        'a[aria-label="Go to previous page"]'
    ],
    paginationItems: [
        ".s-pagination-strip .s-pagination-item",
        ".s-pagination-container .s-pagination-item"
    ]
};
},
"marketplaces/amazon/search/page-detector.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectAmazonPageKind = detectAmazonPageKind;
const parsing_1 = require("shared/parsing/index.js");
const selectors_1 = require("marketplaces/amazon/search/selectors.js");
const ROBOT_TEXT_MARKERS = [
    "enter the characters you see below",
    "type the characters you see in this image",
    "sorry, we just need to make sure you're not a robot"
];
const EMPTY_TEXT_MARKERS = [
    "no results for",
    "did not match any products",
    "try checking your spelling",
    "use fewer or different keywords"
];
function detectAmazonPageKind(document, url) {
    const title = (0, parsing_1.normalizeForSearch)(document.title);
    const bodyText = (0, parsing_1.normalizeForSearch)(document.body?.textContent);
    if (document.querySelector('form[action*="validateCaptcha" i], input#captchacharacters, img[src*="captcha" i]') ||
        title.includes("robot check") ||
        ROBOT_TEXT_MARKERS.some((marker) => bodyText.includes(marker))) {
        return "robot-check";
    }
    if (title.includes("access denied") ||
        bodyText.includes("access denied") ||
        document.querySelector("#access-denied, .access-denied")) {
        return "access-denied";
    }
    const cardCount = document.querySelectorAll(selectors_1.AMAZON_SEARCH_SELECTORS.productCard.join(",")).length;
    if (cardCount > 0)
        return "search-results";
    const hasSearchContainer = selectors_1.AMAZON_SEARCH_SELECTORS.resultContainer.some((selector) => Boolean(document.querySelector(selector)));
    if (hasSearchContainer && EMPTY_TEXT_MARKERS.some((marker) => bodyText.includes(marker))) {
        return "search-empty";
    }
    try {
        const parsed = new URL(url);
        if (hasSearchContainer && (parsed.pathname === "/s" || parsed.searchParams.has("k"))) {
            return "search-empty";
        }
    }
    catch {
        // Invalid URL is represented as unsupported at the detector boundary.
    }
    return "unsupported";
}
},
"marketplaces/amazon/search/pagination-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonPagination = parseAmazonPagination;
const parsing_1 = require("shared/parsing/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/search/selectors.js");
function hrefFrom(root, selectors, baseUrl) {
    const element = (0, dom_1.queryFirst)(root, selectors);
    return (0, dom_1.absoluteUrl)(element?.getAttribute("href"), baseUrl);
}
function parseAmazonPagination(document, url) {
    const selectedText = (0, dom_1.textFromElement)((0, dom_1.queryFirst)(document, selectors_1.AMAZON_SEARCH_SELECTORS.currentPage));
    const selectedNumber = (0, parsing_1.parseDecimalNumber)(selectedText);
    const currentPage = selectedNumber !== null && selectedNumber >= 1
        ? Math.trunc(selectedNumber)
        : (0, parsing_1.parseAmazonPageNumber)(url);
    const pageNumbers = (0, dom_1.queryAll)(document, selectors_1.AMAZON_SEARCH_SELECTORS.paginationItems)
        .map((element) => (0, parsing_1.parseDecimalNumber)((0, parsing_1.normalizeWhitespace)(element.textContent)))
        .filter((value) => value !== null && value >= 1 && value <= 400)
        .map(Math.trunc);
    return {
        currentPage,
        totalPages: pageNumbers.length > 0 ? Math.max(...pageNumbers) : null,
        nextPageUrl: hrefFrom(document, selectors_1.AMAZON_SEARCH_SELECTORS.nextPage, url),
        previousPageUrl: hrefFrom(document, selectors_1.AMAZON_SEARCH_SELECTORS.previousPage, url)
    };
}
},
"marketplaces/amazon/search/page-context-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseEstimatedTotalResults = parseEstimatedTotalResults;
exports.parseAmazonSearchPageContext = parseAmazonSearchPageContext;
const parsing_1 = require("shared/parsing/index.js");
const page_detector_1 = require("marketplaces/amazon/search/page-detector.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const pagination_parser_1 = require("marketplaces/amazon/search/pagination-parser.js");
const selectors_1 = require("marketplaces/amazon/search/selectors.js");
function parseKeyword(document, url) {
    const input = (0, dom_1.queryFirst)(document, selectors_1.AMAZON_SEARCH_SELECTORS.keywordInput);
    const inputValue = input instanceof HTMLInputElement ? (0, parsing_1.normalizeWhitespace)(input.value) : "";
    return inputValue || (0, parsing_1.parseAmazonSearchKeyword)(url);
}
function parseCategory(document, url) {
    const visible = (0, dom_1.firstText)(document, selectors_1.AMAZON_SEARCH_SELECTORS.category);
    if (visible && !/^all(?: departments)?$/i.test(visible))
        return visible;
    try {
        return (0, parsing_1.normalizeWhitespace)(new URL(url).searchParams.get("i"));
    }
    catch {
        return "";
    }
}
function parseSort(document, url) {
    const fromUrl = (0, parsing_1.parseAmazonSortDescriptor)(url);
    const select = document.querySelector("#s-result-sort-select");
    const selectedLabel = (0, parsing_1.normalizeWhitespace)(select?.selectedOptions?.[0]?.textContent ??
        select?.querySelector("option:checked, option[selected]")?.textContent);
    const resultToolbarLabel = (0, parsing_1.normalizeWhitespace)(document.querySelector(".s-desktop-toolbar .a-dropdown-prompt, .s-result-list-placeholder + * .a-dropdown-prompt")?.textContent);
    const fallbackLabel = (0, dom_1.firstText)(document, selectors_1.AMAZON_SEARCH_SELECTORS.sortLabel);
    return {
        code: fromUrl.code,
        label: selectedLabel || resultToolbarLabel || fallbackLabel || fromUrl.label
    };
}
function parseResultSummary(document) {
    const candidates = (0, dom_1.queryAll)(document, selectors_1.AMAZON_SEARCH_SELECTORS.resultSummary)
        .map(dom_1.textFromElement)
        .filter(Boolean);
    return candidates.find((text) => /\bresults?\b/i.test(text)) ?? "";
}
function parseEstimatedTotalResults(summary) {
    if (!summary)
        return null;
    const patterns = [
        /\bof\s+(?:over\s+)?([\d,.]+\s*[KMB]?)\s+results?\b/i,
        /(?:over\s+)?([\d,.]+\s*[KMB]?)\s+results?\b/i
    ];
    for (const pattern of patterns) {
        const match = summary.match(pattern);
        const parsed = match?.[1] ? (0, parsing_1.parseCompactNumber)(match[1]) : null;
        if (parsed !== null)
            return parsed;
    }
    return null;
}
function parseAmazonSearchPageContext(document, url, detectedAt) {
    const resultSummaryText = parseResultSummary(document);
    return {
        marketplace: "amazon-us",
        kind: (0, page_detector_1.detectAmazonPageKind)(document, url),
        sourcePageType: "search",
        url,
        keyword: parseKeyword(document, url),
        category: parseCategory(document, url),
        sort: parseSort(document, url),
        locationText: (0, dom_1.firstText)(document, selectors_1.AMAZON_SEARCH_SELECTORS.location),
        resultSummaryText,
        estimatedTotalResults: parseEstimatedTotalResults(resultSummaryText),
        pagination: (0, pagination_parser_1.parseAmazonPagination)(document, url),
        bestSellers: null,
        detectedAt
    };
}
},
"marketplaces/amazon/search/search-card-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAmazonCardSponsored = isAmazonCardSponsored;
exports.parseAmazonSearchCard = parseAmazonSearchCard;
const contracts_1 = require("domain/contracts/index.js");
const parsing_1 = require("shared/parsing/index.js");
const utils_1 = require("shared/utils/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/search/selectors.js");
function warning(code, message, selector) {
    return selector ? { code, message, selector } : { code, message };
}
function getCardAsin(card) {
    const fromAttribute = (0, parsing_1.normalizeAmazonAsin)(card.getAttribute("data-asin"));
    if (fromAttribute)
        return fromAttribute;
    for (const link of (0, dom_1.queryAll)(card, selectors_1.AMAZON_SEARCH_SELECTORS.productLink)) {
        const asin = (0, parsing_1.extractAmazonAsinFromUrl)(link.getAttribute("href"));
        if (asin)
            return asin;
    }
    return null;
}
function parseLink(card, asin) {
    const link = (0, dom_1.queryFirst)(card, selectors_1.AMAZON_SEARCH_SELECTORS.productLink);
    const href = (0, dom_1.absoluteUrl)(link?.getAttribute("href"), "https://www.amazon.com");
    return href ? (0, parsing_1.buildAmazonCanonicalUrl)(asin) : (0, parsing_1.buildAmazonCanonicalUrl)(asin);
}
function srcsetBest(srcset) {
    // Amazon image transformation URLs contain literal commas (for example
    // _SF960,960_), so splitting srcset on every comma corrupts the URL.
    // Parse candidates by their trailing srcset descriptor instead.
    const candidates = [];
    const pattern = /(\S+)\s+(\d+(?:\.\d+)?)([wx])(?=\s*(?:,|$))/gi;
    let match;
    while ((match = pattern.exec(srcset)) !== null) {
        const value = Number.parseFloat(match[2] ?? "0") || 0;
        const descriptor = (match[3] ?? "x").toLowerCase();
        candidates.push({
            url: match[1] ?? "",
            score: descriptor === "w" ? value : value * 1000000
        });
    }
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0]?.url ?? "";
}
function parseImage(card) {
    const image = (0, dom_1.queryFirst)(card, selectors_1.AMAZON_SEARCH_SELECTORS.image);
    if (!image)
        return "";
    // Prefer the explicit image source. In raw Search HTML this is already a
    // valid Amazon media URL and avoids depending on srcset parsing. Keep the
    // highest-density srcset candidate as a final fallback.
    const candidates = [
        image.getAttribute("data-src") ?? "",
        image.getAttribute("src") ?? "",
        image.currentSrc,
        image.src,
        srcsetBest(image.getAttribute("srcset") ?? "")
    ];
    for (const candidate of candidates) {
        const normalized = (0, parsing_1.normalizeAmazonImageUrl)(candidate);
        if (normalized)
            return normalized;
    }
    return "";
}
function parseCurrentPrice(card) {
    // Prefer Amazon's machine-readable price-to-pay metadata from the main
    // buying option. It is more precise than choosing among visually repeated
    // .a-price nodes (current price, list price, unit price, promo modules).
    for (const element of card.querySelectorAll('[data-csa-c-buying-option-idx="0"][data-csa-c-price-to-pay], [data-cy="price-recipe"] [data-csa-c-price-to-pay]')) {
        const raw = (0, parsing_1.normalizeWhitespace)(element.getAttribute("data-csa-c-price-to-pay"));
        if (!raw)
            continue;
        const parsed = (0, parsing_1.parseMoneyValue)(`$${raw}`);
        if (parsed)
            return { value: parsed, ambiguous: false };
    }
    const candidates = [];
    let order = 0;
    for (const price of card.querySelectorAll(".a-price")) {
        order += 1;
        if (price.classList.contains("a-text-price") || price.closest(".a-text-price"))
            continue;
        const offscreen = price.querySelector(".a-offscreen");
        const parsed = (0, parsing_1.parseMoneyValue)(offscreen?.textContent) ?? (0, parsing_1.parseMoneyParts)(price.querySelector(".a-price-symbol")?.textContent, price.querySelector(".a-price-whole")?.textContent, price.querySelector(".a-price-fraction")?.textContent);
        if (!parsed)
            continue;
        const size = (0, parsing_1.normalizeWhitespace)(price.getAttribute("data-a-size")).toLowerCase();
        const surroundingText = (0, parsing_1.normalizeWhitespace)(price.parentElement?.textContent);
        let score = 0;
        if (size === "xl")
            score += 100;
        if (size === "l")
            score += 50;
        if (size === "b" || size === "s")
            score -= 30;
        if (/\/\s*(?:count|ounce|oz|fl oz|pound|lb|gram|kg|each)\b/i.test(surroundingText))
            score -= 120;
        if (price.classList.contains("a-color-base"))
            score += 10;
        candidates.push({ value: parsed, score, order });
    }
    candidates.sort((left, right) => right.score - left.score || left.order - right.order);
    const uniqueAmounts = new Set(candidates.map((item) => item.value.amount));
    return { value: candidates[0]?.value ?? null, ambiguous: uniqueAmounts.size > 1 };
}
function parseListPrice(card) {
    for (const element of card.querySelectorAll(".a-text-price .a-offscreen, .a-price.a-text-price")) {
        const parsed = (0, parsing_1.parseMoneyValue)(element.textContent);
        if (parsed)
            return parsed;
    }
    return null;
}
function parseUnitPrice(card) {
    const candidates = card.querySelectorAll(".a-size-base.a-color-secondary, .a-size-small.a-color-secondary, .a-price + span, .a-price + div");
    for (const candidate of candidates) {
        const text = (0, parsing_1.normalizeWhitespace)(candidate.textContent);
        if (!text.includes("/") || !/(?:\$|USD)/i.test(text))
            continue;
        const parsed = (0, parsing_1.parseUnitPriceValue)(text);
        if (parsed)
            return parsed;
    }
    return null;
}
function parseReviewCount(card) {
    const preferred = (0, dom_1.queryAll)(card, selectors_1.AMAZON_SEARCH_SELECTORS.reviewCount);
    for (const element of preferred) {
        const text = (0, parsing_1.normalizeWhitespace)(element.getAttribute("aria-label") || element.textContent);
        const parsed = (0, parsing_1.parseCompactNumber)(text);
        if (parsed !== null && parsed >= 0)
            return parsed;
    }
    return null;
}
function parseBought(card) {
    const preferred = (0, dom_1.queryAll)(card, selectors_1.AMAZON_SEARCH_SELECTORS.bought)
        .map((element) => (0, parsing_1.normalizeWhitespace)(element.textContent))
        .filter(parsing_1.isBoughtSignalText);
    const fallback = [...card.querySelectorAll("span, div")]
        .map((element) => (0, parsing_1.normalizeWhitespace)(element.textContent))
        .filter(parsing_1.isBoughtSignalText);
    const candidates = [...new Set([...preferred, ...fallback])]
        .sort((left, right) => left.length - right.length);
    return (0, parsing_1.parseBoughtSignal)(candidates[0] ?? "");
}
function isAmazonCardSponsored(card) {
    if (card.matches('.AdHolder, [data-csa-c-asintype="SPONSORED"]')
        || (0, dom_1.queryFirst)(card, selectors_1.AMAZON_SEARCH_SELECTORS.sponsored))
        return true;
    const shortTexts = [...card.querySelectorAll("span")]
        .map((element) => (0, parsing_1.normalizeWhitespace)(element.textContent))
        .filter((text) => text.length <= 40);
    return shortTexts.some((text) => /^sponsored(?:\b|$)/i.test(text));
}
function sponsoredText(card) {
    const explicit = (0, dom_1.firstText)(card, selectors_1.AMAZON_SEARCH_SELECTORS.sponsored);
    return explicit || (isAmazonCardSponsored(card) ? "Sponsored" : "");
}
function parseBadges(card) {
    const labels = (0, dom_1.queryAll)(card, selectors_1.AMAZON_SEARCH_SELECTORS.badges)
        .map(dom_1.textFromElement)
        .filter((text) => /best seller|amazon'?s choice|overall pick/i.test(text));
    const badges = (0, parsing_1.parseAmazonBadges)(labels);
    const warnings = badges
        .filter((badge) => badge.code === "other")
        .map((badge) => warning("UNKNOWN_BADGE", `Unknown Amazon badge: ${badge.label}`));
    return { badges, warnings };
}
function cleanSearchProductTitle(value) {
    return (0, parsing_1.normalizeWhitespace)(value)
        .replace(/^Sponsored\s+Ad\s*-\s*/i, "")
        .trim();
}
function parseProductTitle(card) {
    // Do not use a broad `h2 span` selector: Amazon now renders a brand H2
    // before the actual linked product H2 (for example `Pacific Foods`).
    const linkedTitle = (0, dom_1.firstText)(card, selectors_1.AMAZON_SEARCH_SELECTORS.title);
    if (linkedTitle)
        return cleanSearchProductTitle(linkedTitle);
    // Fallback to the H2 aria-label. Sponsored cards prefix this value with
    // `Sponsored Ad -`, which is presentation text and not part of the title.
    const heading = card.querySelector('[data-cy="title-recipe"] a[href] h2[aria-label], a[href] h2[aria-label]');
    const ariaTitle = cleanSearchProductTitle(heading?.getAttribute("aria-label") || "");
    if (ariaTitle)
        return ariaTitle;
    // Last-resort fallback: Amazon image alt normally mirrors the product title.
    const image = (0, dom_1.queryFirst)(card, selectors_1.AMAZON_SEARCH_SELECTORS.image);
    return cleanSearchProductTitle(image?.getAttribute("alt") || "");
}
function parseAmazonSearchCard(card, options) {
    const asin = getCardAsin(card);
    if (!asin)
        return null;
    const warnings = [];
    const title = parseProductTitle(card);
    if (!title)
        warnings.push(warning("MISSING_TITLE", "Product title was not found."));
    const canonicalUrl = parseLink(card, asin);
    if (!canonicalUrl)
        warnings.push(warning("MISSING_LINK", "Product link was not found."));
    const imageUrl = parseImage(card);
    if (!imageUrl)
        warnings.push(warning("MISSING_IMAGE", "Product image was not found."));
    const currentPrice = parseCurrentPrice(card);
    if (!currentPrice.value) {
        warnings.push(warning("MISSING_CURRENT_PRICE", "Current purchase price was not found."));
    }
    if (currentPrice.ambiguous) {
        warnings.push(warning("PRICE_AMBIGUOUS", "Multiple current-price candidates were found."));
    }
    const rating = (0, parsing_1.parseAmazonRating)((0, dom_1.firstText)(card, selectors_1.AMAZON_SEARCH_SELECTORS.rating));
    if (rating === null)
        warnings.push(warning("MISSING_RATING", "Rating was not found."));
    const reviewCount = parseReviewCount(card);
    if (reviewCount === null) {
        warnings.push(warning("MISSING_REVIEW_COUNT", "Review count was not found."));
    }
    const badgeResult = parseBadges(card);
    warnings.push(...badgeResult.warnings);
    const productId = (0, contracts_1.buildAmazonProductId)(asin);
    const isSponsored = isAmazonCardSponsored(card);
    const occurrenceId = (0, utils_1.createId)("occ");
    return {
        snapshotId: (0, utils_1.createId)("snapshot"),
        jobId: options.jobId,
        marketplace: "amazon-us",
        source: "Amazon",
        productId,
        asin,
        sku: asin,
        title,
        category: options.pageContext.category,
        canonicalUrl,
        imageUrl,
        pricing: {
            current: currentPrice.value,
            list: parseListPrice(card),
            unit: parseUnitPrice(card)
        },
        rating,
        reviewCount,
        bought: parseBought(card),
        badges: badgeResult.badges,
        occurrence: {
            occurrenceId,
            jobId: options.jobId,
            productId,
            sourceUrl: options.pageContext.url,
            sourcePageType: "search",
            keyword: options.pageContext.keyword,
            sortCode: options.pageContext.sort.code,
            sortLabel: options.pageContext.sort.label,
            pageNumber: options.pageContext.pagination.currentPage,
            visualPosition: options.visualPosition,
            organicPosition: options.organicPosition,
            isSponsored,
            sponsoredText: sponsoredText(card),
            bestSellerRank: null,
            bestSellerCategory: "",
            categoryPath: [],
            categoryNodeId: null,
            departmentName: options.pageContext.category,
            departmentSlug: "",
            scannedAt: options.scannedAt
        },
        selectorVersion: selectors_1.AMAZON_SEARCH_SELECTOR_VERSION,
        warnings
    };
}
},
"marketplaces/amazon/search/product-card-collector.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectAmazonSearchProductCards = collectAmazonSearchProductCards;
const parsing_1 = require("shared/parsing/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/search/selectors.js");
const PRIMARY_RESULT_CONTAINER_SELECTORS = [
    "div.s-main-slot",
    '[data-component-type="s-search-results"]'
];
const NON_RESULT_SPONSORED_REGION_SELECTOR = [
    ".a-carousel-container",
    "ul.a-carousel",
    '[role="listbox"]',
    '[data-component-type*="carousel" i]',
    '[data-cel-widget*="carousel" i]',
    '[data-csa-c-content-id*="carousel" i]',
    '[data-component-type="s-shopping-adviser"]',
    '[data-component-type="s-recommendations"]',
    "#brandsRefinements"
].join(",");
function asinCandidates(element) {
    const values = new Set();
    const own = (0, parsing_1.normalizeAmazonAsin)(element.getAttribute("data-asin"));
    if (own)
        values.add(own);
    for (const link of element.querySelectorAll('a[href*="/dp/"], a[href*="/gp/product/"], a[href*="/sspa/click"]')) {
        const asin = (0, parsing_1.extractAmazonAsinFromUrl)(link.getAttribute("href"));
        if (asin)
            values.add(asin);
    }
    return values;
}
function countStandardCards(element) {
    return element.querySelectorAll(selectors_1.AMAZON_SEARCH_SELECTORS.productCard.join(",")).length;
}
/**
 * Pick the actual search-results stream instead of scanning the whole page.
 * Amazon pages may also contain product-like sponsored cards in carousels,
 * side modules and recommendation widgets; those are not page results.
 */
function findPrimaryResultContainer(document) {
    for (const selector of PRIMARY_RESULT_CONTAINER_SELECTORS) {
        const candidates = [...document.querySelectorAll(selector)];
        if (candidates.length === 0)
            continue;
        candidates.sort((left, right) => countStandardCards(right) - countStandardCards(left));
        return candidates[0];
    }
    return document.querySelector("main") ?? document.body ?? document.documentElement;
}
function isInsideExcludedSponsoredRegion(element, resultContainer) {
    const region = element.closest(NON_RESULT_SPONSORED_REGION_SELECTOR);
    return Boolean(region && region !== resultContainer && resultContainer.contains(region));
}
function isProductLikeSponsoredCard(element, resultContainer) {
    const ownerDocument = element.ownerDocument;
    if (element === ownerDocument.body || element === ownerDocument.documentElement || element === resultContainer) {
        return false;
    }
    if (!resultContainer.contains(element))
        return false;
    if (isInsideExcludedSponsoredRegion(element, resultContainer))
        return false;
    // Never treat a wrapper around one or more standard result cards as another card.
    if (element.querySelector(selectors_1.AMAZON_SEARCH_SELECTORS.productCard.join(",")))
        return false;
    const asins = asinCandidates(element);
    if (asins.size !== 1)
        return false;
    if (!(0, dom_1.queryFirst)(element, selectors_1.AMAZON_SEARCH_SELECTORS.productLink))
        return false;
    if (!(0, dom_1.queryFirst)(element, selectors_1.AMAZON_SEARCH_SELECTORS.image))
        return false;
    if (!element.querySelector(".a-price"))
        return false;
    const productLink = (0, dom_1.queryFirst)(element, selectors_1.AMAZON_SEARCH_SELECTORS.productLink);
    const title = (0, dom_1.queryFirst)(element, selectors_1.AMAZON_SEARCH_SELECTORS.title);
    const titleText = (0, parsing_1.normalizeWhitespace)(title?.textContent || productLink?.textContent);
    return titleText.length >= 3;
}
function findSponsoredLabels(resultContainer) {
    const explicit = (0, dom_1.queryAll)(resultContainer, selectors_1.AMAZON_SEARCH_SELECTORS.sponsored);
    const textFallback = [...resultContainer.querySelectorAll("span, div")].filter((element) => {
        const text = (0, parsing_1.normalizeWhitespace)(element.textContent);
        return text.length <= 40 && /^sponsored(?:\b|$)/i.test(text);
    });
    return [...new Set([...explicit, ...textFallback])];
}
function nearestSponsoredCard(label, resultContainer) {
    if (isInsideExcludedSponsoredRegion(label, resultContainer))
        return null;
    let candidate = label;
    for (let depth = 0; candidate && depth < 12; depth += 1, candidate = candidate.parentElement) {
        if (candidate === resultContainer)
            break;
        if (isProductLikeSponsoredCard(candidate, resultContainer))
            return candidate;
        if (candidate.tagName === "MAIN" || candidate.tagName === "BODY")
            break;
    }
    return null;
}
function compareDomOrder(left, right) {
    if (left === right)
        return 0;
    const relation = left.compareDocumentPosition(right);
    // DOM constants: PRECEDING = 2, FOLLOWING = 4. Numeric values avoid
    // depending on the global Node constructor in isolated test runtimes.
    if (relation & 4)
        return -1;
    if (relation & 2)
        return 1;
    return 0;
}
/**
 * Collect only cards belonging to the main Amazon search-result stream.
 *
 * 1. Scope strict result selectors to the primary result container.
 * 2. Add alternate sponsored cards only when they are in that same stream.
 * 3. Ignore sidebars, recommendation modules and carousels.
 * 4. Remove overlapping candidates and preserve DOM order.
 */
function collectAmazonSearchProductCards(document) {
    const resultContainer = findPrimaryResultContainer(document);
    const standardCards = [
        ...resultContainer.querySelectorAll(selectors_1.AMAZON_SEARCH_SELECTORS.productCard.join(","))
    ];
    const cards = new Set(standardCards);
    for (const label of findSponsoredLabels(resultContainer)) {
        const candidate = nearestSponsoredCard(label, resultContainer);
        if (!candidate)
            continue;
        const overlapsStandard = standardCards.some((standard) => standard === candidate || standard.contains(candidate) || candidate.contains(standard));
        if (!overlapsStandard)
            cards.add(candidate);
    }
    return [...cards].sort(compareDomOrder);
}
},
"marketplaces/amazon/search/search-page-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonSearchPage = parseAmazonSearchPage;
const utils_1 = require("shared/utils/index.js");
const page_context_parser_1 = require("marketplaces/amazon/search/page-context-parser.js");
const search_card_parser_1 = require("marketplaces/amazon/search/search-card-parser.js");
const product_card_collector_1 = require("marketplaces/amazon/search/product-card-collector.js");
function elapsedMs(start) {
    const end = globalThis.performance?.now?.() ?? Date.now();
    return Math.max(0, Math.round((end - start) * 100) / 100);
}
function pageWarning(code, userMessage, request, severity = "warning", retryable = false) {
    return {
        code,
        message: userMessage,
        userMessage,
        severity,
        retryable,
        occurredAt: (0, utils_1.nowIso)(),
        jobId: request.jobId,
        pageNumber: request.expectedPageNumber,
        url: request.sourceUrl
    };
}
function parseAmazonSearchPage(document, request) {
    const startedAt = globalThis.performance?.now?.() ?? Date.now();
    const parsedAt = (0, utils_1.nowIso)();
    const pageContext = (0, page_context_parser_1.parseAmazonSearchPageContext)(document, request.sourceUrl, parsedAt);
    const warnings = [];
    if (pageContext.kind === "robot-check") {
        warnings.push(pageWarning("ROBOT_CHECK_DETECTED", "Amazon đang hiển thị Robot Check. Hãy xử lý thủ công rồi quét lại.", request, "error", true));
    }
    else if (pageContext.kind === "access-denied") {
        warnings.push(pageWarning("ACCESS_DENIED_DETECTED", "Amazon từ chối truy cập trang hiện tại.", request, "error", true));
    }
    else if (pageContext.kind === "unsupported") {
        warnings.push(pageWarning("UNSUPPORTED_PAGE", "Trang hiện tại không phải trang kết quả tìm kiếm Amazon được hỗ trợ.", request));
    }
    else if (pageContext.kind === "search-empty") {
        warnings.push(pageWarning("NO_PRODUCTS_FOUND", "Trang tìm kiếm không có sản phẩm.", request, "info"));
    }
    const cards = pageContext.kind === "search-results"
        ? (0, product_card_collector_1.collectAmazonSearchProductCards)(document)
        : [];
    const products = [];
    let organicPosition = 0;
    let sponsoredCards = 0;
    let organicCards = 0;
    let cardsSkipped = 0;
    cards.forEach((card, index) => {
        const sponsored = (0, search_card_parser_1.isAmazonCardSponsored)(card);
        if (sponsored)
            sponsoredCards += 1;
        else {
            organicCards += 1;
            organicPosition += 1;
        }
        const parsed = (0, search_card_parser_1.parseAmazonSearchCard)(card, {
            jobId: request.jobId,
            pageContext,
            visualPosition: index + 1,
            organicPosition: sponsored ? null : organicPosition,
            scannedAt: parsedAt
        });
        if (parsed)
            products.push(parsed);
        else
            cardsSkipped += 1;
    });
    if (pageContext.kind === "search-results" && cards.length === 0) {
        warnings.push(pageWarning("SEARCH_CONTAINER_NOT_FOUND", "Không tìm thấy product card trên trang kết quả.", request, "warning", true));
    }
    return {
        requestId: request.requestId,
        jobId: request.jobId,
        pageContext,
        products,
        stats: {
            cardNodesFound: cards.length,
            cardsParsed: products.length,
            cardsSkipped,
            uniqueAsinsInPage: new Set(products.map((product) => product.asin)).size,
            sponsoredCards,
            organicCards,
            parseDurationMs: elapsedMs(startedAt),
            hydration: {
                status: "not-required",
                reason: "static-ready",
                loadedCards: cards.length,
                targetCards: null,
                maxRank: null,
                loadedRanks: [],
                missingRanks: [],
                expectedRankStart: null,
                expectedRankEnd: null,
                durationMs: 0,
            }
        },
        warnings,
        parsedAt
    };
}
},
"marketplaces/amazon/listing/page-detector.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectAmazonListingPageKind = detectAmazonListingPageKind;
const parsing_1 = require("shared/parsing/index.js");
const page_detector_1 = require("marketplaces/amazon/search/page-detector.js");
const ROBOT_TEXT_MARKERS = [
    "enter the characters you see below",
    "type the characters you see in this image",
    "sorry, we just need to make sure you're not a robot",
];
function detectBlockingPage(document) {
    const title = (0, parsing_1.normalizeForSearch)(document.title);
    const bodyText = (0, parsing_1.normalizeForSearch)(document.body?.textContent);
    if (document.querySelector('form[action*="validateCaptcha" i], input#captchacharacters, img[src*="captcha" i]') ||
        title.includes("robot check") ||
        ROBOT_TEXT_MARKERS.some((marker) => bodyText.includes(marker)))
        return "robot-check";
    if (title.includes("access denied") ||
        bodyText.includes("access denied") ||
        document.querySelector("#access-denied, .access-denied"))
        return "access-denied";
    return null;
}
function detectAmazonListingPageKind(document, url) {
    const blocked = detectBlockingPage(document);
    if (blocked)
        return blocked;
    if ((0, parsing_1.isAmazonBestSellersRootUrl)(url))
        return "unsupported";
    const sourceType = (0, parsing_1.detectAmazonSourcePageType)(url);
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        // URL shape is authoritative during client-side rendering; the parser will
        // report a retriable empty-grid warning if cards have not appeared.
        return "best-sellers-results";
    }
    if (sourceType === "search")
        return (0, page_detector_1.detectAmazonPageKind)(document, url);
    return "unsupported";
}
},
"marketplaces/amazon/listing/page-context-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonListingPageContext = parseAmazonListingPageContext;
const parsing_1 = require("shared/parsing/index.js");
const best_sellers_context_1 = require("marketplaces/amazon/best-sellers/page-context-parser.js");
const search_context_1 = require("marketplaces/amazon/search/page-context-parser.js");
const page_detector_1 = require("marketplaces/amazon/listing/page-detector.js");
function unsupportedContext(url, detectedAt) {
    return {
        marketplace: "amazon-us",
        kind: "unsupported",
        sourcePageType: "search",
        url,
        keyword: "",
        category: "",
        sort: { code: "", label: "Unsupported" },
        locationText: "",
        resultSummaryText: "",
        estimatedTotalResults: null,
        pagination: { currentPage: 1, totalPages: null, nextPageUrl: null, previousPageUrl: null },
        bestSellers: null,
        detectedAt,
    };
}
function parseAmazonListingPageContext(document, url, detectedAt) {
    const sourceType = (0, parsing_1.detectAmazonSourcePageType)(url);
    let context;
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        context = (0, best_sellers_context_1.parseAmazonBestSellersPageContext)(document, url, detectedAt);
    }
    else if (sourceType === "search") {
        context = (0, search_context_1.parseAmazonSearchPageContext)(document, url, detectedAt);
    }
    else {
        context = unsupportedContext(url, detectedAt);
    }
    return { ...context, kind: (0, page_detector_1.detectAmazonListingPageKind)(document, url) };
}
},
"marketplaces/amazon/listing/page-parser.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonListingPage = parseAmazonListingPage;
const parsing_1 = require("shared/parsing/index.js");
const utils_1 = require("shared/utils/index.js");
const best_sellers_page_1 = require("marketplaces/amazon/best-sellers/page-parser.js");
const search_page_1 = require("marketplaces/amazon/search/search-page-parser.js");
const page_context_parser_1 = require("marketplaces/amazon/listing/page-context-parser.js");
const page_detector_1 = require("marketplaces/amazon/listing/page-detector.js");
function unsupportedResult(document, request, userMessage) {
    const parsedAt = (0, utils_1.nowIso)();
    const error = {
        code: "UNSUPPORTED_PAGE",
        message: userMessage,
        userMessage,
        severity: "warning",
        retryable: false,
        occurredAt: parsedAt,
        jobId: request.jobId,
        pageNumber: request.expectedPageNumber,
        url: request.sourceUrl,
    };
    return {
        requestId: request.requestId,
        jobId: request.jobId,
        pageContext: (0, page_context_parser_1.parseAmazonListingPageContext)(document, request.sourceUrl, parsedAt),
        products: [],
        stats: {
            cardNodesFound: 0,
            cardsParsed: 0,
            cardsSkipped: 0,
            uniqueAsinsInPage: 0,
            sponsoredCards: 0,
            organicCards: 0,
            parseDurationMs: 0,
            hydration: {
                status: "not-required",
                reason: "static-ready",
                loadedCards: 0,
                targetCards: null,
                maxRank: null,
                loadedRanks: [],
                missingRanks: [],
                expectedRankStart: null,
                expectedRankEnd: null,
                durationMs: 0,
            },
        },
        warnings: [error],
        parsedAt,
    };
}
function parseAmazonListingPage(document, request) {
    const detectedKind = (0, page_detector_1.detectAmazonListingPageKind)(document, request.sourceUrl);
    if (detectedKind === "robot-check" || detectedKind === "access-denied") {
        const result = unsupportedResult(document, request, detectedKind === "robot-check"
            ? "Amazon đang hiển thị Robot Check. Hãy xử lý thủ công rồi quét lại."
            : "Amazon từ chối truy cập trang hiện tại.");
        result.pageContext.kind = detectedKind;
        result.warnings[0] = {
            ...result.warnings[0],
            code: detectedKind === "robot-check" ? "ROBOT_CHECK_DETECTED" : "ACCESS_DENIED_DETECTED",
            severity: "error",
            retryable: true,
        };
        return result;
    }
    if ((0, parsing_1.isAmazonBestSellersRootUrl)(request.sourceUrl)) {
        return unsupportedResult(document, request, "Trang /gp/bestsellers là trang tổng hợp toàn Amazon. Hãy mở Best Sellers của một department hoặc category cụ thể.");
    }
    const sourceType = (0, parsing_1.detectAmazonSourcePageType)(request.sourceUrl);
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        return (0, best_sellers_page_1.parseAmazonBestSellersPage)(document, request);
    }
    if (sourceType === "search")
        return (0, search_page_1.parseAmazonSearchPage)(document, request);
    return unsupportedResult(document, request, "URL chưa thuộc loại Amazon Search hoặc Amazon Best Sellers được hỗ trợ.");
}
},
"marketplaces/amazon/direct/http.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertAmazonUsUrl = assertAmazonUsUrl;
exports.fetchAmazonHtml = fetchAmazonHtml;

function assertAmazonUsUrl(value) {
    let url;
    try {
        url = new URL(value);
    }
    catch {
        throw new Error("Amazon URL không hợp lệ.");
    }
    if (url.protocol !== "https:" || url.hostname.toLowerCase() !== "www.amazon.com") {
        throw new Error("Direct acquisition chỉ hỗ trợ https://www.amazon.com/.");
    }
    return url;
}

async function fetchAmazonHtml(url, options = {}) {
    assertAmazonUsUrl(url);
    const timeoutMs = Number.isFinite(options.timeoutMs) ? Math.max(1_000, options.timeoutMs) : 45_000;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const started = globalThis.performance?.now?.() ?? Date.now();
    try {
        const response = await fetch(url, {
            method: options.method || "GET",
            credentials: "include",
            redirect: "follow",
            cache: "no-store",
            headers: options.headers || undefined,
            body: options.body ?? undefined,
            referrer: options.referrer || undefined,
            referrerPolicy: options.referrer ? "strict-origin-when-cross-origin" : undefined,
            signal: controller.signal,
        });
        const html = await response.text();
        const ended = globalThis.performance?.now?.() ?? Date.now();
        return {
            response,
            html,
            effectiveUrl: response.url || url,
            durationMs: Math.max(0, Math.round((ended - started) * 100) / 100),
        };
    }
    finally {
        clearTimeout(timeout);
    }
}
},
"marketplaces/amazon/search/direct-acquisition.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchParseAmazonSearchDirect = fetchParseAmazonSearchDirect;
const page_parser_1 = require("marketplaces/amazon/listing/page-parser.js");
const http_1 = require("marketplaces/amazon/direct/http.js");

function directError(code, message, retryable = true) {
    const error = new Error(message);
    error.code = code;
    error.retryable = retryable;
    return error;
}

async function fetchParseAmazonSearchDirect(typedRequest) {
    const request = typedRequest.payload;
    let fetched;
    try {
        fetched = await (0, http_1.fetchAmazonHtml)(request.sourceUrl, {
            timeoutMs: 45_000,
            headers: {
                Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
        });
    }
    catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            throw directError("DIRECT_SEARCH_FETCH_TIMEOUT", "Direct Search HTML fetch đã hết thời gian chờ.");
        }
        throw directError("DIRECT_SEARCH_FETCH_FAILED", error instanceof Error
            ? `Direct Search HTML fetch thất bại: ${error.message}`
            : "Direct Search HTML fetch thất bại.");
    }
    if (!fetched.html.trim()) {
        throw directError("DIRECT_SEARCH_EMPTY_RESPONSE", "Amazon Search trả về HTML rỗng.");
    }
    const remoteDocument = new DOMParser().parseFromString(fetched.html, "text/html");
    const parsePayload = { ...request, sourceUrl: fetched.effectiveUrl };
    const result = (0, page_parser_1.parseAmazonListingPage)(remoteDocument, parsePayload);
    if (!fetched.response.ok && result.pageContext.kind !== "robot-check" && result.pageContext.kind !== "access-denied") {
        throw directError("DIRECT_SEARCH_HTTP_ERROR", `Amazon Search trả về HTTP ${fetched.response.status}.`);
    }
    if (result.pageContext.kind === "search-results" || result.pageContext.kind === "search-empty") {
        const actualPage = result.pageContext.pagination.currentPage;
        if (actualPage !== request.expectedPageNumber) {
            throw directError("SEARCH_PAGE_MISMATCH", `Amazon trả về page ${actualPage} thay vì page ${request.expectedPageNumber}.`);
        }
    }
    return result;
}
},
"marketplaces/amazon/best-sellers/direct-acquisition.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchParseAmazonBestSellersDirect = fetchParseAmazonBestSellersDirect;
const page_parser_1 = require("marketplaces/amazon/listing/page-parser.js");
const parsing_1 = require("shared/parsing/index.js");
const utils_1 = require("shared/utils/index.js");
const http_1 = require("marketplaces/amazon/direct/http.js");
const rank_policy_1 = require("marketplaces/amazon/best-sellers/rank-policy.js");

const BEST_SELLERS_DIRECT_BATCH_SIZE = 8;
const BEST_SELLERS_ACP_ATTEMPTS = 2;

function directError(code, message, retryable = true) {
    const error = new Error(message);
    error.code = code;
    error.retryable = retryable;
    return error;
}

function warning(request, code, userMessage, context = {}) {
    return {
        code,
        message: userMessage,
        userMessage,
        severity: "warning",
        retryable: true,
        occurredAt: (0, utils_1.nowIso)(),
        jobId: request.jobId,
        pageNumber: request.expectedPageNumber,
        url: request.sourceUrl,
        context,
    };
}

function parseMetadataRank(item) {
    const raw = item?.metadataMap?.["render.zg.rank"];
    const rank = Number.parseInt(String(raw ?? ""), 10);
    return Number.isInteger(rank) && rank >= 1 && rank <= 1000 ? rank : null;
}

function parseClientRecs(grid) {
    const raw = grid?.getAttribute("data-client-recs-list") ?? "";
    if (!raw.trim())
        return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}

function metadataEntries(grid, expectedPageNumber) {
    const range = (0, rank_policy_1.expectedBestSellersRankRange)(expectedPageNumber);
    return parseClientRecs(grid)
        .map((item, index) => ({
        item,
        index,
        rank: parseMetadataRank(item),
        asin: (0, parsing_1.normalizeAmazonAsin)(item?.id),
    }))
        .filter((entry) => entry.rank !== null
        && entry.asin
        && entry.rank >= range.start
        && entry.rank <= range.end);
}

function findDirectGrid(document, expectedPageNumber) {
    const range = (0, rank_policy_1.expectedBestSellersRankRange)(expectedPageNumber);
    const candidates = [...document.querySelectorAll(".p13n-desktop-grid[data-client-recs-list]")]
        .map((grid) => {
        const items = parseClientRecs(grid);
        const matching = items.filter((item) => {
            const rank = parseMetadataRank(item);
            return rank !== null && rank >= range.start && rank <= range.end;
        }).length;
        return { grid, items, matching };
    })
        .filter((candidate) => candidate.items.length > 0)
        .sort((left, right) => right.matching - left.matching || right.items.length - left.items.length);
    return candidates[0] ?? null;
}

function parseTargetCount(grid, entries, pageContext) {
    const rawOffset = Number.parseInt(grid?.getAttribute("data-offset") ?? "", 10);
    if (Number.isInteger(rawOffset) && rawOffset >= 1 && rawOffset <= rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE)
        return rawOffset;
    if (pageContext.pagination.nextPageUrl)
        return rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE;
    return Math.min(rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE, entries.length);
}

function acpContext(document, grid, pageUrl) {
    const container = grid.closest("[data-acp-path][data-acp-params]")
        ?? document.querySelector('[data-card-metrics-id*="p13n-zg-list-grid" i][data-acp-path][data-acp-params]');
    const path = container?.getAttribute("data-acp-path") ?? "";
    const params = container?.getAttribute("data-acp-params") ?? "";
    const stamp = container?.getAttribute("data-acp-stamp") ?? "";
    const flowClosureId = document.querySelector('meta[name="flow-closure-id"]')?.getAttribute("content") ?? "";
    if (!path || !params || !stamp)
        return null;
    let endpoint;
    try {
        const base = new URL(path, pageUrl);
        base.pathname = `${base.pathname.replace(/\/?$/, "/")}nextPage`;
        base.search = "";
        base.searchParams.set("page-type", "zeitgeist");
        base.searchParams.set("stamp", stamp);
        endpoint = base.toString();
        (0, http_1.assertAmazonUsUrl)(endpoint);
    }
    catch {
        return null;
    }
    return {
        endpoint,
        params,
        flowClosureId,
        faceoutkataname: grid.getAttribute("data-faceoutkataname") || "GeneralFaceout",
        reftagprefix: grid.getAttribute("data-reftag") || "",
        linkparameters: grid.getAttribute("data-linkparameters") || "",
    };
}

function appendFragment(document, grid, html) {
    const fragmentDocument = new DOMParser().parseFromString(html, "text/html");
    const lists = [...fragmentDocument.body.querySelectorAll("ol.p13n-gridRow, ol.a-ordered-list")];
    let appended = 0;
    for (const list of lists) {
        if (!list.querySelector(".zg-bdg-text, [class*='zg-bdg-text']"))
            continue;
        const wrapper = document.createElement("div");
        wrapper.setAttribute("data-aps-acp-fragment", "true");
        wrapper.appendChild(document.importNode(list, true));
        grid.appendChild(wrapper);
        appended += 1;
    }
    return appended;
}

function retryableAcpStatus(status) {
    return status === 408 || status === 425 || status === 429 || status >= 500;
}

async function fetchAcpBatch(context, pageUrl, batch) {
    const payload = {
        faceoutkataname: context.faceoutkataname,
        ids: batch.map((entry) => JSON.stringify(entry.item)),
        indexes: batch.map((entry) => entry.index),
        linkparameters: context.linkparameters,
        offset: String(batch[0]?.index ?? 0),
        reftagprefix: context.reftagprefix,
    };
    const headers = {
        Accept: "text/html, application/json",
        "Content-Type": "application/json",
        "X-Amz-Acp-Params": context.params,
        "X-Amz-Amabot-Click-Attributes": "disable",
        "X-Requested-With": "XMLHttpRequest",
    };
    if (context.flowClosureId)
        headers["X-Amzn-Flow-Closure-Id"] = context.flowClosureId;
    let lastError = null;
    for (let attempt = 1; attempt <= BEST_SELLERS_ACP_ATTEMPTS; attempt += 1) {
        try {
            const fetched = await (0, http_1.fetchAmazonHtml)(context.endpoint, {
                method: "POST",
                timeoutMs: 35_000,
                referrer: pageUrl,
                headers,
                body: JSON.stringify(payload),
            });
            if (!fetched.response.ok) {
                const error = directError("DIRECT_BEST_SELLERS_ACP_HTTP_ERROR", `Amazon Best Sellers ACP trả về HTTP ${fetched.response.status}.`);
                error.httpStatus = fetched.response.status;
                throw error;
            }
            if (!fetched.html.trim())
                throw directError("DIRECT_BEST_SELLERS_ACP_EMPTY_RESPONSE", "Amazon Best Sellers ACP trả về HTML rỗng.");
            return fetched.html;
        }
        catch (error) {
            lastError = error;
            const status = Number(error?.httpStatus ?? 0);
            const retryable = error instanceof Error && error.name === "AbortError"
                || retryableAcpStatus(status)
                || error?.code === "DIRECT_BEST_SELLERS_ACP_EMPTY_RESPONSE";
            if (!retryable || attempt >= BEST_SELLERS_ACP_ATTEMPTS)
                break;
            await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
        }
    }
    if (lastError instanceof Error && lastError.name === "AbortError") {
        throw directError("DIRECT_BEST_SELLERS_ACP_TIMEOUT", "Amazon Best Sellers ACP đã hết thời gian chờ.");
    }
    throw lastError instanceof Error
        ? lastError
        : directError("DIRECT_BEST_SELLERS_ACP_FAILED", "Không thể tải batch Amazon Best Sellers ACP.");
}

function productPair(product) {
    const rank = product?.occurrence?.bestSellerRank;
    const asin = (0, parsing_1.normalizeAmazonAsin)(product?.asin);
    return typeof rank === "number" && asin ? { rank, asin } : null;
}

function exactPairSet(products) {
    const set = new Set();
    for (const product of products) {
        const pair = productPair(product);
        if (pair)
            set.add(`${pair.rank}:${pair.asin}`);
    }
    return set;
}

function validatePairs(entries, expectedRanks, products) {
    const expectedByRank = new Map();
    const metadataDuplicateRanks = new Set();
    for (const entry of entries) {
        const previous = expectedByRank.get(entry.rank);
        if (previous && previous !== entry.asin)
            metadataDuplicateRanks.add(entry.rank);
        else if (!previous)
            expectedByRank.set(entry.rank, entry.asin);
    }
    const metadataMissingRanks = expectedRanks.filter((rank) => !expectedByRank.has(rank));
    const actualByRank = new Map();
    const actualRanksByAsin = new Map();
    for (const product of products) {
        const pair = productPair(product);
        if (!pair)
            continue;
        if (!actualByRank.has(pair.rank))
            actualByRank.set(pair.rank, new Set());
        actualByRank.get(pair.rank).add(pair.asin);
        if (!actualRanksByAsin.has(pair.asin))
            actualRanksByAsin.set(pair.asin, new Set());
        actualRanksByAsin.get(pair.asin).add(pair.rank);
    }
    const missingRanks = [];
    const mismatches = [];
    const duplicateRanks = [];
    const duplicateAsins = [];
    const verifiedPairs = new Set();
    for (const rank of expectedRanks) {
        const expectedAsin = expectedByRank.get(rank);
        const actualAsins = actualByRank.get(rank) ?? new Set();
        if (!expectedAsin) {
            missingRanks.push(rank);
            continue;
        }
        if (!actualAsins.has(expectedAsin)) {
            missingRanks.push(rank);
            mismatches.push({ rank, expectedAsin, actualAsins: [...actualAsins] });
            continue;
        }
        verifiedPairs.add(`${rank}:${expectedAsin}`);
        if (actualAsins.size > 1)
            duplicateRanks.push(rank);
    }
    for (const [asin, ranks] of actualRanksByAsin) {
        if (ranks.size > 1)
            duplicateAsins.push({ asin, ranks: [...ranks].sort((a, b) => a - b) });
    }
    const unexpectedRanks = [...actualByRank.keys()].filter((rank) => !expectedRanks.includes(rank)).sort((a, b) => a - b);
    return {
        expectedByRank,
        metadataMissingRanks,
        metadataDuplicateRanks: [...metadataDuplicateRanks].sort((a, b) => a - b),
        missingRanks: [...new Set(missingRanks)].sort((a, b) => a - b),
        mismatches,
        duplicateRanks: [...new Set(duplicateRanks)].sort((a, b) => a - b),
        duplicateAsins,
        unexpectedRanks,
        verifiedPairs,
    };
}

function compactPairIssues(validation) {
    return {
        metadataMissingRanks: validation.metadataMissingRanks.join(","),
        metadataDuplicateRanks: validation.metadataDuplicateRanks.join(","),
        mismatches: validation.mismatches.map((item) => `${item.rank}:${item.expectedAsin}->${item.actualAsins.join("|") || "missing"}`).join(","),
        duplicateRanks: validation.duplicateRanks.join(","),
        duplicateAsins: validation.duplicateAsins.map((item) => `${item.asin}:${item.ranks.join("|")}`).join(","),
        unexpectedRanks: validation.unexpectedRanks.join(","),
    };
}

async function fetchParseAmazonBestSellersDirect(typedRequest) {
    const request = typedRequest.payload;
    const acquisitionStarted = globalThis.performance?.now?.() ?? Date.now();
    let fetched;
    try {
        fetched = await (0, http_1.fetchAmazonHtml)(request.sourceUrl, {
            timeoutMs: 45_000,
            headers: {
                Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
        });
    }
    catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            throw directError("DIRECT_BEST_SELLERS_FETCH_TIMEOUT", "Direct Best Sellers HTML fetch đã hết thời gian chờ.");
        }
        throw directError("DIRECT_BEST_SELLERS_FETCH_FAILED", error instanceof Error
            ? `Direct Best Sellers HTML fetch thất bại: ${error.message}`
            : "Direct Best Sellers HTML fetch thất bại.");
    }
    if (!fetched.html.trim())
        throw directError("DIRECT_BEST_SELLERS_EMPTY_RESPONSE", "Amazon Best Sellers trả về HTML rỗng.");
    const remoteDocument = new DOMParser().parseFromString(fetched.html, "text/html");
    const parsePayload = { ...request, sourceUrl: fetched.effectiveUrl };
    let result = (0, page_parser_1.parseAmazonListingPage)(remoteDocument, parsePayload);
    if (!fetched.response.ok && result.pageContext.kind !== "robot-check" && result.pageContext.kind !== "access-denied") {
        throw directError("DIRECT_BEST_SELLERS_HTTP_ERROR", `Amazon Best Sellers trả về HTTP ${fetched.response.status}.`);
    }
    if (result.pageContext.kind !== "best-sellers-results")
        return result;
    if (result.pageContext.pagination.currentPage !== request.expectedPageNumber) {
        throw directError("BEST_SELLERS_PAGE_MISMATCH", `Amazon trả về Best Sellers page ${result.pageContext.pagination.currentPage} thay vì page ${request.expectedPageNumber}.`);
    }
    const warnings = [];
    const directGrid = findDirectGrid(remoteDocument, request.expectedPageNumber);
    let entries = [];
    let expectedRanks = [];
    if (directGrid) {
        entries = metadataEntries(directGrid.grid, request.expectedPageNumber);
        const targetCount = parseTargetCount(directGrid.grid, entries, result.pageContext);
        const range = (0, rank_policy_1.expectedBestSellersRankRange)(request.expectedPageNumber);
        expectedRanks = Array.from({ length: targetCount }, (_, index) => range.start + index);
        const renderedPairs = exactPairSet(result.products);
        const missingEntries = entries.filter((entry) => !renderedPairs.has(`${entry.rank}:${entry.asin}`));
        if (missingEntries.length) {
            const context = acpContext(remoteDocument, directGrid.grid, fetched.effectiveUrl);
            if (!context) {
                warnings.push(warning(request, "BEST_SELLERS_ACP_CONTEXT_MISSING", "Không tìm thấy ACP context để tải phần còn lại của Amazon Best Sellers.", {
                    missingRanks: missingEntries.map((entry) => entry.rank).join(","),
                }));
            }
            else {
                for (let start = 0; start < missingEntries.length; start += BEST_SELLERS_DIRECT_BATCH_SIZE) {
                    const batch = missingEntries.slice(start, start + BEST_SELLERS_DIRECT_BATCH_SIZE);
                    const batchHtml = await fetchAcpBatch(context, fetched.effectiveUrl, batch);
                    appendFragment(remoteDocument, directGrid.grid, batchHtml);
                    if (start + BEST_SELLERS_DIRECT_BATCH_SIZE < missingEntries.length)
                        await new Promise((resolve) => setTimeout(resolve, 120));
                }
            }
        }
    }
    else {
        warnings.push(warning(request, "BEST_SELLERS_METADATA_NOT_FOUND", "Không tìm thấy metadata Best Sellers dùng để xác minh Direct ACP.", {}));
    }
    result = (0, page_parser_1.parseAmazonListingPage)(remoteDocument, parsePayload);
    let loadedRanks = [...new Set(result.products
        .map((product) => product.occurrence.bestSellerRank)
        .filter((rank) => typeof rank === "number"))].sort((a, b) => a - b);
    let missingRanks = [];
    let validation = null;
    let hydrationComplete = false;
    if (entries.length && expectedRanks.length) {
        validation = validatePairs(entries, expectedRanks, result.products);
        missingRanks = [...new Set([
            ...validation.metadataMissingRanks,
            ...validation.metadataDuplicateRanks,
            ...validation.missingRanks,
            ...validation.duplicateRanks,
        ])].sort((a, b) => a - b);
        hydrationComplete = missingRanks.length === 0
            && validation.mismatches.length === 0
            && validation.duplicateAsins.length === 0
            && validation.unexpectedRanks.length === 0;
        // Persist only products whose rank/ASIN pair is confirmed by the page's
        // own data-client-recs-list metadata. A malformed/stale ACP response
        // therefore cannot silently poison the product index.
        result.products = result.products.filter((product) => {
            const pair = productPair(product);
            return Boolean(pair && validation.verifiedPairs.has(`${pair.rank}:${pair.asin}`));
        });
        loadedRanks = [...new Set(result.products
            .map((product) => product.occurrence.bestSellerRank)
            .filter((rank) => typeof rank === "number"))].sort((a, b) => a - b);
        if (!hydrationComplete) {
            warnings.push(warning(request, "BEST_SELLERS_RANK_ASIN_VALIDATION_FAILED", "Best Sellers trả về dữ liệu rank/ASIN chưa khớp hoàn toàn với metadata của Amazon.", compactPairIssues(validation)));
        }
    }
    else {
        const range = (0, rank_policy_1.expectedBestSellersRankRange)(request.expectedPageNumber);
        if (!expectedRanks.length && result.pageContext.pagination.nextPageUrl) {
            expectedRanks = Array.from({ length: rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE }, (_, index) => range.start + index);
        }
        missingRanks = expectedRanks.length ? expectedRanks.filter((rank) => !loadedRanks.includes(rank)) : [];
        // Without metadata we cannot prove that a visible rank belongs to the
        // expected ASIN, so mark the page partial even if the card count looks complete.
        hydrationComplete = false;
    }
    const acquisitionEnded = globalThis.performance?.now?.() ?? Date.now();
    result.stats.hydration = {
        status: hydrationComplete ? "complete" : "partial",
        reason: hydrationComplete ? "direct-acp-verified" : "direct-acp-partial",
        loadedCards: loadedRanks.length,
        targetCards: expectedRanks.length || loadedRanks.length,
        maxRank: loadedRanks.at(-1) ?? null,
        loadedRanks,
        missingRanks,
        expectedRankStart: expectedRanks[0] ?? null,
        expectedRankEnd: expectedRanks.at(-1) ?? null,
        durationMs: Math.max(0, Math.round((acquisitionEnded - acquisitionStarted) * 100) / 100),
    };
    result.warnings.push(...warnings);
    if (!hydrationComplete) {
        const missingText = missingRanks.map((rank) => `#${rank}`).join(", ");
        result.warnings.push(warning(request, "BEST_SELLERS_PARTIAL_LOAD", `Amazon Best Sellers Direct ACP mới xác minh ${loadedRanks.length}/${expectedRanks.length || rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE} sản phẩm.${missingText ? ` Thiếu/chưa khớp rank ${missingText}.` : ""}`, {
            loadedCards: loadedRanks.length,
            targetCards: expectedRanks.length || rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE,
            maxRank: loadedRanks.at(-1) ?? null,
            loadedRanks: loadedRanks.join(","),
            missingRanks: missingRanks.join(","),
            expectedRankStart: expectedRanks[0] ?? null,
            expectedRankEnd: expectedRanks.at(-1) ?? null,
            hydrationReason: "direct-acp-partial",
            ...(validation ? compactPairIssues(validation) : {}),
        }));
    }
    return result;
}
},
"shared/runtime/responses.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRuntimeSuccess = createRuntimeSuccess;
exports.createRuntimeFailure = createRuntimeFailure;
const contracts_1 = require("domain/contracts/index.js");
const utils_1 = require("shared/utils/index.js");
function createRuntimeSuccess(type, requestId, data) {
    return {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId,
        type,
        result: { ok: true, data },
        sentAt: (0, utils_1.nowIso)()
    };
}
function createRuntimeFailure(type, requestId, error) {
    return {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId,
        type,
        result: { ok: false, error },
        sentAt: (0, utils_1.nowIso)()
    };
}
},
"shared/runtime/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/runtime/responses.js"), exports);
},
"shared/validation/helpers.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationCollector = void 0;
exports.isRecord = isRecord;
exports.isIsoDateTime = isIsoDateTime;
exports.isAmazonUrl = isAmazonUrl;
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
class ValidationCollector {
    issues = [];
    add(path, code, message) {
        this.issues.push({ path, code, message });
    }
    requireRecord(value, path) {
        if (!isRecord(value)) {
            this.add(path, "invalid_type", "Expected an object");
            return null;
        }
        return value;
    }
    requireString(value, path, allowEmpty = false) {
        if (typeof value !== "string") {
            this.add(path, "invalid_type", "Expected a string");
            return null;
        }
        if (!allowEmpty && value.trim().length === 0) {
            this.add(path, "too_small", "String must not be empty");
            return null;
        }
        return value;
    }
    requireBoolean(value, path) {
        if (typeof value !== "boolean") {
            this.add(path, "invalid_type", "Expected a boolean");
            return null;
        }
        return value;
    }
    requireFiniteNumber(value, path) {
        if (typeof value !== "number" || !Number.isFinite(value)) {
            this.add(path, "invalid_type", "Expected a finite number");
            return null;
        }
        return value;
    }
    requireInteger(value, path, options = {}) {
        const parsed = this.requireFiniteNumber(value, path);
        if (parsed === null)
            return null;
        if (!Number.isInteger(parsed)) {
            this.add(path, "invalid_integer", "Expected an integer");
            return null;
        }
        if (options.min !== undefined && parsed < options.min) {
            this.add(path, "too_small", `Must be at least ${options.min}`);
        }
        if (options.max !== undefined && parsed > options.max) {
            this.add(path, "too_big", `Must be at most ${options.max}`);
        }
        return parsed;
    }
    requireArray(value, path) {
        if (!Array.isArray(value)) {
            this.add(path, "invalid_type", "Expected an array");
            return null;
        }
        return value;
    }
    requireEnum(value, allowed, path) {
        if (typeof value !== "string" || !allowed.includes(value)) {
            this.add(path, "invalid_enum", `Expected one of: ${allowed.join(", ")}`);
            return null;
        }
        return value;
    }
    rejectUnknownKeys(record, allowed, path = "$") {
        const allowedSet = new Set(allowed);
        for (const key of Object.keys(record)) {
            if (!allowedSet.has(key)) {
                this.add(path === "$" ? key : `${path}.${key}`, "unknown_key", "Unknown field");
            }
        }
    }
}
exports.ValidationCollector = ValidationCollector;
function isIsoDateTime(value) {
    return /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value));
}
function isAmazonUrl(value) {
    try {
        return /(?:^|\.)amazon\.com$/i.test(new URL(value).hostname);
    }
    catch {
        return false;
    }
}
},
"shared/validation/result.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContractValidationError = void 0;
exports.success = success;
exports.failure = failure;
exports.unwrapValidation = unwrapValidation;
class ContractValidationError extends Error {
    issues;
    constructor(message, issues) {
        super(message);
        this.name = "ContractValidationError";
        this.issues = issues;
    }
}
exports.ContractValidationError = ContractValidationError;
function success(value) {
    return { ok: true, value };
}
function failure(issues) {
    return { ok: false, issues };
}
function unwrapValidation(result, label) {
    if (result.ok)
        return result.value;
    throw new ContractValidationError(`${label} is invalid`, result.issues);
}
},
"shared/validation/contracts.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateFilterConfig = validateFilterConfig;
exports.validateScanJobConfig = validateScanJobConfig;
exports.validateParseAmazonSearchPageRequest = validateParseAmazonSearchPageRequest;
exports.validateAmazonSearchCardSnapshot = validateAmazonSearchCardSnapshot;
exports.validateRuntimeCommandRequest = validateRuntimeCommandRequest;
exports.parseRuntimeCommandRequest = parseRuntimeCommandRequest;
const contracts_1 = require("domain/contracts/index.js");
const helpers_1 = require("shared/validation/helpers.js");
const parsing_1 = require("shared/parsing/index.js");
const result_1 = require("shared/validation/result.js");
const includeModes = ["all", "only", "exclude"];
const missingBehaviors = ["include", "exclude"];
const runtimeCommandTypes = [
    "amazon/search-page/fetch-parse",
    "amazon/best-sellers-page/fetch-parse",
    "job/create",
    "job/get-active",
    "job/list-recent",
    "job/products/list",
    "job/pause",
    "job/resume",
    "job/stop",
    "job/retry-failed-pages",
    "job/clear-results",
    "result-filters/update",
    "selection/set"
];
function validateNullableRange(value, path, collector) {
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["min", "max"], path);
    const min = record.min;
    const max = record.max;
    if (min !== null)
        collector.requireFiniteNumber(min, `${path}.min`);
    if (max !== null)
        collector.requireFiniteNumber(max, `${path}.max`);
    if (typeof min === "number" && typeof max === "number" && min > max) {
        collector.add(`${path}.max`, "invalid_range", "max must be greater than or equal to min");
    }
}
function validateFilterConfigInto(value, path, collector) {
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, [
        "version",
        "text",
        "currentPrice",
        "rating",
        "reviewCount",
        "boughtMinimum",
        "pageNumber",
        "sponsored",
        "bestSeller",
        "amazonChoice",
        "missing"
    ], path);
    if (record.version !== 1)
        collector.add(`${path}.version`, "invalid_literal", "Expected version 1");
    const text = collector.requireRecord(record.text, `${path}.text`);
    if (text) {
        collector.rejectUnknownKeys(text, ["contains", "excludes", "categoryExcludes", "asinQuery"], `${path}.text`);
        for (const field of ["contains", "excludes", "categoryExcludes"]) {
            const items = collector.requireArray(text[field], `${path}.text.${field}`);
            items?.forEach((item, index) => collector.requireString(item, `${path}.text.${field}.${index}`, true));
        }
        collector.requireString(text.asinQuery, `${path}.text.asinQuery`, true);
    }
    validateNullableRange(record.currentPrice, `${path}.currentPrice`, collector);
    const currentPrice = collector.requireRecord(record.currentPrice, `${path}.currentPrice`);
    if (currentPrice && currentPrice.max === null) {
        collector.add(`${path}.currentPrice.max`, "required", "Current price max is required");
    }
    if (currentPrice && typeof currentPrice.min === "number" && currentPrice.min < 0) {
        collector.add(`${path}.currentPrice.min`, "out_of_range", "Current price min cannot be negative");
    }
    if (currentPrice && typeof currentPrice.max === "number" && currentPrice.max < 0) {
        collector.add(`${path}.currentPrice.max`, "out_of_range", "Current price max cannot be negative");
    }
    validateNullableRange(record.rating, `${path}.rating`, collector);
    validateNullableRange(record.reviewCount, `${path}.reviewCount`, collector);
    validateNullableRange(record.boughtMinimum, `${path}.boughtMinimum`, collector);
    validateNullableRange(record.pageNumber, `${path}.pageNumber`, collector);
    collector.requireEnum(record.sponsored, includeModes, `${path}.sponsored`);
    collector.requireEnum(record.bestSeller, includeModes, `${path}.bestSeller`);
    collector.requireEnum(record.amazonChoice, includeModes, `${path}.amazonChoice`);
    const missing = collector.requireRecord(record.missing, `${path}.missing`);
    if (missing) {
        const fields = ["currentPrice", "rating", "reviewCount", "boughtMinimum"];
        collector.rejectUnknownKeys(missing, fields, `${path}.missing`);
        fields.forEach((field) => collector.requireEnum(missing[field], missingBehaviors, `${path}.missing.${field}`));
    }
}
function validateFilterConfig(value) {
    const collector = new helpers_1.ValidationCollector();
    validateFilterConfigInto(value, "$", collector);
    return collector.issues.length ? (0, result_1.failure)(collector.issues) : (0, result_1.success)(value);
}
function validateScanJobConfigInto(value, path, collector) {
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["marketplace", "sourcePageType", "sourceUrl", "keyword", "sort", "pages", "maxProducts", "filters", "behavior"], path);
    if (record.marketplace !== "amazon-us") {
        collector.add(`${path}.marketplace`, "invalid_literal", "Expected amazon-us");
    }
    collector.requireEnum(record.sourcePageType, ["search", "best-sellers-department", "best-sellers-category"], `${path}.sourcePageType`);
    const sourceUrl = collector.requireString(record.sourceUrl, `${path}.sourceUrl`);
    if (sourceUrl && !(0, helpers_1.isAmazonUrl)(sourceUrl)) {
        collector.add(`${path}.sourceUrl`, "invalid_url", "URL must use amazon.com");
    }
    else if (sourceUrl) {
        const detectedSourceType = (0, parsing_1.detectAmazonSourcePageType)(sourceUrl);
        if (detectedSourceType === "unsupported") {
            collector.add(`${path}.sourceUrl`, "unsupported_url", "Expected Amazon Search or a department/category Best Sellers URL");
        }
        else if (record.sourcePageType !== detectedSourceType) {
            collector.add(`${path}.sourcePageType`, "mismatch", "sourcePageType must match sourceUrl");
        }
    }
    collector.requireString(record.keyword, `${path}.keyword`, true);
    const sort = collector.requireRecord(record.sort, `${path}.sort`);
    if (sort) {
        collector.rejectUnknownKeys(sort, ["code", "label"], `${path}.sort`);
        collector.requireString(sort.code, `${path}.sort.code`, true);
        collector.requireString(sort.label, `${path}.sort.label`);
    }
    const pages = collector.requireRecord(record.pages, `${path}.pages`);
    if (pages) {
        collector.rejectUnknownKeys(pages, ["startPage", "pagesToScan"], `${path}.pages`);
        collector.requireInteger(pages.startPage, `${path}.pages.startPage`, { min: 1, max: 400 });
        collector.requireInteger(pages.pagesToScan, `${path}.pages.pagesToScan`, { min: 1, max: 100 });
    }
    collector.requireInteger(record.maxProducts, `${path}.maxProducts`, { min: 1, max: 10_000 });
    validateFilterConfigInto(record.filters, `${path}.filters`, collector);
    const behavior = collector.requireRecord(record.behavior, `${path}.behavior`);
    if (behavior) {
        const fields = [
            "scanMode",
            "restoreInitialUrlAfterCompletion",
            "pageLoadTimeoutMs",
            "parseTimeoutMs",
            "stopOnRobotCheck",
            "stopOnAccessDenied",
            "retryPolicy"
        ];
        collector.rejectUnknownKeys(behavior, fields, `${path}.behavior`);
        if (behavior.scanMode !== "current-tab") {
            collector.add(`${path}.behavior.scanMode`, "invalid_literal", "Expected current-tab");
        }
        collector.requireBoolean(behavior.restoreInitialUrlAfterCompletion, `${path}.behavior.restoreInitialUrlAfterCompletion`);
        collector.requireInteger(behavior.pageLoadTimeoutMs, `${path}.behavior.pageLoadTimeoutMs`, {
            min: 1_000,
            max: 300_000
        });
        collector.requireInteger(behavior.parseTimeoutMs, `${path}.behavior.parseTimeoutMs`, {
            min: 1_000,
            max: 120_000
        });
        collector.requireBoolean(behavior.stopOnRobotCheck, `${path}.behavior.stopOnRobotCheck`);
        collector.requireBoolean(behavior.stopOnAccessDenied, `${path}.behavior.stopOnAccessDenied`);
        const retry = collector.requireRecord(behavior.retryPolicy, `${path}.behavior.retryPolicy`);
        if (retry) {
            collector.rejectUnknownKeys(retry, ["maxAttemptsPerPage", "initialBackoffMs", "maxBackoffMs"], `${path}.behavior.retryPolicy`);
            collector.requireInteger(retry.maxAttemptsPerPage, `${path}.behavior.retryPolicy.maxAttemptsPerPage`, { min: 1, max: 10 });
            const initial = collector.requireInteger(retry.initialBackoffMs, `${path}.behavior.retryPolicy.initialBackoffMs`, { min: 0, max: 120_000 });
            const max = collector.requireInteger(retry.maxBackoffMs, `${path}.behavior.retryPolicy.maxBackoffMs`, { min: 0, max: 600_000 });
            if (initial !== null && max !== null && initial > max) {
                collector.add(`${path}.behavior.retryPolicy.maxBackoffMs`, "invalid_range", "maxBackoffMs must be greater than or equal to initialBackoffMs");
            }
        }
    }
}
function validateScanJobConfig(value) {
    const collector = new helpers_1.ValidationCollector();
    validateScanJobConfigInto(value, "$", collector);
    return collector.issues.length ? (0, result_1.failure)(collector.issues) : (0, result_1.success)(value);
}
function validateParseAmazonSearchPageRequest(value) {
    const collector = new helpers_1.ValidationCollector();
    const record = collector.requireRecord(value, "$");
    if (record) {
        collector.rejectUnknownKeys(record, ["requestId", "jobId", "expectedPageNumber", "sourceUrl", "selectorVersion"]);
        collector.requireString(record.requestId, "requestId");
        collector.requireString(record.jobId, "jobId");
        collector.requireInteger(record.expectedPageNumber, "expectedPageNumber", { min: 1, max: 400 });
        const sourceUrl = collector.requireString(record.sourceUrl, "sourceUrl");
        if (sourceUrl && !(0, helpers_1.isAmazonUrl)(sourceUrl)) {
            collector.add("sourceUrl", "invalid_url", "URL must use amazon.com");
        }
        collector.requireString(record.selectorVersion, "selectorVersion");
    }
    return collector.issues.length
        ? (0, result_1.failure)(collector.issues)
        : (0, result_1.success)(value);
}
function validateMoney(value, path, collector) {
    if (value === null)
        return;
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["amount", "currency", "rawText", "unitLabel", "basisQuantity"], path);
    const amount = collector.requireFiniteNumber(record.amount, `${path}.amount`);
    if (amount !== null && amount < 0)
        collector.add(`${path}.amount`, "too_small", "Must be non-negative");
    if (record.currency !== "USD")
        collector.add(`${path}.currency`, "invalid_literal", "Expected USD");
    collector.requireString(record.rawText, `${path}.rawText`);
}
function validateAmazonSearchCardSnapshot(value) {
    const collector = new helpers_1.ValidationCollector();
    const record = collector.requireRecord(value, "$");
    if (record) {
        collector.rejectUnknownKeys(record, [
            "snapshotId", "jobId", "marketplace", "source", "productId", "asin", "sku", "title", "category",
            "canonicalUrl", "imageUrl", "pricing", "rating", "reviewCount", "bought", "badges",
            "occurrence", "selectorVersion", "warnings"
        ]);
        collector.requireString(record.snapshotId, "snapshotId");
        collector.requireString(record.jobId, "jobId");
        if (record.marketplace !== "amazon-us")
            collector.add("marketplace", "invalid_literal", "Expected amazon-us");
        if (record.source !== "Amazon")
            collector.add("source", "invalid_literal", "Expected Amazon");
        const asin = collector.requireString(record.asin, "asin");
        const sku = collector.requireString(record.sku, "sku");
        const productId = collector.requireString(record.productId, "productId");
        if (asin && !/^[A-Z0-9]{10}$/.test(asin))
            collector.add("asin", "invalid_asin", "Invalid ASIN");
        if (sku && sku !== asin)
            collector.add("sku", "mismatch", "sku must equal asin");
        if (asin && productId !== `amazon-us:${asin}`)
            collector.add("productId", "mismatch", "productId must match asin");
        collector.requireString(record.title, "title", true);
        collector.requireString(record.category, "category", true);
        const canonicalUrl = collector.requireString(record.canonicalUrl, "canonicalUrl");
        if (canonicalUrl && !(0, helpers_1.isAmazonUrl)(canonicalUrl))
            collector.add("canonicalUrl", "invalid_url", "URL must use amazon.com");
        collector.requireString(record.imageUrl, "imageUrl", true);
        const pricing = collector.requireRecord(record.pricing, "pricing");
        if (pricing) {
            collector.rejectUnknownKeys(pricing, ["current", "list", "unit"], "pricing");
            validateMoney(pricing.current, "pricing.current", collector);
            validateMoney(pricing.list, "pricing.list", collector);
            validateMoney(pricing.unit, "pricing.unit", collector);
        }
        if (record.rating !== null) {
            const rating = collector.requireFiniteNumber(record.rating, "rating");
            if (rating !== null && (rating < 0 || rating > 5))
                collector.add("rating", "out_of_range", "Rating must be 0-5");
        }
        if (record.reviewCount !== null)
            collector.requireInteger(record.reviewCount, "reviewCount", { min: 0 });
        collector.requireRecord(record.bought, "bought");
        collector.requireArray(record.badges, "badges");
        const occurrence = collector.requireRecord(record.occurrence, "occurrence");
        if (occurrence) {
            const occurrenceFields = [
                "occurrenceId", "jobId", "productId", "sourceUrl", "sourcePageType", "keyword", "sortCode",
                "sortLabel", "pageNumber", "visualPosition", "organicPosition", "isSponsored", "sponsoredText",
                "bestSellerRank", "bestSellerCategory", "categoryPath", "categoryNodeId", "departmentName",
                "departmentSlug", "scannedAt"
            ];
            collector.rejectUnknownKeys(occurrence, occurrenceFields, "occurrence");
            collector.requireString(occurrence.occurrenceId, "occurrence.occurrenceId");
            collector.requireString(occurrence.jobId, "occurrence.jobId");
            collector.requireString(occurrence.productId, "occurrence.productId");
            const occurrenceUrl = collector.requireString(occurrence.sourceUrl, "occurrence.sourceUrl");
            if (occurrenceUrl && !(0, helpers_1.isAmazonUrl)(occurrenceUrl))
                collector.add("occurrence.sourceUrl", "invalid_url", "URL must use amazon.com");
            collector.requireEnum(occurrence.sourcePageType, ["search", "best-sellers-department", "best-sellers-category"], "occurrence.sourcePageType");
            collector.requireString(occurrence.keyword, "occurrence.keyword", true);
            collector.requireString(occurrence.sortCode, "occurrence.sortCode", true);
            collector.requireString(occurrence.sortLabel, "occurrence.sortLabel", true);
            collector.requireInteger(occurrence.pageNumber, "occurrence.pageNumber", { min: 1, max: 400 });
            collector.requireInteger(occurrence.visualPosition, "occurrence.visualPosition", { min: 1 });
            if (occurrence.organicPosition !== null)
                collector.requireInteger(occurrence.organicPosition, "occurrence.organicPosition", { min: 1 });
            collector.requireBoolean(occurrence.isSponsored, "occurrence.isSponsored");
            collector.requireString(occurrence.sponsoredText, "occurrence.sponsoredText", true);
            if (occurrence.bestSellerRank !== null)
                collector.requireInteger(occurrence.bestSellerRank, "occurrence.bestSellerRank", { min: 1, max: 1000 });
            collector.requireString(occurrence.bestSellerCategory, "occurrence.bestSellerCategory", true);
            const categoryPath = collector.requireArray(occurrence.categoryPath, "occurrence.categoryPath");
            categoryPath?.forEach((item, index) => collector.requireString(item, `occurrence.categoryPath.${index}`));
            if (occurrence.categoryNodeId !== null)
                collector.requireString(occurrence.categoryNodeId, "occurrence.categoryNodeId");
            collector.requireString(occurrence.departmentName, "occurrence.departmentName", true);
            collector.requireString(occurrence.departmentSlug, "occurrence.departmentSlug", true);
            const scannedAt = collector.requireString(occurrence.scannedAt, "occurrence.scannedAt");
            if (scannedAt && !(0, helpers_1.isIsoDateTime)(scannedAt))
                collector.add("occurrence.scannedAt", "invalid_datetime", "Expected ISO date-time");
        }
        collector.requireString(record.selectorVersion, "selectorVersion");
        collector.requireArray(record.warnings, "warnings");
    }
    return collector.issues.length
        ? (0, result_1.failure)(collector.issues)
        : (0, result_1.success)(value);
}
function validateJobIdPayload(payload, collector) {
    const record = collector.requireRecord(payload, "payload");
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["jobId"], "payload");
    collector.requireString(record.jobId, "payload.jobId");
}
function validateRuntimePayload(type, payload, collector) {
    switch (type) {
        case "job/get-active": {
            const record = collector.requireRecord(payload, "payload");
            if (record)
                collector.rejectUnknownKeys(record, [], "payload");
            break;
        }
        case "amazon/search-page/fetch-parse":
        case "amazon/best-sellers-page/fetch-parse": {
            const result = validateParseAmazonSearchPageRequest(payload);
            if (!result.ok)
                result.issues.forEach((issue) => collector.add(`payload.${issue.path}`, issue.code, issue.message));
            break;
        }
        case "job/create": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["config", "sourceTabId"], "payload");
                validateScanJobConfigInto(record.config, "payload.config", collector);
                collector.requireInteger(record.sourceTabId, "payload.sourceTabId", { min: 0 });
            }
            break;
        }
        case "job/list-recent": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["limit"], "payload");
                collector.requireInteger(record.limit, "payload.limit", { min: 1, max: 100 });
            }
            break;
        }
        case "job/products/list":
        case "job/pause":
        case "job/resume":
        case "job/stop":
        case "job/retry-failed-pages":
        case "job/clear-results":
            validateJobIdPayload(payload, collector);
            break;
        case "result-filters/update": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["jobId", "filters"], "payload");
                collector.requireString(record.jobId, "payload.jobId");
                validateFilterConfigInto(record.filters, "payload.filters", collector);
            }
            break;
        }
        case "selection/set": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["jobId", "productIds", "selected"], "payload");
                collector.requireString(record.jobId, "payload.jobId");
                const ids = collector.requireArray(record.productIds, "payload.productIds");
                ids?.forEach((id, index) => {
                    const text = collector.requireString(id, `payload.productIds.${index}`);
                    if (text && !/^amazon-us:[A-Z0-9]{10}$/.test(text)) {
                        collector.add(`payload.productIds.${index}`, "invalid_product_id", "Invalid Amazon product ID");
                    }
                });
                collector.requireBoolean(record.selected, "payload.selected");
            }
            break;
        }
    }
}
function validateRuntimeCommandRequest(value) {
    const collector = new helpers_1.ValidationCollector();
    const record = collector.requireRecord(value, "$");
    if (record) {
        collector.rejectUnknownKeys(record, ["protocolVersion", "requestId", "type", "payload", "sentAt"]);
        if (record.protocolVersion !== contracts_1.RUNTIME_PROTOCOL_VERSION) {
            collector.add("protocolVersion", "invalid_literal", `Expected ${contracts_1.RUNTIME_PROTOCOL_VERSION}`);
        }
        collector.requireString(record.requestId, "requestId");
        const type = collector.requireEnum(record.type, runtimeCommandTypes, "type");
        const sentAt = collector.requireString(record.sentAt, "sentAt");
        if (sentAt && !(0, helpers_1.isIsoDateTime)(sentAt))
            collector.add("sentAt", "invalid_datetime", "Expected ISO date-time");
        if (type)
            validateRuntimePayload(type, record.payload, collector);
    }
    return collector.issues.length
        ? (0, result_1.failure)(collector.issues)
        : (0, result_1.success)(value);
}
function parseRuntimeCommandRequest(value) {
    return (0, result_1.unwrapValidation)(validateRuntimeCommandRequest(value), "Runtime request");
}
},
"shared/validation/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/validation/contracts.js"), exports);
__exportStar(require("shared/validation/helpers.js"), exports);
__exportStar(require("shared/validation/result.js"), exports);
},
"entrypoints/content/amazon/amazon-listing-entry.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const search_direct_1 = require("marketplaces/amazon/search/direct-acquisition.js");
const best_sellers_direct_1 = require("marketplaces/amazon/best-sellers/direct-acquisition.js");
const runtime_1 = require("shared/runtime/index.js");
const utils_1 = require("shared/utils/index.js");
const validation_1 = require("shared/validation/index.js");

function contentError(code, message, retryable, url = window.location.href) {
    return {
        code,
        message,
        userMessage: message,
        severity: "error",
        retryable,
        occurredAt: (0, utils_1.nowIso)(),
        url,
    };
}

function caughtToContentError(error, fallbackCode, fallbackMessage, url) {
    const code = typeof error?.code === "string" ? error.code : fallbackCode;
    const retryable = typeof error?.retryable === "boolean" ? error.retryable : true;
    const message = error instanceof Error ? error.message : fallbackMessage;
    return contentError(code, message, retryable, url);
}

async function handleRequest(request) {
    switch (request.type) {
        case "amazon/search-page/fetch-parse": {
            try {
                const result = await (0, search_direct_1.fetchParseAmazonSearchDirect)(request);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, result);
            }
            catch (error) {
                return (0, runtime_1.createRuntimeFailure)(request.type, request.requestId, caughtToContentError(error, "DIRECT_SEARCH_FETCH_FAILED", "Direct Search HTML fetch thất bại.", request.payload.sourceUrl));
            }
        }
        case "amazon/best-sellers-page/fetch-parse": {
            try {
                const result = await (0, best_sellers_direct_1.fetchParseAmazonBestSellersDirect)(request);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, result);
            }
            catch (error) {
                return (0, runtime_1.createRuntimeFailure)(request.type, request.requestId, caughtToContentError(error, "DIRECT_BEST_SELLERS_FETCH_FAILED", "Direct Best Sellers HTML/ACP fetch thất bại.", request.payload.sourceUrl));
            }
        }
        default:
            return null;
    }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    const validation = (0, validation_1.validateRuntimeCommandRequest)(message);
    if (!validation.ok)
        return false;
    const request = validation.value;
    if (request.type !== "amazon/search-page/fetch-parse" && request.type !== "amazon/best-sellers-page/fetch-parse")
        return false;
    void handleRequest(request)
        .then((response) => sendResponse(response))
        .catch((error) => {
        const messageText = error instanceof Error ? error.message : "Unknown parser error";
        sendResponse((0, runtime_1.createRuntimeFailure)(request.type, request.requestId, contentError("UNKNOWN_ERROR", `Không thể đọc trang Amazon: ${messageText}`, true)));
    });
    return true;
});
}
};
const __cache = Object.create(null);
function __require(id) {
  if (__cache[id]) return __cache[id].exports;
  const factory = __modules[id];
  if (!factory) throw new Error("Module not found: " + id);
  const module = { exports: {} };
  __cache[id] = module;
  factory(__require, module, module.exports);
  return module.exports;
}
__require("entrypoints/content/amazon/amazon-listing-entry.js");
})();
