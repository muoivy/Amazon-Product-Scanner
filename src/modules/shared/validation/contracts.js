"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateFilterConfig = validateFilterConfig;
exports.validateScanJobConfig = validateScanJobConfig;
exports.validateParseAmazonSearchPageRequest = validateParseAmazonSearchPageRequest;
exports.validateAmazonSearchCardSnapshot = validateAmazonSearchCardSnapshot;
exports.validateRuntimeCommandRequest = validateRuntimeCommandRequest;
exports.parseRuntimeCommandRequest = parseRuntimeCommandRequest;
const contracts_1 = require("domain/contracts/index.js");
const helpers_1 = require("shared/validation/helpers.js");
const parsing_1 = require("shared/parsing/index.js");
const result_1 = require("shared/validation/result.js");
const includeModes = ["all", "only", "exclude"];
const missingBehaviors = ["include", "exclude"];
const runtimeCommandTypes = [
    "amazon/search-page/fetch-parse",
    "amazon/best-sellers-page/fetch-parse",
    "job/create",
    "job/get-active",
    "job/list-recent",
    "job/products/list",
    "job/pause",
    "job/resume",
    "job/stop",
    "job/retry-failed-pages",
    "job/clear-results",
    "result-filters/update",
    "selection/set"
];
function validateNullableRange(value, path, collector) {
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["min", "max"], path);
    const min = record.min;
    const max = record.max;
    if (min !== null)
        collector.requireFiniteNumber(min, `${path}.min`);
    if (max !== null)
        collector.requireFiniteNumber(max, `${path}.max`);
    if (typeof min === "number" && typeof max === "number" && min > max) {
        collector.add(`${path}.max`, "invalid_range", "max must be greater than or equal to min");
    }
}
function validateFilterConfigInto(value, path, collector) {
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, [
        "version",
        "text",
        "currentPrice",
        "rating",
        "reviewCount",
        "boughtMinimum",
        "pageNumber",
        "sponsored",
        "bestSeller",
        "amazonChoice",
        "missing"
    ], path);
    if (record.version !== 1)
        collector.add(`${path}.version`, "invalid_literal", "Expected version 1");
    const text = collector.requireRecord(record.text, `${path}.text`);
    if (text) {
        collector.rejectUnknownKeys(text, ["contains", "excludes", "categoryExcludes", "asinQuery"], `${path}.text`);
        for (const field of ["contains", "excludes", "categoryExcludes"]) {
            const items = collector.requireArray(text[field], `${path}.text.${field}`);
            items?.forEach((item, index) => collector.requireString(item, `${path}.text.${field}.${index}`, true));
        }
        collector.requireString(text.asinQuery, `${path}.text.asinQuery`, true);
    }
    validateNullableRange(record.currentPrice, `${path}.currentPrice`, collector);
    const currentPrice = collector.requireRecord(record.currentPrice, `${path}.currentPrice`);
    if (currentPrice && currentPrice.max === null) {
        collector.add(`${path}.currentPrice.max`, "required", "Current price max is required");
    }
    if (currentPrice && typeof currentPrice.min === "number" && currentPrice.min < 0) {
        collector.add(`${path}.currentPrice.min`, "out_of_range", "Current price min cannot be negative");
    }
    if (currentPrice && typeof currentPrice.max === "number" && currentPrice.max < 0) {
        collector.add(`${path}.currentPrice.max`, "out_of_range", "Current price max cannot be negative");
    }
    validateNullableRange(record.rating, `${path}.rating`, collector);
    validateNullableRange(record.reviewCount, `${path}.reviewCount`, collector);
    validateNullableRange(record.boughtMinimum, `${path}.boughtMinimum`, collector);
    validateNullableRange(record.pageNumber, `${path}.pageNumber`, collector);
    collector.requireEnum(record.sponsored, includeModes, `${path}.sponsored`);
    collector.requireEnum(record.bestSeller, includeModes, `${path}.bestSeller`);
    collector.requireEnum(record.amazonChoice, includeModes, `${path}.amazonChoice`);
    const missing = collector.requireRecord(record.missing, `${path}.missing`);
    if (missing) {
        const fields = ["currentPrice", "rating", "reviewCount", "boughtMinimum"];
        collector.rejectUnknownKeys(missing, fields, `${path}.missing`);
        fields.forEach((field) => collector.requireEnum(missing[field], missingBehaviors, `${path}.missing.${field}`));
    }
}
function validateFilterConfig(value) {
    const collector = new helpers_1.ValidationCollector();
    validateFilterConfigInto(value, "$", collector);
    return collector.issues.length ? (0, result_1.failure)(collector.issues) : (0, result_1.success)(value);
}
function validateScanJobConfigInto(value, path, collector) {
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["marketplace", "sourcePageType", "sourceUrl", "keyword", "sort", "pages", "maxProducts", "filters", "behavior"], path);
    if (record.marketplace !== "amazon-us") {
        collector.add(`${path}.marketplace`, "invalid_literal", "Expected amazon-us");
    }
    collector.requireEnum(record.sourcePageType, ["search", "best-sellers-department", "best-sellers-category"], `${path}.sourcePageType`);
    const sourceUrl = collector.requireString(record.sourceUrl, `${path}.sourceUrl`);
    if (sourceUrl && !(0, helpers_1.isAmazonUrl)(sourceUrl)) {
        collector.add(`${path}.sourceUrl`, "invalid_url", "URL must use amazon.com");
    }
    else if (sourceUrl) {
        const detectedSourceType = (0, parsing_1.detectAmazonSourcePageType)(sourceUrl);
        if (detectedSourceType === "unsupported") {
            collector.add(`${path}.sourceUrl`, "unsupported_url", "Expected Amazon Search or a department/category Best Sellers URL");
        }
        else if (record.sourcePageType !== detectedSourceType) {
            collector.add(`${path}.sourcePageType`, "mismatch", "sourcePageType must match sourceUrl");
        }
    }
    collector.requireString(record.keyword, `${path}.keyword`, true);
    const sort = collector.requireRecord(record.sort, `${path}.sort`);
    if (sort) {
        collector.rejectUnknownKeys(sort, ["code", "label"], `${path}.sort`);
        collector.requireString(sort.code, `${path}.sort.code`, true);
        collector.requireString(sort.label, `${path}.sort.label`);
    }
    const pages = collector.requireRecord(record.pages, `${path}.pages`);
    if (pages) {
        collector.rejectUnknownKeys(pages, ["startPage", "pagesToScan"], `${path}.pages`);
        collector.requireInteger(pages.startPage, `${path}.pages.startPage`, { min: 1, max: 400 });
        collector.requireInteger(pages.pagesToScan, `${path}.pages.pagesToScan`, { min: 1, max: 100 });
    }
    collector.requireInteger(record.maxProducts, `${path}.maxProducts`, { min: 1, max: 10_000 });
    validateFilterConfigInto(record.filters, `${path}.filters`, collector);
    const behavior = collector.requireRecord(record.behavior, `${path}.behavior`);
    if (behavior) {
        const fields = [
            "scanMode",
            "restoreInitialUrlAfterCompletion",
            "pageLoadTimeoutMs",
            "parseTimeoutMs",
            "stopOnRobotCheck",
            "stopOnAccessDenied",
            "retryPolicy"
        ];
        collector.rejectUnknownKeys(behavior, fields, `${path}.behavior`);
        if (behavior.scanMode !== "current-tab") {
            collector.add(`${path}.behavior.scanMode`, "invalid_literal", "Expected current-tab");
        }
        collector.requireBoolean(behavior.restoreInitialUrlAfterCompletion, `${path}.behavior.restoreInitialUrlAfterCompletion`);
        collector.requireInteger(behavior.pageLoadTimeoutMs, `${path}.behavior.pageLoadTimeoutMs`, {
            min: 1_000,
            max: 300_000
        });
        collector.requireInteger(behavior.parseTimeoutMs, `${path}.behavior.parseTimeoutMs`, {
            min: 1_000,
            max: 120_000
        });
        collector.requireBoolean(behavior.stopOnRobotCheck, `${path}.behavior.stopOnRobotCheck`);
        collector.requireBoolean(behavior.stopOnAccessDenied, `${path}.behavior.stopOnAccessDenied`);
        const retry = collector.requireRecord(behavior.retryPolicy, `${path}.behavior.retryPolicy`);
        if (retry) {
            collector.rejectUnknownKeys(retry, ["maxAttemptsPerPage", "initialBackoffMs", "maxBackoffMs"], `${path}.behavior.retryPolicy`);
            collector.requireInteger(retry.maxAttemptsPerPage, `${path}.behavior.retryPolicy.maxAttemptsPerPage`, { min: 1, max: 10 });
            const initial = collector.requireInteger(retry.initialBackoffMs, `${path}.behavior.retryPolicy.initialBackoffMs`, { min: 0, max: 120_000 });
            const max = collector.requireInteger(retry.maxBackoffMs, `${path}.behavior.retryPolicy.maxBackoffMs`, { min: 0, max: 600_000 });
            if (initial !== null && max !== null && initial > max) {
                collector.add(`${path}.behavior.retryPolicy.maxBackoffMs`, "invalid_range", "maxBackoffMs must be greater than or equal to initialBackoffMs");
            }
        }
    }
}
function validateScanJobConfig(value) {
    const collector = new helpers_1.ValidationCollector();
    validateScanJobConfigInto(value, "$", collector);
    return collector.issues.length ? (0, result_1.failure)(collector.issues) : (0, result_1.success)(value);
}
function validateParseAmazonSearchPageRequest(value) {
    const collector = new helpers_1.ValidationCollector();
    const record = collector.requireRecord(value, "$");
    if (record) {
        collector.rejectUnknownKeys(record, ["requestId", "jobId", "expectedPageNumber", "sourceUrl", "selectorVersion"]);
        collector.requireString(record.requestId, "requestId");
        collector.requireString(record.jobId, "jobId");
        collector.requireInteger(record.expectedPageNumber, "expectedPageNumber", { min: 1, max: 400 });
        const sourceUrl = collector.requireString(record.sourceUrl, "sourceUrl");
        if (sourceUrl && !(0, helpers_1.isAmazonUrl)(sourceUrl)) {
            collector.add("sourceUrl", "invalid_url", "URL must use amazon.com");
        }
        collector.requireString(record.selectorVersion, "selectorVersion");
    }
    return collector.issues.length
        ? (0, result_1.failure)(collector.issues)
        : (0, result_1.success)(value);
}
function validateMoney(value, path, collector) {
    if (value === null)
        return;
    const record = collector.requireRecord(value, path);
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["amount", "currency", "rawText", "unitLabel", "basisQuantity"], path);
    const amount = collector.requireFiniteNumber(record.amount, `${path}.amount`);
    if (amount !== null && amount < 0)
        collector.add(`${path}.amount`, "too_small", "Must be non-negative");
    if (record.currency !== "USD")
        collector.add(`${path}.currency`, "invalid_literal", "Expected USD");
    collector.requireString(record.rawText, `${path}.rawText`);
}
function validateAmazonSearchCardSnapshot(value) {
    const collector = new helpers_1.ValidationCollector();
    const record = collector.requireRecord(value, "$");
    if (record) {
        collector.rejectUnknownKeys(record, [
            "snapshotId", "jobId", "marketplace", "source", "productId", "asin", "sku", "title", "category",
            "canonicalUrl", "imageUrl", "pricing", "rating", "reviewCount", "bought", "badges",
            "occurrence", "selectorVersion", "warnings"
        ]);
        collector.requireString(record.snapshotId, "snapshotId");
        collector.requireString(record.jobId, "jobId");
        if (record.marketplace !== "amazon-us")
            collector.add("marketplace", "invalid_literal", "Expected amazon-us");
        if (record.source !== "Amazon")
            collector.add("source", "invalid_literal", "Expected Amazon");
        const asin = collector.requireString(record.asin, "asin");
        const sku = collector.requireString(record.sku, "sku");
        const productId = collector.requireString(record.productId, "productId");
        if (asin && !/^[A-Z0-9]{10}$/.test(asin))
            collector.add("asin", "invalid_asin", "Invalid ASIN");
        if (sku && sku !== asin)
            collector.add("sku", "mismatch", "sku must equal asin");
        if (asin && productId !== `amazon-us:${asin}`)
            collector.add("productId", "mismatch", "productId must match asin");
        collector.requireString(record.title, "title", true);
        collector.requireString(record.category, "category", true);
        const canonicalUrl = collector.requireString(record.canonicalUrl, "canonicalUrl");
        if (canonicalUrl && !(0, helpers_1.isAmazonUrl)(canonicalUrl))
            collector.add("canonicalUrl", "invalid_url", "URL must use amazon.com");
        collector.requireString(record.imageUrl, "imageUrl", true);
        const pricing = collector.requireRecord(record.pricing, "pricing");
        if (pricing) {
            collector.rejectUnknownKeys(pricing, ["current", "list", "unit"], "pricing");
            validateMoney(pricing.current, "pricing.current", collector);
            validateMoney(pricing.list, "pricing.list", collector);
            validateMoney(pricing.unit, "pricing.unit", collector);
        }
        if (record.rating !== null) {
            const rating = collector.requireFiniteNumber(record.rating, "rating");
            if (rating !== null && (rating < 0 || rating > 5))
                collector.add("rating", "out_of_range", "Rating must be 0-5");
        }
        if (record.reviewCount !== null)
            collector.requireInteger(record.reviewCount, "reviewCount", { min: 0 });
        collector.requireRecord(record.bought, "bought");
        collector.requireArray(record.badges, "badges");
        const occurrence = collector.requireRecord(record.occurrence, "occurrence");
        if (occurrence) {
            const occurrenceFields = [
                "occurrenceId", "jobId", "productId", "sourceUrl", "sourcePageType", "keyword", "sortCode",
                "sortLabel", "pageNumber", "visualPosition", "organicPosition", "isSponsored", "sponsoredText",
                "bestSellerRank", "bestSellerCategory", "categoryPath", "categoryNodeId", "departmentName",
                "departmentSlug", "scannedAt"
            ];
            collector.rejectUnknownKeys(occurrence, occurrenceFields, "occurrence");
            collector.requireString(occurrence.occurrenceId, "occurrence.occurrenceId");
            collector.requireString(occurrence.jobId, "occurrence.jobId");
            collector.requireString(occurrence.productId, "occurrence.productId");
            const occurrenceUrl = collector.requireString(occurrence.sourceUrl, "occurrence.sourceUrl");
            if (occurrenceUrl && !(0, helpers_1.isAmazonUrl)(occurrenceUrl))
                collector.add("occurrence.sourceUrl", "invalid_url", "URL must use amazon.com");
            collector.requireEnum(occurrence.sourcePageType, ["search", "best-sellers-department", "best-sellers-category"], "occurrence.sourcePageType");
            collector.requireString(occurrence.keyword, "occurrence.keyword", true);
            collector.requireString(occurrence.sortCode, "occurrence.sortCode", true);
            collector.requireString(occurrence.sortLabel, "occurrence.sortLabel", true);
            collector.requireInteger(occurrence.pageNumber, "occurrence.pageNumber", { min: 1, max: 400 });
            collector.requireInteger(occurrence.visualPosition, "occurrence.visualPosition", { min: 1 });
            if (occurrence.organicPosition !== null)
                collector.requireInteger(occurrence.organicPosition, "occurrence.organicPosition", { min: 1 });
            collector.requireBoolean(occurrence.isSponsored, "occurrence.isSponsored");
            collector.requireString(occurrence.sponsoredText, "occurrence.sponsoredText", true);
            if (occurrence.bestSellerRank !== null)
                collector.requireInteger(occurrence.bestSellerRank, "occurrence.bestSellerRank", { min: 1, max: 1000 });
            collector.requireString(occurrence.bestSellerCategory, "occurrence.bestSellerCategory", true);
            const categoryPath = collector.requireArray(occurrence.categoryPath, "occurrence.categoryPath");
            categoryPath?.forEach((item, index) => collector.requireString(item, `occurrence.categoryPath.${index}`));
            if (occurrence.categoryNodeId !== null)
                collector.requireString(occurrence.categoryNodeId, "occurrence.categoryNodeId");
            collector.requireString(occurrence.departmentName, "occurrence.departmentName", true);
            collector.requireString(occurrence.departmentSlug, "occurrence.departmentSlug", true);
            const scannedAt = collector.requireString(occurrence.scannedAt, "occurrence.scannedAt");
            if (scannedAt && !(0, helpers_1.isIsoDateTime)(scannedAt))
                collector.add("occurrence.scannedAt", "invalid_datetime", "Expected ISO date-time");
        }
        collector.requireString(record.selectorVersion, "selectorVersion");
        collector.requireArray(record.warnings, "warnings");
    }
    return collector.issues.length
        ? (0, result_1.failure)(collector.issues)
        : (0, result_1.success)(value);
}
function validateJobIdPayload(payload, collector) {
    const record = collector.requireRecord(payload, "payload");
    if (!record)
        return;
    collector.rejectUnknownKeys(record, ["jobId"], "payload");
    collector.requireString(record.jobId, "payload.jobId");
}
function validateRuntimePayload(type, payload, collector) {
    switch (type) {
        case "job/get-active": {
            const record = collector.requireRecord(payload, "payload");
            if (record)
                collector.rejectUnknownKeys(record, [], "payload");
            break;
        }
        case "amazon/search-page/fetch-parse":
        case "amazon/best-sellers-page/fetch-parse": {
            const result = validateParseAmazonSearchPageRequest(payload);
            if (!result.ok)
                result.issues.forEach((issue) => collector.add(`payload.${issue.path}`, issue.code, issue.message));
            break;
        }
        case "job/create": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["config", "sourceTabId"], "payload");
                validateScanJobConfigInto(record.config, "payload.config", collector);
                collector.requireInteger(record.sourceTabId, "payload.sourceTabId", { min: 0 });
            }
            break;
        }
        case "job/list-recent": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["limit"], "payload");
                collector.requireInteger(record.limit, "payload.limit", { min: 1, max: 100 });
            }
            break;
        }
        case "job/products/list":
        case "job/pause":
        case "job/resume":
        case "job/stop":
        case "job/retry-failed-pages":
        case "job/clear-results":
            validateJobIdPayload(payload, collector);
            break;
        case "result-filters/update": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["jobId", "filters"], "payload");
                collector.requireString(record.jobId, "payload.jobId");
                validateFilterConfigInto(record.filters, "payload.filters", collector);
            }
            break;
        }
        case "selection/set": {
            const record = collector.requireRecord(payload, "payload");
            if (record) {
                collector.rejectUnknownKeys(record, ["jobId", "productIds", "selected"], "payload");
                collector.requireString(record.jobId, "payload.jobId");
                const ids = collector.requireArray(record.productIds, "payload.productIds");
                ids?.forEach((id, index) => {
                    const text = collector.requireString(id, `payload.productIds.${index}`);
                    if (text && !/^amazon-us:[A-Z0-9]{10}$/.test(text)) {
                        collector.add(`payload.productIds.${index}`, "invalid_product_id", "Invalid Amazon product ID");
                    }
                });
                collector.requireBoolean(record.selected, "payload.selected");
            }
            break;
        }
    }
}
function validateRuntimeCommandRequest(value) {
    const collector = new helpers_1.ValidationCollector();
    const record = collector.requireRecord(value, "$");
    if (record) {
        collector.rejectUnknownKeys(record, ["protocolVersion", "requestId", "type", "payload", "sentAt"]);
        if (record.protocolVersion !== contracts_1.RUNTIME_PROTOCOL_VERSION) {
            collector.add("protocolVersion", "invalid_literal", `Expected ${contracts_1.RUNTIME_PROTOCOL_VERSION}`);
        }
        collector.requireString(record.requestId, "requestId");
        const type = collector.requireEnum(record.type, runtimeCommandTypes, "type");
        const sentAt = collector.requireString(record.sentAt, "sentAt");
        if (sentAt && !(0, helpers_1.isIsoDateTime)(sentAt))
            collector.add("sentAt", "invalid_datetime", "Expected ISO date-time");
        if (type)
            validateRuntimePayload(type, record.payload, collector);
    }
    return collector.issues.length
        ? (0, result_1.failure)(collector.issues)
        : (0, result_1.success)(value);
}
function parseRuntimeCommandRequest(value) {
    return (0, result_1.unwrapValidation)(validateRuntimeCommandRequest(value), "Runtime request");
}
