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
