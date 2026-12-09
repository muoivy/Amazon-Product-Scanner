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
