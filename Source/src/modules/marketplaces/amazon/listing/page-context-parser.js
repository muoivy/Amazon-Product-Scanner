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
