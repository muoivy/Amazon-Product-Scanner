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
