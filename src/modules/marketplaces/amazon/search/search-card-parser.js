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
