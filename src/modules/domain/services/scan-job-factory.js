"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createScanJob = createScanJob;
exports.migrateStoredScanJob = migrateStoredScanJob;
exports.summarizeJob = summarizeJob;
const contracts_1 = require("domain/contracts/index.js");
const config_1 = require("domain/config/index.js");
const utils_1 = require("shared/utils/index.js");
const parsing_1 = require("shared/parsing/index.js");
function stringArray(value) {
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}
function normalizeStoredFilterConfig(value) {
    const text = (value?.text ?? {});
    return {
        ...value,
        text: {
            contains: stringArray(text.contains),
            excludes: (0, config_1.mergeExclusionKeywords)(config_1.SYSTEM_TITLE_EXCLUSION_KEYWORDS, stringArray(text.excludes)),
            categoryExcludes: (0, config_1.mergeExclusionKeywords)(config_1.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS, stringArray(text.categoryExcludes)),
            asinQuery: typeof text.asinQuery === "string" ? text.asinQuery : "",
        },
    };
}
function createPageRecord(jobId, pageNumber) {
    return {
        jobId,
        pageNumber,
        url: "",
        status: "pending",
        retryCycle: 0,
        attempts: [],
        cardsFound: 0,
        productsParsed: 0,
        productsAccepted: 0,
        productsRejected: 0,
        productsSkippedByLimit: 0,
        uniqueProductsAfterMerge: 0,
        hydrationStatus: "not-required",
        hydrationReason: "static-ready",
        hydrationLoadedCards: 0,
        hydrationTargetCards: null,
        hydrationMaxRank: null,
        hydrationMissingRanks: [],
        completedAt: null,
    };
}
function createCounters(pagesPlanned) {
    return {
        pagesPlanned,
        pagesCompleted: 0,
        pagesFailed: 0,
        pagesPartial: 0,
        cardsFound: 0,
        snapshotsParsed: 0,
        acceptedSnapshots: 0,
        rejectedSnapshots: 0,
        skippedByProductLimit: 0,
        uniqueProducts: 0,
        passedProducts: 0,
        selectedProducts: 0,
        sponsoredProducts: 0,
        bestSellerProducts: 0,
    };
}
function createScanJob(id, config, sourceTabId, initialTabUrl) {
    const createdAt = (0, utils_1.nowIso)();
    const pageRecords = Array.from({ length: config.pages.pagesToScan }, (_, index) => createPageRecord(id, config.pages.startPage + index));
    return {
        schemaVersion: contracts_1.SCAN_JOB_SCHEMA_VERSION,
        dataPolicyVersion: contracts_1.SCAN_DATA_POLICY_VERSION,
        id,
        config,
        resultFilters: structuredClone(config.filters),
        status: "queued",
        phase: "idle",
        scanTabId: sourceTabId,
        initialTabUrl,
        currentPage: null,
        nextPage: config.pages.startPage,
        pageRecords,
        counters: createCounters(config.pages.pagesToScan),
        errors: [],
        createdAt,
        startedAt: null,
        updatedAt: createdAt,
        completedAt: null,
    };
}
/**
 * Chuyển job phiên bản cũ sang shape hiện tại và hợp nhất policy loại trừ. Dữ liệu sản phẩm cũ sẽ
 * được service worker prune một lần khi dataPolicyVersion = 0.
 */
function migrateStoredScanJob(value) {
    if (typeof value !== "object" || value === null)
        return null;
    const legacy = value;
    if (typeof legacy.id !== "string" || typeof legacy.config !== "object" || legacy.config === null)
        return null;
    const rawConfig = legacy.config;
    const detectedSourceType = (0, parsing_1.detectAmazonSourcePageType)(rawConfig.sourceUrl);
    const legacyBehavior = (rawConfig.behavior ?? {});
    const config = {
        ...rawConfig,
        sourcePageType: rawConfig.sourcePageType ?? (detectedSourceType === "unsupported" ? "search" : detectedSourceType),
        filters: normalizeStoredFilterConfig(rawConfig.filters),
        behavior: {
            scanMode: "current-tab",
            restoreInitialUrlAfterCompletion: false,
            pageLoadTimeoutMs: legacyBehavior.pageLoadTimeoutMs ?? 45_000,
            parseTimeoutMs: legacyBehavior.parseTimeoutMs ?? 110_000,
            stopOnRobotCheck: legacyBehavior.stopOnRobotCheck ?? true,
            stopOnAccessDenied: legacyBehavior.stopOnAccessDenied ?? true,
            retryPolicy: legacyBehavior.retryPolicy ?? {
                maxAttemptsPerPage: 2,
                initialBackoffMs: 1_500,
                maxBackoffMs: 5_000,
            },
        },
    };
    const legacyRecords = Array.isArray(legacy.pageRecords) ? legacy.pageRecords : [];
    const pageRecords = legacyRecords.map((record) => ({
        ...record,
        retryCycle: typeof record.retryCycle === "number" ? record.retryCycle : 0,
        attempts: Array.isArray(record.attempts)
            ? record.attempts.map((attempt, index) => ({
                ...attempt,
                retryCycle: typeof attempt.retryCycle === "number" ? attempt.retryCycle : 0,
                cycleAttempt: typeof attempt.cycleAttempt === "number" ? attempt.cycleAttempt : index + 1,
            }))
            : [],
        productsAccepted: typeof record.productsAccepted === "number"
            ? record.productsAccepted
            : typeof record.productsParsed === "number" ? record.productsParsed : 0,
        productsRejected: typeof record.productsRejected === "number" ? record.productsRejected : 0,
        productsSkippedByLimit: typeof record.productsSkippedByLimit === "number" ? record.productsSkippedByLimit : 0,
        hydrationStatus: record.hydrationStatus === "complete" || record.hydrationStatus === "partial"
            ? record.hydrationStatus
            : "not-required",
        hydrationReason: typeof record.hydrationReason === "string"
            ? record.hydrationReason
            : "static-ready",
        hydrationLoadedCards: typeof record.hydrationLoadedCards === "number"
            ? record.hydrationLoadedCards
            : typeof record.productsParsed === "number" ? record.productsParsed : 0,
        hydrationTargetCards: typeof record.hydrationTargetCards === "number"
            ? record.hydrationTargetCards
            : null,
        hydrationMaxRank: typeof record.hydrationMaxRank === "number" ? record.hydrationMaxRank : null,
        hydrationMissingRanks: Array.isArray(record.hydrationMissingRanks)
            ? record.hydrationMissingRanks.filter((rank) => typeof rank === "number")
            : [],
    }));
    const legacyCounters = (legacy.counters ?? {});
    const counters = {
        ...createCounters(config.pages.pagesToScan),
        ...legacyCounters,
        acceptedSnapshots: typeof legacyCounters.acceptedSnapshots === "number"
            ? legacyCounters.acceptedSnapshots
            : typeof legacyCounters.snapshotsParsed === "number" ? legacyCounters.snapshotsParsed : 0,
        rejectedSnapshots: typeof legacyCounters.rejectedSnapshots === "number" ? legacyCounters.rejectedSnapshots : 0,
        skippedByProductLimit: typeof legacyCounters.skippedByProductLimit === "number" ? legacyCounters.skippedByProductLimit : 0,
        pagesPartial: typeof legacyCounters.pagesPartial === "number" ? legacyCounters.pagesPartial : 0,
    };
    const alreadyCurrent = legacy.schemaVersion === contracts_1.SCAN_JOB_SCHEMA_VERSION
        && legacy.dataPolicyVersion === contracts_1.SCAN_DATA_POLICY_VERSION
        && typeof legacy.resultFilters === "object"
        && legacy.resultFilters !== null;
    return {
        ...legacy,
        schemaVersion: contracts_1.SCAN_JOB_SCHEMA_VERSION,
        dataPolicyVersion: alreadyCurrent ? contracts_1.SCAN_DATA_POLICY_VERSION : 0,
        config,
        scanTabId: typeof legacy.scanTabId === "number" ? legacy.scanTabId : null,
        initialTabUrl: typeof legacy.initialTabUrl === "string" ? legacy.initialTabUrl : config.sourceUrl,
        resultFilters: legacy.resultFilters
            ? normalizeStoredFilterConfig(legacy.resultFilters)
            : structuredClone(config.filters),
        pageRecords,
        counters,
    };
}
function summarizeJob(job) {
    return {
        id: job.id,
        keyword: job.config.keyword,
        sortLabel: job.config.sort.label,
        status: job.status,
        pagesPlanned: job.counters.pagesPlanned,
        pagesCompleted: job.counters.pagesCompleted,
        uniqueProducts: job.counters.uniqueProducts,
        passedProducts: job.counters.passedProducts,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
    };
}
