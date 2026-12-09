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
