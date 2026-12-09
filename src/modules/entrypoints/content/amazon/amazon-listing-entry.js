"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const search_direct_1 = require("marketplaces/amazon/search/direct-acquisition.js");
const best_sellers_direct_1 = require("marketplaces/amazon/best-sellers/direct-acquisition.js");
const runtime_1 = require("shared/runtime/index.js");
const utils_1 = require("shared/utils/index.js");
const validation_1 = require("shared/validation/index.js");

function contentError(code, message, retryable, url = window.location.href) {
    return {
        code,
        message,
        userMessage: message,
        severity: "error",
        retryable,
        occurredAt: (0, utils_1.nowIso)(),
        url,
    };
}

function caughtToContentError(error, fallbackCode, fallbackMessage, url) {
    const code = typeof error?.code === "string" ? error.code : fallbackCode;
    const retryable = typeof error?.retryable === "boolean" ? error.retryable : true;
    const message = error instanceof Error ? error.message : fallbackMessage;
    return contentError(code, message, retryable, url);
}

async function handleRequest(request) {
    switch (request.type) {
        case "amazon/search-page/fetch-parse": {
            try {
                const result = await (0, search_direct_1.fetchParseAmazonSearchDirect)(request);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, result);
            }
            catch (error) {
                return (0, runtime_1.createRuntimeFailure)(request.type, request.requestId, caughtToContentError(error, "DIRECT_SEARCH_FETCH_FAILED", "Direct Search HTML fetch thất bại.", request.payload.sourceUrl));
            }
        }
        case "amazon/best-sellers-page/fetch-parse": {
            try {
                const result = await (0, best_sellers_direct_1.fetchParseAmazonBestSellersDirect)(request);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, result);
            }
            catch (error) {
                return (0, runtime_1.createRuntimeFailure)(request.type, request.requestId, caughtToContentError(error, "DIRECT_BEST_SELLERS_FETCH_FAILED", "Direct Best Sellers HTML/ACP fetch thất bại.", request.payload.sourceUrl));
            }
        }
        default:
            return null;
    }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    const validation = (0, validation_1.validateRuntimeCommandRequest)(message);
    if (!validation.ok)
        return false;
    const request = validation.value;
    if (request.type !== "amazon/search-page/fetch-parse" && request.type !== "amazon/best-sellers-page/fetch-parse")
        return false;
    void handleRequest(request)
        .then((response) => sendResponse(response))
        .catch((error) => {
        const messageText = error instanceof Error ? error.message : "Unknown parser error";
        sendResponse((0, runtime_1.createRuntimeFailure)(request.type, request.requestId, contentError("UNKNOWN_ERROR", `Không thể đọc trang Amazon: ${messageText}`, true)));
    });
    return true;
});
