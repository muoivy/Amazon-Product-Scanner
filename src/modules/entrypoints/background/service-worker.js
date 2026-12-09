"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const contracts_1 = require("domain/contracts/index.js");
const services_1 = require("domain/services/index.js");
const selectors_1 = require("marketplaces/amazon/listing/selectors.js");
const parsing_1 = require("shared/parsing/index.js");
const runtime_1 = require("shared/runtime/index.js");
const utils_1 = require("shared/utils/index.js");
const validation_1 = require("shared/validation/index.js");
const chrome_1 = require("infrastructure/chrome/index.js");
const storage_1 = require("infrastructure/storage/index.js");
const i18n_1 = require("shared/i18n/index.js");
const runningJobs = new Set();
async function configureSidePanel() {
    try {
        await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    }
    catch (error) {
        console.error("Unable to configure Amazon Product Scanner Side Panel", error);
    }
}
async function configureActionTitle() {
    const stored = await chrome.storage.local.get(i18n_1.LOCALE_STORAGE_KEY);
    const locale = typeof stored[i18n_1.LOCALE_STORAGE_KEY] === "string"
        ? (0, i18n_1.normalizeLocale)(stored[i18n_1.LOCALE_STORAGE_KEY])
        : (0, i18n_1.detectBrowserLocale)(chrome.i18n.getUILanguage());
    await chrome.action.setTitle({ title: (0, i18n_1.translate)(locale, "action.openExtension") });
}
chrome.runtime.onInstalled.addListener(() => {
    console.info(`Amazon Product Scanner v${chrome.runtime.getManifest().version} installed`);
    void configureSidePanel();
    void configureActionTitle();
    void (0, storage_1.cleanupLegacyLocalState)().catch((error) => console.warn("Legacy settings cleanup failed", error));
});
chrome.runtime.onStartup.addListener(() => {
    void configureSidePanel();
    void configureActionTitle();
});
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes[i18n_1.LOCALE_STORAGE_KEY])
        void configureActionTitle();
});
void configureSidePanel();
void configureActionTitle();
function appError(code, userMessage, retryable, extra = {}) {
    const base = {
        code,
        message: userMessage,
        userMessage,
        severity: code === "ROBOT_CHECK_DETECTED" || code === "ACCESS_DENIED_DETECTED" ? "fatal" : "error",
        retryable,
        occurredAt: (0, utils_1.nowIso)(),
    };
    return { ...base, ...extra };
}
async function withTimeout(promise, timeoutMs, timeoutError) {
    let timer = null;
    try {
        return await Promise.race([
            promise,
            new Promise((_resolve, reject) => {
                timer = setTimeout(() => reject(timeoutError), timeoutMs);
            }),
        ]);
    }
    finally {
        if (timer !== null)
            clearTimeout(timer);
    }
}
function findPageRecord(job, pageNumber) {
    const record = job.pageRecords.find((item) => item.pageNumber === pageNumber);
    if (!record)
        throw appError("JOB_STATE_CONFLICT", `Không tìm thấy page record ${pageNumber}.`, false, { jobId: job.id });
    return record;
}
function updatePageRecord(job, pageNumber, updater) {
    return {
        ...job,
        pageRecords: job.pageRecords.map((record) => record.pageNumber === pageNumber ? updater(record) : record),
        updatedAt: (0, utils_1.nowIso)(),
    };
}
async function listEligibleProductsByJob(jobId) {
    return (0, storage_1.listProductsByJob)(jobId);
}
async function recomputeCounters(job) {
    const products = await listEligibleProductsByJob(job.id);
    const eligibleIds = new Set(products.map((product) => product.productId));
    const passed = (await (0, storage_1.listPassedProductIds)(job.id)).filter((productId) => eligibleIds.has(productId));
    const selected = (await (0, storage_1.listSelectedProductIds)(job.id)).filter((productId) => eligibleIds.has(productId));
    return {
        ...job,
        counters: {
            ...job.counters,
            pagesCompleted: job.pageRecords.filter((item) => item.status === "completed").length,
            pagesFailed: job.pageRecords.filter((item) => item.status === "failed" || item.status === "blocked").length,
            pagesPartial: job.pageRecords.filter((item) => item.status === "partial").length,
            cardsFound: job.pageRecords.reduce((sum, item) => sum + item.cardsFound, 0),
            snapshotsParsed: job.pageRecords.reduce((sum, item) => sum + item.productsParsed, 0),
            acceptedSnapshots: job.pageRecords.reduce((sum, item) => sum + item.productsAccepted, 0),
            rejectedSnapshots: job.pageRecords.reduce((sum, item) => sum + item.productsRejected, 0),
            skippedByProductLimit: job.pageRecords.reduce((sum, item) => sum + item.productsSkippedByLimit, 0),
            uniqueProducts: products.length,
            passedProducts: passed.length,
            selectedProducts: selected.length,
            sponsoredProducts: products.filter((item) => item.hasSponsoredOccurrence).length,
            bestSellerProducts: products.filter((item) => item.isBestSeller).length,
        },
        updatedAt: (0, utils_1.nowIso)(),
    };
}
async function evaluateJobProducts(job) {
    const products = await listEligibleProductsByJob(job.id);
    const evaluations = (0, services_1.evaluateProducts)(products, job.resultFilters);
    await (0, storage_1.putFilterEvaluations)(job.id, evaluations);
    return recomputeCounters(job);
}
/**
 * Một lần duy nhất khi nâng cấp data policy cũ: loại các record từng
 * được persist trước khi áp dụng scan criteria. Sau bước này repository tuân
 * theo cùng một policy như các job mới.
 */
async function ensureScanDataPolicy(job) {
    if (job.dataPolicyVersion === contracts_1.SCAN_DATA_POLICY_VERSION)
        return job;
    const products = await (0, storage_1.listProductsByJob)(job.id);
    const rejectedIds = products
        .filter((product) => {
        const placement = product.primaryPlacement;
        const hasCurrentPlacementShape = Boolean(placement
            && typeof placement.sourcePageType === "string"
            && Array.isArray(placement.categoryPath)
            && "bestSellerRank" in placement);
        return !hasCurrentPlacementShape
            || !(0, services_1.evaluateProduct)(product, job.config.filters).passed;
    })
        .map((product) => product.productId);
    if (rejectedIds.length)
        await (0, storage_1.deleteProductsByIds)(job.id, rejectedIds);
    let migrated = {
        ...job,
        dataPolicyVersion: contracts_1.SCAN_DATA_POLICY_VERSION,
        resultFilters: structuredClone(job.config.filters),
        updatedAt: (0, utils_1.nowIso)(),
    };
    migrated = await evaluateJobProducts(migrated);
    await (0, storage_1.saveActiveJob)(migrated);
    return migrated;
}
function nextRunnablePage(job) {
    const candidate = job.pageRecords.find((record) => record.status === "pending");
    return candidate?.pageNumber ?? null;
}
async function persist(job) {
    await (0, storage_1.saveActiveJob)(job);
    return job;
}
async function prepareScanTab(job) {
    if (job.scanTabId === null) {
        throw appError("TAB_NOT_FOUND", "Job chưa được liên kết với tab Amazon hiện tại. Hãy mở Side Panel trên trang Amazon rồi tạo lại job.", true, { jobId: job.id });
    }
    await (0, chrome_1.getBoundAmazonTab)(job.scanTabId);
    return persist({ ...job, phase: "resolving-current-tab", updatedAt: (0, utils_1.nowIso)() });
}
async function scanOnePage(job, pageNumber) {
    const pageRecord = findPageRecord(job, pageNumber);
    const url = pageRecord.url || (0, parsing_1.buildAmazonListingPageUrl)(job.config.sourceUrl, pageNumber);
    if (!url)
        throw appError("INVALID_AMAZON_SEARCH_URL", "Không thể tạo URL cho trang Amazon Search/Best Sellers.", false, { jobId: job.id, pageNumber });
    if (job.scanTabId === null)
        throw appError("TAB_NOT_FOUND", "Chưa có tab quét Amazon.", true, { jobId: job.id });
    const scanTabId = job.scanTabId;
    const isSearchPage = job.config.sourcePageType === "search";
    const isBestSellersPage = job.config.sourcePageType === "best-sellers-department"
        || job.config.sourcePageType === "best-sellers-category";
    if (!isSearchPage && !isBestSellersPage) {
        throw appError("UNSUPPORTED_PAGE", "Job chỉ hỗ trợ Amazon Search hoặc Amazon Best Sellers.", false, { jobId: job.id, pageNumber, url });
    }
    const directPhase = isSearchPage ? "fetching-search-html" : "fetching-best-sellers-html";
    let current = updatePageRecord(job, pageNumber, (record) => ({ ...record, url, status: "loading" }));
    current = await persist({ ...current, status: "running", phase: directPhase, currentPage: pageNumber, nextPage: pageNumber });
    const maxAttemptsPerCycle = current.config.behavior.retryPolicy.maxAttemptsPerPage;
    const retryCycle = findPageRecord(current, pageNumber).retryCycle;
    for (let cycleAttempt = 1; cycleAttempt <= maxAttemptsPerCycle; cycleAttempt += 1) {
        const attemptNumber = findPageRecord(current, pageNumber).attempts.length + 1;
        const startedAt = (0, utils_1.nowIso)();
        let loadDurationMs = null;
        let parseDurationMs = null;
        const attempt = {
            attempt: attemptNumber,
            retryCycle,
            cycleAttempt,
            startedAt,
            completedAt: null,
            loadDurationMs: null,
            parseDurationMs: null,
            error: null,
        };
        current = updatePageRecord(current, pageNumber, (record) => ({
            ...record,
            status: "loading",
            attempts: [...record.attempts, attempt],
        }));
        await persist(current);
        try {
            const requestId = (0, utils_1.createId)("request");
            // Both supported source types use direct same-origin HTML acquisition
            // inside the bound Amazon content script. Best Sellers completes lazy
            // cards with Amazon ACP batches, so the visible tab is never navigated
            // or scrolled during the job.
            await (0, chrome_1.getBoundAmazonTab)(scanTabId);
            current = await persist({ ...current, phase: directPhase, updatedAt: (0, utils_1.nowIso)() });
            const directStarted = performance.now();
            const payload = {
                requestId,
                jobId: current.id,
                expectedPageNumber: pageNumber,
                sourceUrl: url,
                selectorVersion: selectors_1.AMAZON_LISTING_SELECTOR_VERSION,
            };
            const parsed = isSearchPage
                ? await withTimeout((0, chrome_1.fetchParseSearchPage)(scanTabId, payload), current.config.behavior.pageLoadTimeoutMs + 10_000, appError("DIRECT_SEARCH_FETCH_TIMEOUT", "Direct Search HTML đã hết thời gian chờ.", true, { jobId: current.id, pageNumber, url }))
                : await withTimeout((0, chrome_1.fetchParseBestSellersPage)(scanTabId, payload), current.config.behavior.pageLoadTimeoutMs + current.config.behavior.parseTimeoutMs, appError("DIRECT_BEST_SELLERS_FETCH_TIMEOUT", "Direct Best Sellers HTML/ACP đã hết thời gian chờ.", true, { jobId: current.id, pageNumber, url }));
            const directDurationMs = performance.now() - directStarted;
            parseDurationMs = parsed.ok && typeof parsed.data?.stats?.parseDurationMs === "number"
                ? parsed.data.stats.parseDurationMs
                : null;
            loadDurationMs = Math.max(0, directDurationMs - (parseDurationMs ?? 0));
            if (!parsed.ok)
                throw parsed.error;
            const result = parsed.data;
            if (result.pageContext.kind === "robot-check") {
                throw appError("ROBOT_CHECK_DETECTED", "Amazon yêu cầu Robot Check. Job đã dừng để xử lý thủ công.", false, { jobId: current.id, pageNumber, url });
            }
            if (result.pageContext.kind === "access-denied") {
                throw appError("ACCESS_DENIED_DETECTED", "Amazon từ chối truy cập. Job đã dừng.", false, { jobId: current.id, pageNumber, url });
            }
            if (result.pageContext.kind === "unsupported") {
                throw appError("UNSUPPORTED_PAGE", "Trang hiện tại không phải Amazon Search hoặc Amazon Best Sellers được hỗ trợ.", false, { jobId: current.id, pageNumber, url });
            }
            current = await persist({ ...current, phase: "persisting", updatedAt: (0, utils_1.nowIso)() });
            const partition = (0, services_1.partitionSnapshotsByScanCriteria)(result.products, current.config.filters);
            const existingProducts = await listEligibleProductsByJob(current.id);
            const productsOutsideCurrentPage = isBestSellersPage
                ? existingProducts.filter((product) => product.primaryPlacement.pageNumber !== pageNumber)
                : existingProducts;
            const limited = (0, services_1.applyUniqueProductLimit)(partition.accepted, productsOutsideCurrentPage.map((product) => product.productId), current.config.maxProducts);
            if (isBestSellersPage) {
                await (0, storage_1.replaceProductSnapshotsForPage)(current.id, pageNumber, limited.accepted);
            }
            else {
                await (0, storage_1.upsertProductSnapshots)(current.id, limited.accepted);
            }
            const products = await listEligibleProductsByJob(current.id);
            const pageIsPartial = result.stats.hydration.status === "partial";
            current = updatePageRecord(current, pageNumber, (record) => ({
                ...record,
                status: pageIsPartial ? "partial" : "completed",
                cardsFound: result.stats.cardNodesFound,
                productsParsed: result.products.length,
                productsAccepted: limited.accepted.length,
                productsRejected: partition.rejected.length,
                productsSkippedByLimit: limited.skipped.length,
                uniqueProductsAfterMerge: products.length,
                hydrationStatus: result.stats.hydration.status,
                hydrationReason: result.stats.hydration.reason,
                hydrationLoadedCards: result.stats.hydration.loadedCards,
                hydrationTargetCards: result.stats.hydration.targetCards,
                hydrationMaxRank: result.stats.hydration.maxRank,
                hydrationMissingRanks: result.stats.hydration.missingRanks,
                completedAt: (0, utils_1.nowIso)(),
                attempts: record.attempts.map((item) => item.attempt === attemptNumber ? {
                    ...item,
                    completedAt: (0, utils_1.nowIso)(),
                    loadDurationMs,
                    parseDurationMs,
                } : item),
            }));
            if (pageIsPartial) {
                const missingText = result.stats.hydration.missingRanks.length
                    ? ` Thiếu rank ${result.stats.hydration.missingRanks.map((rank) => `#${rank}`).join(", ")}.`
                    : "";
                const hydrationWarning = result.warnings.find((item) => item.code === "BEST_SELLERS_PARTIAL_LOAD")
                    ?? appError("BEST_SELLERS_PARTIAL_LOAD", `Amazon Best Sellers mới tải ${result.stats.hydration.loadedCards}/${result.stats.hydration.targetCards ?? 50} sản phẩm.${missingText}`, true, { jobId: current.id, pageNumber, url });
                current = {
                    ...current,
                    errors: [
                        ...current.errors.filter((error) => !(error.code === "BEST_SELLERS_PARTIAL_LOAD" && error.pageNumber === pageNumber)),
                        hydrationWarning,
                    ],
                };
            }
            else {
                current = {
                    ...current,
                    errors: current.errors.filter((error) => !(error.code === "BEST_SELLERS_PARTIAL_LOAD" && error.pageNumber === pageNumber)),
                };
            }
            await (0, storage_1.putPageScan)(findPageRecord(current, pageNumber));
            current = await persist({ ...current, phase: "evaluating-filters", updatedAt: (0, utils_1.nowIso)() });
            current = await evaluateJobProducts(current);
            // A partial Best Sellers attempt receives the remaining automatic retry
            // budget in the current cycle before the page is exposed to manual Retry.
            if (pageIsPartial && cycleAttempt < maxAttemptsPerCycle) {
                current = updatePageRecord(current, pageNumber, (record) => ({
                    ...record,
                    status: "loading",
                    completedAt: null,
                }));
                current = await persist({ ...current, phase: isSearchPage ? "fetching-search-html" : isBestSellersPage ? "fetching-best-sellers-html" : "navigating", updatedAt: (0, utils_1.nowIso)() });
                const backoff = Math.min(current.config.behavior.retryPolicy.initialBackoffMs * Math.max(1, 2 ** (cycleAttempt - 1)), current.config.behavior.retryPolicy.maxBackoffMs);
                if (backoff > 0)
                    await new Promise((resolve) => setTimeout(resolve, backoff));
                continue;
            }
            const nextPageNumber = pageNumber + 1;
            if (result.pageContext.pagination.nextPageUrl) {
                current = updatePageRecord(current, nextPageNumber, (record) => record.status === "pending"
                    ? { ...record, url: result.pageContext.pagination.nextPageUrl }
                    : record);
            }
            const configuredLast = current.config.pages.startPage + current.config.pages.pagesToScan - 1;
            const actualLast = result.pageContext.pagination.totalPages
                ?? (result.pageContext.pagination.nextPageUrl ? configuredLast : pageNumber);
            if (pageNumber >= actualLast) {
                current = {
                    ...current,
                    pageRecords: current.pageRecords.map((record) => record.pageNumber > pageNumber && record.status === "pending"
                        ? { ...record, status: "skipped", completedAt: (0, utils_1.nowIso)() }
                        : record),
                };
            }
            // Search and Best Sellers both honor Amazon's actual pagination. This
            // prevents a default 3-page job from probing a non-existent Best Sellers
            // page 3 when Amazon exposes only the usual Top 100 / two pages.
            const next = nextRunnablePage(current);
            return persist({ ...current, nextPage: next, phase: "idle", updatedAt: (0, utils_1.nowIso)() });
        }
        catch (caught) {
            const normalized = typeof caught === "object" && caught !== null && "code" in caught
                ? caught
                : appError("UNKNOWN_ERROR", caught instanceof Error ? caught.message : "Không thể quét trang.", true, { jobId: current.id, pageNumber, url });
            const blocked = normalized.code === "ROBOT_CHECK_DETECTED" || normalized.code === "ACCESS_DENIED_DETECTED";
            const cycleExhausted = cycleAttempt >= maxAttemptsPerCycle;
            current = updatePageRecord(current, pageNumber, (record) => ({
                ...record,
                status: blocked ? "blocked" : cycleExhausted ? "failed" : "loading",
                attempts: record.attempts.map((item) => item.attempt === attemptNumber ? {
                    ...item,
                    completedAt: (0, utils_1.nowIso)(),
                    loadDurationMs,
                    parseDurationMs,
                    error: normalized,
                } : item),
                completedAt: blocked || cycleExhausted ? (0, utils_1.nowIso)() : null,
            }));
            current = await persist({ ...current, errors: [...current.errors, normalized], updatedAt: (0, utils_1.nowIso)() });
            if (blocked)
                return persist({ ...current, status: "blocked", phase: "idle", nextPage: pageNumber });
            if (!cycleExhausted) {
                const backoff = Math.min(current.config.behavior.retryPolicy.initialBackoffMs * Math.max(1, 2 ** (cycleAttempt - 1)), current.config.behavior.retryPolicy.maxBackoffMs);
                if (backoff > 0)
                    await new Promise((resolve) => setTimeout(resolve, backoff));
            }
        }
    }
    current = await recomputeCounters(current);
    return persist({ ...current, nextPage: nextRunnablePage(current), phase: "idle", updatedAt: (0, utils_1.nowIso)() });
}
function skipRemainingPendingPages(job) {
    return {
        ...job,
        pageRecords: job.pageRecords.map((record) => record.status === "pending"
            ? { ...record, status: "skipped", completedAt: (0, utils_1.nowIso)() }
            : record),
        updatedAt: (0, utils_1.nowIso)(),
    };
}
async function finalizeJob(job, requestedStatus) {
    let current = await recomputeCounters(job);
    const derivedStatus = requestedStatus ?? (0, services_1.deriveTerminalJobStatus)(current.pageRecords);
    if (!derivedStatus) {
        throw appError("JOB_STATE_CONFLICT", "Không thể hoàn tất job khi vẫn còn trang pending/loading/parsing.", false, { jobId: current.id, context: { pageStatuses: JSON.stringify(current.pageRecords.map((record) => ({ page: record.pageNumber, status: record.status }))) } });
    }
    current = {
        ...current,
        status: derivedStatus,
        phase: "finalizing",
        currentPage: null,
        nextPage: nextRunnablePage(current),
        completedAt: (0, utils_1.nowIso)(),
        updatedAt: (0, utils_1.nowIso)(),
    };
    await persist(current);
    // Search and Best Sellers direct acquisition never navigates the source tab,
    // so there is no URL to restore after completion.
    current = await persist({ ...current, phase: "idle", updatedAt: (0, utils_1.nowIso)() });
    return current;
}
async function runJob(jobId) {
    if (runningJobs.has(jobId))
        return;
    runningJobs.add(jobId);
    try {
        let job = await (0, storage_1.getActiveJob)();
        if (!job || job.id !== jobId)
            return;
        job = await ensureScanDataPolicy(job);
        const recoveredRecords = (0, services_1.recoverInterruptedPages)(job.pageRecords);
        const activeJob = job;
        const recordsChanged = recoveredRecords.some((record, index) => record !== activeJob.pageRecords[index]);
        const derivedBeforeRun = (0, services_1.deriveTerminalJobStatus)(recoveredRecords);
        if (recordsChanged || (["completed", "partial", "failed", "blocked"].includes(job.status) && derivedBeforeRun !== job.status)) {
            job = await persist({
                ...job,
                pageRecords: recoveredRecords,
                status: derivedBeforeRun ?? "running",
                phase: "idle",
                completedAt: derivedBeforeRun ? job.completedAt : null,
                updatedAt: (0, utils_1.nowIso)(),
            });
        }
        if (job.status === "stopped")
            return;
        if (derivedBeforeRun && derivedBeforeRun === job.status)
            return;
        job = await prepareScanTab(job);
        if (!job.startedAt)
            job = await persist({ ...job, startedAt: (0, utils_1.nowIso)(), status: "running", updatedAt: (0, utils_1.nowIso)() });
        while (true) {
            const latest = await (0, storage_1.getActiveJob)();
            if (!latest || latest.id !== jobId)
                return;
            job = latest;
            if (job.status === "pause-requested") {
                await persist({ ...job, status: "paused", phase: "idle", currentPage: null, updatedAt: (0, utils_1.nowIso)() });
                return;
            }
            if (job.status === "stop-requested") {
                await finalizeJob(job, "stopped");
                return;
            }
            if (job.status === "blocked")
                return;
            if (job.counters.uniqueProducts >= job.config.maxProducts) {
                job = await persist(skipRemainingPendingPages(job));
                await finalizeJob(job);
                return;
            }
            const pageNumber = nextRunnablePage(job);
            if (pageNumber === null) {
                const terminal = (0, services_1.deriveTerminalJobStatus)(job.pageRecords);
                if (!terminal) {
                    throw appError("JOB_STATE_CONFLICT", "Job không còn trang runnable nhưng vẫn có trạng thái trang chưa hợp lệ.", false, { jobId, context: { pageStatuses: JSON.stringify(job.pageRecords.map((record) => ({ page: record.pageNumber, status: record.status }))) } });
                }
                await finalizeJob(job);
                return;
            }
            job = await scanOnePage(job, pageNumber);
            if (job.status === "blocked")
                return;
            await new Promise((resolve) => setTimeout(resolve, job.config.sourcePageType === "search" || job.config.sourcePageType.startsWith("best-sellers-") ? 250 : 900));
        }
    }
    catch (caught) {
        const job = await (0, storage_1.getActiveJob)();
        if (job?.id === jobId) {
            const normalized = typeof caught === "object" && caught !== null && "code" in caught
                ? caught
                : appError("UNKNOWN_ERROR", caught instanceof Error ? caught.message : "Job quét bị lỗi.", true, { jobId });
            await persist({ ...job, status: "failed", phase: "idle", errors: [...job.errors, normalized], completedAt: (0, utils_1.nowIso)(), updatedAt: (0, utils_1.nowIso)() });
        }
    }
    finally {
        runningJobs.delete(jobId);
    }
}
async function updateResultFilters(job, filters) {
    const scope = (0, services_1.validateResultFiltersWithinScanCriteria)(job.config.filters, filters);
    if (!scope.valid) {
        throw appError("VALIDATION_FAILED", `Bộ lọc kết quả chỉ được thu hẹp tiêu chí scan. ${scope.violations.join(" ")}`, false, { jobId: job.id });
    }
    let updated = { ...job, resultFilters: filters, phase: "evaluating-filters", updatedAt: (0, utils_1.nowIso)() };
    updated = await persist(updated);
    updated = await evaluateJobProducts(updated);
    return persist({ ...updated, phase: "idle", updatedAt: (0, utils_1.nowIso)() });
}
async function handleCommand(request) {
    try {
        switch (request.type) {
            case "job/create": {
                const active = await (0, storage_1.getActiveJob)();
                if (active && ["queued", "initializing", "running", "pause-requested", "paused", "stop-requested"].includes(active.status)) {
                    throw appError("JOB_STATE_CONFLICT", "Đang có một scan job chưa kết thúc. Hãy Stop hoặc xóa job hiện tại trước.", false, { jobId: active.id });
                }
                if (active) {
                    await (0, storage_1.deleteJobData)(active.id);
                    await (0, storage_1.clearActiveJob)(active.id);
                }
                const payload = request.payload;
                const sourceTab = await (0, chrome_1.getActiveBoundAmazonTab)(payload.sourceTabId);
                const sourceUrl = sourceTab.url;
                const sourcePageType = (0, parsing_1.detectAmazonSourcePageType)(sourceUrl);
                if (sourcePageType === "unsupported") {
                    throw appError("UNSUPPORTED_PAGE", "Tab hiện tại không phải Amazon Search hoặc Amazon Best Sellers được hỗ trợ.", false, { url: sourceUrl });
                }
                const config = { ...payload.config, sourceUrl, sourcePageType };
                const job = (0, services_1.createScanJob)((0, utils_1.createId)("job"), config, payload.sourceTabId, sourceUrl);
                await (0, storage_1.saveActiveJob)(job);
                void runJob(job.id);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, job);
            }
            case "job/get-active": {
                const active = await (0, storage_1.getActiveJob)();
                const normalized = active ? await ensureScanDataPolicy(active) : null;
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, normalized);
            }
            case "job/list-recent":
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, await (0, storage_1.listRecentJobs)(request.payload.limit));
            case "job/products/list": {
                const { jobId } = request.payload;
                const active = await (0, storage_1.getActiveJob)();
                if (active?.id === jobId)
                    await ensureScanDataPolicy(active);
                const products = await listEligibleProductsByJob(jobId);
                const eligibleIds = new Set(products.map((product) => product.productId));
                const data = {
                    products,
                    passedProductIds: (await (0, storage_1.listPassedProductIds)(jobId)).filter((productId) => eligibleIds.has(productId)),
                    selectedProductIds: (await (0, storage_1.listSelectedProductIds)(jobId)).filter((productId) => eligibleIds.has(productId)),
                };
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, data);
            }
            case "job/pause": {
                const active = await (0, storage_1.getActiveJob)();
                if (!active || active.id !== request.payload.jobId)
                    throw appError("JOB_NOT_FOUND", "Không tìm thấy job.", false);
                const job = await persist({ ...active, status: "pause-requested", updatedAt: (0, utils_1.nowIso)() });
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, job);
            }
            case "job/resume": {
                const active = await (0, storage_1.getActiveJob)();
                if (!active || active.id !== request.payload.jobId)
                    throw appError("JOB_NOT_FOUND", "Không tìm thấy job.", false);
                if (!["paused", "failed", "blocked"].includes(active.status))
                    throw appError("JOB_STATE_CONFLICT", "Job hiện tại không thể Resume.", false, { jobId: active.id });
                const pageRecords = active.status === "paused"
                    ? active.pageRecords
                    : (0, services_1.preparePagesForManualRetry)(active.pageRecords);
                const job = await persist({ ...active, pageRecords, status: "running", errors: [], completedAt: null, updatedAt: (0, utils_1.nowIso)() });
                void runJob(job.id);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, job);
            }
            case "job/stop": {
                const active = await (0, storage_1.getActiveJob)();
                if (!active || active.id !== request.payload.jobId)
                    throw appError("JOB_NOT_FOUND", "Không tìm thấy job.", false);
                const job = await persist({ ...active, status: "stop-requested", updatedAt: (0, utils_1.nowIso)() });
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, job);
            }
            case "job/retry-failed-pages": {
                const active = await (0, storage_1.getActiveJob)();
                if (!active || active.id !== request.payload.jobId)
                    throw appError("JOB_NOT_FOUND", "Không tìm thấy job.", false);
                const retryablePages = new Set(active.pageRecords
                    .filter((record) => record.status === "failed" || record.status === "blocked" || record.status === "partial")
                    .map((record) => record.pageNumber));
                if (!retryablePages.size)
                    throw appError("JOB_STATE_CONFLICT", "Không có trang partial/lỗi để Retry.", false, { jobId: active.id });
                const pageRecords = (0, services_1.preparePagesForManualRetry)(active.pageRecords);
                const job = await persist({
                    ...active,
                    pageRecords,
                    status: "running",
                    completedAt: null,
                    errors: active.errors.filter((error) => error.pageNumber === undefined || !retryablePages.has(error.pageNumber)),
                    updatedAt: (0, utils_1.nowIso)(),
                });
                void runJob(job.id);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, job);
            }
            case "job/clear-results": {
                const { jobId } = request.payload;
                const active = await (0, storage_1.getActiveJob)();
                if (active?.id === jobId && ["running", "pause-requested", "stop-requested"].includes(active.status)) {
                    throw appError("JOB_STATE_CONFLICT", "Hãy Stop job trước khi xóa kết quả.", false, { jobId });
                }
                await (0, storage_1.deleteJobData)(jobId);
                await (0, storage_1.clearActiveJob)(jobId);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, { cleared: true });
            }
            case "result-filters/update": {
                const payload = request.payload;
                const active = await (0, storage_1.getActiveJob)();
                if (!active || active.id !== payload.jobId)
                    throw appError("JOB_NOT_FOUND", "Không tìm thấy job.", false);
                const normalized = await ensureScanDataPolicy(active);
                const job = await updateResultFilters(normalized, payload.filters);
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, job);
            }
            case "selection/set": {
                const payload = request.payload;
                const updated = await (0, storage_1.setSelections)(payload.jobId, payload.productIds, payload.selected, (0, utils_1.nowIso)());
                const active = await (0, storage_1.getActiveJob)();
                if (active?.id === payload.jobId)
                    await persist(await recomputeCounters(active));
                return (0, runtime_1.createRuntimeSuccess)(request.type, request.requestId, { updated });
            }
            default:
                throw appError("VALIDATION_FAILED", `Command chưa được hỗ trợ: ${String(request.type)}`, false);
        }
    }
    catch (caught) {
        const normalized = typeof caught === "object" && caught !== null && "code" in caught
            ? caught
            : appError("UNKNOWN_ERROR", caught instanceof Error ? caught.message : "Đã xảy ra lỗi.", true);
        return (0, runtime_1.createRuntimeFailure)(request.type, request.requestId, normalized);
    }
}
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    const validation = (0, validation_1.validateRuntimeCommandRequest)(message);
    if (!validation.ok) {
        const type = typeof message === "object" && message !== null && "type" in message ? String(message.type) : "job/get-active";
        const requestId = typeof message === "object" && message !== null && "requestId" in message ? String(message.requestId) : "unknown";
        sendResponse((0, runtime_1.createRuntimeFailure)(type, requestId, appError("VALIDATION_FAILED", validation.issues.map((issue) => `${issue.path}: ${issue.message}`).join("; "), false)));
        return false;
    }
    void handleCommand(validation.value).then(sendResponse);
    return true;
});
// Best-effort recovery when the service worker wakes up after Chrome restarts.
// Scan jobs are idempotent at the page layer and can safely resume.
void (async () => {
    const job = await (0, storage_1.getActiveJob)();
    if (!job)
        return;
    if (["queued", "initializing", "running"].includes(job.status))
        void runJob(job.id);
})().catch((error) => console.warn("Amazon Product Scanner recovery failed", error));
