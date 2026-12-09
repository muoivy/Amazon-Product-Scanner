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
