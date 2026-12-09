"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchParseAmazonBestSellersDirect = fetchParseAmazonBestSellersDirect;
const page_parser_1 = require("marketplaces/amazon/listing/page-parser.js");
const parsing_1 = require("shared/parsing/index.js");
const utils_1 = require("shared/utils/index.js");
const http_1 = require("marketplaces/amazon/direct/http.js");
const rank_policy_1 = require("marketplaces/amazon/best-sellers/rank-policy.js");

const BEST_SELLERS_DIRECT_BATCH_SIZE = 8;
const BEST_SELLERS_ACP_ATTEMPTS = 2;

function directError(code, message, retryable = true) {
    const error = new Error(message);
    error.code = code;
    error.retryable = retryable;
    return error;
}

function warning(request, code, userMessage, context = {}) {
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
        context,
    };
}

function parseMetadataRank(item) {
    const raw = item?.metadataMap?.["render.zg.rank"];
    const rank = Number.parseInt(String(raw ?? ""), 10);
    return Number.isInteger(rank) && rank >= 1 && rank <= 1000 ? rank : null;
}

function parseClientRecs(grid) {
    const raw = grid?.getAttribute("data-client-recs-list") ?? "";
    if (!raw.trim())
        return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}

function metadataEntries(grid, expectedPageNumber) {
    const range = (0, rank_policy_1.expectedBestSellersRankRange)(expectedPageNumber);
    return parseClientRecs(grid)
        .map((item, index) => ({
        item,
        index,
        rank: parseMetadataRank(item),
        asin: (0, parsing_1.normalizeAmazonAsin)(item?.id),
    }))
        .filter((entry) => entry.rank !== null
        && entry.asin
        && entry.rank >= range.start
        && entry.rank <= range.end);
}

function findDirectGrid(document, expectedPageNumber) {
    const range = (0, rank_policy_1.expectedBestSellersRankRange)(expectedPageNumber);
    const candidates = [...document.querySelectorAll(".p13n-desktop-grid[data-client-recs-list]")]
        .map((grid) => {
        const items = parseClientRecs(grid);
        const matching = items.filter((item) => {
            const rank = parseMetadataRank(item);
            return rank !== null && rank >= range.start && rank <= range.end;
        }).length;
        return { grid, items, matching };
    })
        .filter((candidate) => candidate.items.length > 0)
        .sort((left, right) => right.matching - left.matching || right.items.length - left.items.length);
    return candidates[0] ?? null;
}

function parseTargetCount(grid, entries, pageContext) {
    const rawOffset = Number.parseInt(grid?.getAttribute("data-offset") ?? "", 10);
    if (Number.isInteger(rawOffset) && rawOffset >= 1 && rawOffset <= rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE)
        return rawOffset;
    if (pageContext.pagination.nextPageUrl)
        return rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE;
    return Math.min(rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE, entries.length);
}

function acpContext(document, grid, pageUrl) {
    const container = grid.closest("[data-acp-path][data-acp-params]")
        ?? document.querySelector('[data-card-metrics-id*="p13n-zg-list-grid" i][data-acp-path][data-acp-params]');
    const path = container?.getAttribute("data-acp-path") ?? "";
    const params = container?.getAttribute("data-acp-params") ?? "";
    const stamp = container?.getAttribute("data-acp-stamp") ?? "";
    const flowClosureId = document.querySelector('meta[name="flow-closure-id"]')?.getAttribute("content") ?? "";
    if (!path || !params || !stamp)
        return null;
    let endpoint;
    try {
        const base = new URL(path, pageUrl);
        base.pathname = `${base.pathname.replace(/\/?$/, "/")}nextPage`;
        base.search = "";
        base.searchParams.set("page-type", "zeitgeist");
        base.searchParams.set("stamp", stamp);
        endpoint = base.toString();
        (0, http_1.assertAmazonUsUrl)(endpoint);
    }
    catch {
        return null;
    }
    return {
        endpoint,
        params,
        flowClosureId,
        faceoutkataname: grid.getAttribute("data-faceoutkataname") || "GeneralFaceout",
        reftagprefix: grid.getAttribute("data-reftag") || "",
        linkparameters: grid.getAttribute("data-linkparameters") || "",
    };
}

function appendFragment(document, grid, html) {
    const fragmentDocument = new DOMParser().parseFromString(html, "text/html");
    const lists = [...fragmentDocument.body.querySelectorAll("ol.p13n-gridRow, ol.a-ordered-list")];
    let appended = 0;
    for (const list of lists) {
        if (!list.querySelector(".zg-bdg-text, [class*='zg-bdg-text']"))
            continue;
        const wrapper = document.createElement("div");
        wrapper.setAttribute("data-aps-acp-fragment", "true");
        wrapper.appendChild(document.importNode(list, true));
        grid.appendChild(wrapper);
        appended += 1;
    }
    return appended;
}

function retryableAcpStatus(status) {
    return status === 408 || status === 425 || status === 429 || status >= 500;
}

async function fetchAcpBatch(context, pageUrl, batch) {
    const payload = {
        faceoutkataname: context.faceoutkataname,
        ids: batch.map((entry) => JSON.stringify(entry.item)),
        indexes: batch.map((entry) => entry.index),
        linkparameters: context.linkparameters,
        offset: String(batch[0]?.index ?? 0),
        reftagprefix: context.reftagprefix,
    };
    const headers = {
        Accept: "text/html, application/json",
        "Content-Type": "application/json",
        "X-Amz-Acp-Params": context.params,
        "X-Amz-Amabot-Click-Attributes": "disable",
        "X-Requested-With": "XMLHttpRequest",
    };
    if (context.flowClosureId)
        headers["X-Amzn-Flow-Closure-Id"] = context.flowClosureId;
    let lastError = null;
    for (let attempt = 1; attempt <= BEST_SELLERS_ACP_ATTEMPTS; attempt += 1) {
        try {
            const fetched = await (0, http_1.fetchAmazonHtml)(context.endpoint, {
                method: "POST",
                timeoutMs: 35_000,
                referrer: pageUrl,
                headers,
                body: JSON.stringify(payload),
            });
            if (!fetched.response.ok) {
                const error = directError("DIRECT_BEST_SELLERS_ACP_HTTP_ERROR", `Amazon Best Sellers ACP trả về HTTP ${fetched.response.status}.`);
                error.httpStatus = fetched.response.status;
                throw error;
            }
            if (!fetched.html.trim())
                throw directError("DIRECT_BEST_SELLERS_ACP_EMPTY_RESPONSE", "Amazon Best Sellers ACP trả về HTML rỗng.");
            return fetched.html;
        }
        catch (error) {
            lastError = error;
            const status = Number(error?.httpStatus ?? 0);
            const retryable = error instanceof Error && error.name === "AbortError"
                || retryableAcpStatus(status)
                || error?.code === "DIRECT_BEST_SELLERS_ACP_EMPTY_RESPONSE";
            if (!retryable || attempt >= BEST_SELLERS_ACP_ATTEMPTS)
                break;
            await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
        }
    }
    if (lastError instanceof Error && lastError.name === "AbortError") {
        throw directError("DIRECT_BEST_SELLERS_ACP_TIMEOUT", "Amazon Best Sellers ACP đã hết thời gian chờ.");
    }
    throw lastError instanceof Error
        ? lastError
        : directError("DIRECT_BEST_SELLERS_ACP_FAILED", "Không thể tải batch Amazon Best Sellers ACP.");
}

function productPair(product) {
    const rank = product?.occurrence?.bestSellerRank;
    const asin = (0, parsing_1.normalizeAmazonAsin)(product?.asin);
    return typeof rank === "number" && asin ? { rank, asin } : null;
}

function exactPairSet(products) {
    const set = new Set();
    for (const product of products) {
        const pair = productPair(product);
        if (pair)
            set.add(`${pair.rank}:${pair.asin}`);
    }
    return set;
}

function validatePairs(entries, expectedRanks, products) {
    const expectedByRank = new Map();
    const metadataDuplicateRanks = new Set();
    for (const entry of entries) {
        const previous = expectedByRank.get(entry.rank);
        if (previous && previous !== entry.asin)
            metadataDuplicateRanks.add(entry.rank);
        else if (!previous)
            expectedByRank.set(entry.rank, entry.asin);
    }
    const metadataMissingRanks = expectedRanks.filter((rank) => !expectedByRank.has(rank));
    const actualByRank = new Map();
    const actualRanksByAsin = new Map();
    for (const product of products) {
        const pair = productPair(product);
        if (!pair)
            continue;
        if (!actualByRank.has(pair.rank))
            actualByRank.set(pair.rank, new Set());
        actualByRank.get(pair.rank).add(pair.asin);
        if (!actualRanksByAsin.has(pair.asin))
            actualRanksByAsin.set(pair.asin, new Set());
        actualRanksByAsin.get(pair.asin).add(pair.rank);
    }
    const missingRanks = [];
    const mismatches = [];
    const duplicateRanks = [];
    const duplicateAsins = [];
    const verifiedPairs = new Set();
    for (const rank of expectedRanks) {
        const expectedAsin = expectedByRank.get(rank);
        const actualAsins = actualByRank.get(rank) ?? new Set();
        if (!expectedAsin) {
            missingRanks.push(rank);
            continue;
        }
        if (!actualAsins.has(expectedAsin)) {
            missingRanks.push(rank);
            mismatches.push({ rank, expectedAsin, actualAsins: [...actualAsins] });
            continue;
        }
        verifiedPairs.add(`${rank}:${expectedAsin}`);
        if (actualAsins.size > 1)
            duplicateRanks.push(rank);
    }
    for (const [asin, ranks] of actualRanksByAsin) {
        if (ranks.size > 1)
            duplicateAsins.push({ asin, ranks: [...ranks].sort((a, b) => a - b) });
    }
    const unexpectedRanks = [...actualByRank.keys()].filter((rank) => !expectedRanks.includes(rank)).sort((a, b) => a - b);
    return {
        expectedByRank,
        metadataMissingRanks,
        metadataDuplicateRanks: [...metadataDuplicateRanks].sort((a, b) => a - b),
        missingRanks: [...new Set(missingRanks)].sort((a, b) => a - b),
        mismatches,
        duplicateRanks: [...new Set(duplicateRanks)].sort((a, b) => a - b),
        duplicateAsins,
        unexpectedRanks,
        verifiedPairs,
    };
}

function compactPairIssues(validation) {
    return {
        metadataMissingRanks: validation.metadataMissingRanks.join(","),
        metadataDuplicateRanks: validation.metadataDuplicateRanks.join(","),
        mismatches: validation.mismatches.map((item) => `${item.rank}:${item.expectedAsin}->${item.actualAsins.join("|") || "missing"}`).join(","),
        duplicateRanks: validation.duplicateRanks.join(","),
        duplicateAsins: validation.duplicateAsins.map((item) => `${item.asin}:${item.ranks.join("|")}`).join(","),
        unexpectedRanks: validation.unexpectedRanks.join(","),
    };
}

async function fetchParseAmazonBestSellersDirect(typedRequest) {
    const request = typedRequest.payload;
    const acquisitionStarted = globalThis.performance?.now?.() ?? Date.now();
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
            throw directError("DIRECT_BEST_SELLERS_FETCH_TIMEOUT", "Direct Best Sellers HTML fetch đã hết thời gian chờ.");
        }
        throw directError("DIRECT_BEST_SELLERS_FETCH_FAILED", error instanceof Error
            ? `Direct Best Sellers HTML fetch thất bại: ${error.message}`
            : "Direct Best Sellers HTML fetch thất bại.");
    }
    if (!fetched.html.trim())
        throw directError("DIRECT_BEST_SELLERS_EMPTY_RESPONSE", "Amazon Best Sellers trả về HTML rỗng.");
    const remoteDocument = new DOMParser().parseFromString(fetched.html, "text/html");
    const parsePayload = { ...request, sourceUrl: fetched.effectiveUrl };
    let result = (0, page_parser_1.parseAmazonListingPage)(remoteDocument, parsePayload);
    if (!fetched.response.ok && result.pageContext.kind !== "robot-check" && result.pageContext.kind !== "access-denied") {
        throw directError("DIRECT_BEST_SELLERS_HTTP_ERROR", `Amazon Best Sellers trả về HTTP ${fetched.response.status}.`);
    }
    if (result.pageContext.kind !== "best-sellers-results")
        return result;
    if (result.pageContext.pagination.currentPage !== request.expectedPageNumber) {
        throw directError("BEST_SELLERS_PAGE_MISMATCH", `Amazon trả về Best Sellers page ${result.pageContext.pagination.currentPage} thay vì page ${request.expectedPageNumber}.`);
    }
    const warnings = [];
    const directGrid = findDirectGrid(remoteDocument, request.expectedPageNumber);
    let entries = [];
    let expectedRanks = [];
    if (directGrid) {
        entries = metadataEntries(directGrid.grid, request.expectedPageNumber);
        const targetCount = parseTargetCount(directGrid.grid, entries, result.pageContext);
        const range = (0, rank_policy_1.expectedBestSellersRankRange)(request.expectedPageNumber);
        expectedRanks = Array.from({ length: targetCount }, (_, index) => range.start + index);
        const renderedPairs = exactPairSet(result.products);
        const missingEntries = entries.filter((entry) => !renderedPairs.has(`${entry.rank}:${entry.asin}`));
        if (missingEntries.length) {
            const context = acpContext(remoteDocument, directGrid.grid, fetched.effectiveUrl);
            if (!context) {
                warnings.push(warning(request, "BEST_SELLERS_ACP_CONTEXT_MISSING", "Không tìm thấy ACP context để tải phần còn lại của Amazon Best Sellers.", {
                    missingRanks: missingEntries.map((entry) => entry.rank).join(","),
                }));
            }
            else {
                for (let start = 0; start < missingEntries.length; start += BEST_SELLERS_DIRECT_BATCH_SIZE) {
                    const batch = missingEntries.slice(start, start + BEST_SELLERS_DIRECT_BATCH_SIZE);
                    const batchHtml = await fetchAcpBatch(context, fetched.effectiveUrl, batch);
                    appendFragment(remoteDocument, directGrid.grid, batchHtml);
                    if (start + BEST_SELLERS_DIRECT_BATCH_SIZE < missingEntries.length)
                        await new Promise((resolve) => setTimeout(resolve, 120));
                }
            }
        }
    }
    else {
        warnings.push(warning(request, "BEST_SELLERS_METADATA_NOT_FOUND", "Không tìm thấy metadata Best Sellers dùng để xác minh Direct ACP.", {}));
    }
    result = (0, page_parser_1.parseAmazonListingPage)(remoteDocument, parsePayload);
    let loadedRanks = [...new Set(result.products
        .map((product) => product.occurrence.bestSellerRank)
        .filter((rank) => typeof rank === "number"))].sort((a, b) => a - b);
    let missingRanks = [];
    let validation = null;
    let hydrationComplete = false;
    if (entries.length && expectedRanks.length) {
        validation = validatePairs(entries, expectedRanks, result.products);
        missingRanks = [...new Set([
            ...validation.metadataMissingRanks,
            ...validation.metadataDuplicateRanks,
            ...validation.missingRanks,
            ...validation.duplicateRanks,
        ])].sort((a, b) => a - b);
        hydrationComplete = missingRanks.length === 0
            && validation.mismatches.length === 0
            && validation.duplicateAsins.length === 0
            && validation.unexpectedRanks.length === 0;
        // Persist only products whose rank/ASIN pair is confirmed by the page's
        // own data-client-recs-list metadata. A malformed/stale ACP response
        // therefore cannot silently poison the product index.
        result.products = result.products.filter((product) => {
            const pair = productPair(product);
            return Boolean(pair && validation.verifiedPairs.has(`${pair.rank}:${pair.asin}`));
        });
        loadedRanks = [...new Set(result.products
            .map((product) => product.occurrence.bestSellerRank)
            .filter((rank) => typeof rank === "number"))].sort((a, b) => a - b);
        if (!hydrationComplete) {
            warnings.push(warning(request, "BEST_SELLERS_RANK_ASIN_VALIDATION_FAILED", "Best Sellers trả về dữ liệu rank/ASIN chưa khớp hoàn toàn với metadata của Amazon.", compactPairIssues(validation)));
        }
    }
    else {
        const range = (0, rank_policy_1.expectedBestSellersRankRange)(request.expectedPageNumber);
        if (!expectedRanks.length && result.pageContext.pagination.nextPageUrl) {
            expectedRanks = Array.from({ length: rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE }, (_, index) => range.start + index);
        }
        missingRanks = expectedRanks.length ? expectedRanks.filter((rank) => !loadedRanks.includes(rank)) : [];
        // Without metadata we cannot prove that a visible rank belongs to the
        // expected ASIN, so mark the page partial even if the card count looks complete.
        hydrationComplete = false;
    }
    const acquisitionEnded = globalThis.performance?.now?.() ?? Date.now();
    result.stats.hydration = {
        status: hydrationComplete ? "complete" : "partial",
        reason: hydrationComplete ? "direct-acp-verified" : "direct-acp-partial",
        loadedCards: loadedRanks.length,
        targetCards: expectedRanks.length || loadedRanks.length,
        maxRank: loadedRanks.at(-1) ?? null,
        loadedRanks,
        missingRanks,
        expectedRankStart: expectedRanks[0] ?? null,
        expectedRankEnd: expectedRanks.at(-1) ?? null,
        durationMs: Math.max(0, Math.round((acquisitionEnded - acquisitionStarted) * 100) / 100),
    };
    result.warnings.push(...warnings);
    if (!hydrationComplete) {
        const missingText = missingRanks.map((rank) => `#${rank}`).join(", ");
        result.warnings.push(warning(request, "BEST_SELLERS_PARTIAL_LOAD", `Amazon Best Sellers Direct ACP mới xác minh ${loadedRanks.length}/${expectedRanks.length || rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE} sản phẩm.${missingText ? ` Thiếu/chưa khớp rank ${missingText}.` : ""}`, {
            loadedCards: loadedRanks.length,
            targetCards: expectedRanks.length || rank_policy_1.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE,
            maxRank: loadedRanks.at(-1) ?? null,
            loadedRanks: loadedRanks.join(","),
            missingRanks: missingRanks.join(","),
            expectedRankStart: expectedRanks[0] ?? null,
            expectedRankEnd: expectedRanks.at(-1) ?? null,
            hydrationReason: "direct-acp-partial",
            ...(validation ? compactPairIssues(validation) : {}),
        }));
    }
    return result;
}
