"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBoundAmazonTab = getBoundAmazonTab;
exports.getActiveBoundAmazonTab = getActiveBoundAmazonTab;
exports.fetchParseSearchPage = fetchParseSearchPage;
exports.fetchParseBestSellersPage = fetchParseBestSellersPage;
const contracts_1 = require("domain/contracts/index.js");
const runtime_1 = require("shared/runtime/index.js");
const utils_1 = require("shared/utils/index.js");

function error(code, message, retryable) {
    return {
        code,
        message,
        userMessage: message,
        severity: "error",
        retryable,
        occurredAt: (0, utils_1.nowIso)(),
    };
}

function isAmazonUrl(value) {
    if (!value)
        return false;
    try {
        return new URL(value).hostname.toLowerCase() === "www.amazon.com";
    }
    catch {
        return false;
    }
}

/**
 * Search and Best Sellers use direct same-origin HTML acquisition inside the
 * bound Amazon content script. The source tab only needs to stay open while a
 * job runs; it does not need to stay active and is never navigated by the scan.
 */
async function getBoundAmazonTab(tabId) {
    let tab;
    try {
        tab = await chrome.tabs.get(tabId);
    }
    catch {
        throw error("TAB_NOT_FOUND", "Tab Amazon dùng để quét đã bị đóng.", true);
    }
    if (typeof tab.id !== "number" || !isAmazonUrl(tab.url)) {
        throw error("TAB_NOT_FOUND", "Tab được chọn không còn là trang Amazon hợp lệ.", true);
    }
    return tab;
}

/** The job must be created from the Amazon tab currently visible to the user. */
async function getActiveBoundAmazonTab(tabId) {
    const tab = await getBoundAmazonTab(tabId);
    if (tab.active !== true) {
        throw error("TAB_NOT_ACTIVE", "Tab Amazon nguồn không còn là tab hiện tại. Hãy quay lại tab đó rồi tạo scan job.", true);
    }
    return tab;
}

function isContentResponse(value, expectedType) {
    if (typeof value !== "object" || value === null)
        return false;
    const record = value;
    return record.protocolVersion === contracts_1.RUNTIME_PROTOCOL_VERSION && record.type === expectedType;
}

async function sendDirectParseRequest(tabId, type, requestPayload, failureCode, invalidMessage, connectionMessage) {
    const request = {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId: requestPayload.requestId,
        type,
        payload: requestPayload,
        sentAt: (0, utils_1.nowIso)(),
    };
    try {
        const response = await chrome.tabs.sendMessage(tabId, request);
        if (!isContentResponse(response, type)) {
            return (0, runtime_1.createRuntimeFailure)(type, request.requestId, error("VALIDATION_FAILED", invalidMessage, true)).result;
        }
        return response.result;
    }
    catch (caught) {
        return {
            ok: false,
            error: error(failureCode, caught instanceof Error
                ? `${connectionMessage}: ${caught.message}`
                : connectionMessage, true),
        };
    }
}

async function fetchParseSearchPage(tabId, requestPayload) {
    return sendDirectParseRequest(tabId, "amazon/search-page/fetch-parse", requestPayload, "DIRECT_SEARCH_FETCH_FAILED", "Direct Search parser trả về dữ liệu không hợp lệ.", "Không kết nối được Direct Search parser");
}

async function fetchParseBestSellersPage(tabId, requestPayload) {
    return sendDirectParseRequest(tabId, "amazon/best-sellers-page/fetch-parse", requestPayload, "DIRECT_BEST_SELLERS_FETCH_FAILED", "Direct Best Sellers parser trả về dữ liệu không hợp lệ.", "Không kết nối được Direct Best Sellers parser");
}
