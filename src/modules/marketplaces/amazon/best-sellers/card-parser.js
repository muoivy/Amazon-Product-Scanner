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
