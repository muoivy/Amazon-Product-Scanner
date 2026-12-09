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
