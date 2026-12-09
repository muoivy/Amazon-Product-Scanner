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
