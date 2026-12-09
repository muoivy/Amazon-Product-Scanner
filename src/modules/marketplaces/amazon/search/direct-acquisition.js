"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchParseAmazonSearchDirect = fetchParseAmazonSearchDirect;
const page_parser_1 = require("marketplaces/amazon/listing/page-parser.js");
const http_1 = require("marketplaces/amazon/direct/http.js");

function directError(code, message, retryable = true) {
    const error = new Error(message);
    error.code = code;
    error.retryable = retryable;
    return error;
}

async function fetchParseAmazonSearchDirect(typedRequest) {
    const request = typedRequest.payload;
    let fetched;
    try {
        fetched = await (0, http_1.fetchAmazonHtml)(request.sourceUrl, {
            timeoutMs: 45_000,
            headers: {
                Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
        });
    }
    catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            throw directError("DIRECT_SEARCH_FETCH_TIMEOUT", "Direct Search HTML fetch đã hết thời gian chờ.");
        }
        throw directError("DIRECT_SEARCH_FETCH_FAILED", error instanceof Error
            ? `Direct Search HTML fetch thất bại: ${error.message}`
            : "Direct Search HTML fetch thất bại.");
    }
    if (!fetched.html.trim()) {
        throw directError("DIRECT_SEARCH_EMPTY_RESPONSE", "Amazon Search trả về HTML rỗng.");
    }
    const remoteDocument = new DOMParser().parseFromString(fetched.html, "text/html");
    const parsePayload = { ...request, sourceUrl: fetched.effectiveUrl };
    const result = (0, page_parser_1.parseAmazonListingPage)(remoteDocument, parsePayload);
    if (!fetched.response.ok && result.pageContext.kind !== "robot-check" && result.pageContext.kind !== "access-denied") {
        throw directError("DIRECT_SEARCH_HTTP_ERROR", `Amazon Search trả về HTTP ${fetched.response.status}.`);
    }
    if (result.pageContext.kind === "search-results" || result.pageContext.kind === "search-empty") {
        const actualPage = result.pageContext.pagination.currentPage;
        if (actualPage !== request.expectedPageNumber) {
            throw directError("SEARCH_PAGE_MISMATCH", `Amazon trả về page ${actualPage} thay vì page ${request.expectedPageNumber}.`);
        }
    }
    return result;
}
