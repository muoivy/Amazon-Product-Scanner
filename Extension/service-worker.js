"use strict";
(() => {
const __modules = {
"domain/contracts/common.js": function(require, module, exports) {
"use strict";
/**
 * Các kiểu dữ liệu nền tảng dùng chung giữa Side Panel, service worker,
 * content script, storage và export Excel.
 *
 * Quy tắc: chỉ dùng dữ liệu Structured Clone / JSON-safe tại các boundary.
 * Không truyền Date, Error, Map, Set hoặc DOM Node qua runtime messaging.
 */
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/errors.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/export.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/config/default-exclusions.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS = exports.SYSTEM_TITLE_EXCLUSION_KEYWORDS = void 0;
exports.mergeExclusionKeywords = mergeExclusionKeywords;
/**
 * Quy tắc loại bỏ cấp hệ thống. Thêm keyword tại đây khi một nhóm sản phẩm
 * phải luôn bị loại khỏi mọi scan job, bất kể cấu hình người dùng.
 */
exports.SYSTEM_TITLE_EXCLUSION_KEYWORDS = [
    "Amazon Grocery",
];
/**
 * Category được lấy best-effort từ search department hiện tại của Amazon.
 * Danh sách để trống mặc định; có thể thêm keyword mà không sửa filter engine.
 */
exports.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS = [];
function mergeExclusionKeywords(systemKeywords, customKeywords) {
    const normalized = new Map();
    for (const keyword of [...systemKeywords, ...customKeywords]) {
        const clean = keyword.trim();
        if (!clean)
            continue;
        normalized.set(clean.toLocaleLowerCase("en-US"), clean);
    }
    return [...normalized.values()];
}
},
"domain/config/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("domain/config/default-exclusions.js"), exports);
},
"domain/contracts/filters.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LOW_PRICE_HIGH_RATING_FILTER = exports.DEFAULT_MAX_CURRENT_PRICE_USD = void 0;
const config_1 = require("domain/config/index.js");
/**
 * Default value shown when a new scan job is created. This is intentionally
 * not a hard cap: users may enter any non-negative finite maximum price.
 */
exports.DEFAULT_MAX_CURRENT_PRICE_USD = 15;
exports.LOW_PRICE_HIGH_RATING_FILTER = {
    version: 1,
    text: {
        contains: [],
        excludes: [...config_1.SYSTEM_TITLE_EXCLUSION_KEYWORDS],
        categoryExcludes: [...config_1.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS],
        asinQuery: "",
    },
    currentPrice: { min: 1, max: exports.DEFAULT_MAX_CURRENT_PRICE_USD },
    rating: { min: 4.3, max: null },
    reviewCount: { min: 100, max: null },
    boughtMinimum: { min: null, max: null },
    pageNumber: { min: null, max: null },
    sponsored: "all",
    bestSeller: "all",
    amazonChoice: "all",
    missing: {
        currentPrice: "exclude",
        rating: "exclude",
        reviewCount: "exclude",
        boughtMinimum: "include",
    },
};
},
"domain/contracts/job.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SCAN_DATA_POLICY_VERSION = exports.SCAN_JOB_SCHEMA_VERSION = void 0;
exports.SCAN_JOB_SCHEMA_VERSION = 7;
exports.SCAN_DATA_POLICY_VERSION = 4;
},
"domain/contracts/messages.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RUNTIME_PROTOCOL_VERSION = void 0;
exports.RUNTIME_PROTOCOL_VERSION = 1;
},
"domain/contracts/product.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildAmazonProductId = buildAmazonProductId;
function buildAmazonProductId(asin) {
    return `amazon-us:${asin.toUpperCase()}`;
}
},
"domain/contracts/search-page.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/storage.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INDEXED_DB_VERSION = exports.INDEXED_DB_NAME = void 0;
exports.INDEXED_DB_NAME = "amazon-spy-phase1";
exports.INDEXED_DB_VERSION = 3;
},
"domain/contracts/ui.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"domain/contracts/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("domain/contracts/common.js"), exports);
__exportStar(require("domain/contracts/errors.js"), exports);
__exportStar(require("domain/contracts/export.js"), exports);
__exportStar(require("domain/contracts/filters.js"), exports);
__exportStar(require("domain/contracts/job.js"), exports);
__exportStar(require("domain/contracts/messages.js"), exports);
__exportStar(require("domain/contracts/product.js"), exports);
__exportStar(require("domain/contracts/search-page.js"), exports);
__exportStar(require("domain/contracts/storage.js"), exports);
__exportStar(require("domain/contracts/ui.js"), exports);
},
"shared/utils/date.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nowIso = nowIso;
exports.isIsoDateTime = isIsoDateTime;
function nowIso() {
    return new Date().toISOString();
}
function isIsoDateTime(value) {
    return value.length >= 20 && Number.isFinite(Date.parse(value));
}
},
"shared/utils/id.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createId = createId;
function createId(prefix) {
    const suffix = globalThis.crypto?.randomUUID?.() ??
        `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    return `${prefix}_${suffix}`;
}
},
"shared/utils/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/utils/date.js"), exports);
__exportStar(require("shared/utils/id.js"), exports);
},
"domain/services/filter-engine.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateProduct = evaluateProduct;
exports.evaluateSnapshot = evaluateSnapshot;
exports.evaluateProducts = evaluateProducts;
const utils_1 = require("shared/utils/index.js");
function hasBadge(badges, code) {
    return badges.some((badge) => badge.code === code);
}
function subjectFromProduct(product) {
    return {
        productId: product.productId,
        asin: product.asin,
        title: product.title,
        category: product.category ?? "",
        currentPrice: product.pricing.current?.amount ?? null,
        rating: product.rating,
        reviewCount: product.reviewCount,
        boughtMinimum: product.bought.minimum,
        pageNumber: product.primaryPlacement.pageNumber,
        hasSponsoredOccurrence: product.hasSponsoredOccurrence,
        hasOrganicOccurrence: product.hasOrganicOccurrence,
        isBestSeller: product.isBestSeller,
        isAmazonChoice: product.isAmazonChoice,
    };
}
function subjectFromSnapshot(snapshot) {
    return {
        productId: snapshot.productId,
        asin: snapshot.asin,
        title: snapshot.title,
        category: snapshot.category ?? "",
        currentPrice: snapshot.pricing.current?.amount ?? null,
        rating: snapshot.rating,
        reviewCount: snapshot.reviewCount,
        boughtMinimum: snapshot.bought.minimum,
        pageNumber: snapshot.occurrence.pageNumber,
        hasSponsoredOccurrence: snapshot.occurrence.isSponsored,
        hasOrganicOccurrence: !snapshot.occurrence.isSponsored,
        isBestSeller: hasBadge(snapshot.badges, "best-seller"),
        isAmazonChoice: hasBadge(snapshot.badges, "amazon-choice"),
    };
}
function checkRange(field, value, min, max, missingBehavior, missingCode, belowCode, aboveCode, failures) {
    if (value === null) {
        if (missingBehavior === "exclude") {
            failures.push({ code: missingCode, field, actual: null, expected: "required" });
        }
        return;
    }
    if (min !== null && value < min) {
        failures.push({ code: belowCode, field, actual: value, expected: `>= ${min}` });
    }
    if (max !== null && value > max) {
        failures.push({ code: aboveCode, field, actual: value, expected: `<= ${max}` });
    }
}
function normalizedTerms(values) {
    return values.map((item) => item.trim().toLocaleLowerCase("en-US")).filter(Boolean);
}
function evaluateSubject(subject, filters, evaluatedAt) {
    const failures = [];
    const title = subject.title.toLocaleLowerCase("en-US");
    const category = subject.category.toLocaleLowerCase("en-US");
    for (const term of normalizedTerms(filters.text.contains)) {
        if (!title.includes(term)) {
            failures.push({ code: "TITLE_NOT_INCLUDED", field: "title", actual: subject.title, expected: `contains ${term}` });
        }
    }
    for (const term of normalizedTerms(filters.text.excludes)) {
        if (title.includes(term)) {
            failures.push({ code: "TITLE_EXCLUDED", field: "title", actual: subject.title, expected: `not contains ${term}` });
        }
    }
    for (const term of normalizedTerms(filters.text.categoryExcludes)) {
        if (category.includes(term)) {
            failures.push({ code: "CATEGORY_EXCLUDED", field: "category", actual: subject.category, expected: `not contains ${term}` });
        }
    }
    const asinQuery = filters.text.asinQuery.trim().toUpperCase();
    if (asinQuery && !subject.asin.includes(asinQuery)) {
        failures.push({ code: "ASIN_NOT_MATCHED", field: "asin", actual: subject.asin, expected: `contains ${asinQuery}` });
    }
    checkRange("currentPrice", subject.currentPrice, filters.currentPrice.min, filters.currentPrice.max, filters.missing.currentPrice, "CURRENT_PRICE_MISSING", "CURRENT_PRICE_BELOW_MIN", "CURRENT_PRICE_ABOVE_MAX", failures);
    checkRange("rating", subject.rating, filters.rating.min, filters.rating.max, filters.missing.rating, "RATING_MISSING", "RATING_BELOW_MIN", "RATING_ABOVE_MAX", failures);
    checkRange("reviewCount", subject.reviewCount, filters.reviewCount.min, filters.reviewCount.max, filters.missing.reviewCount, "REVIEW_COUNT_MISSING", "REVIEW_COUNT_BELOW_MIN", "REVIEW_COUNT_ABOVE_MAX", failures);
    checkRange("boughtMinimum", subject.boughtMinimum, filters.boughtMinimum.min, filters.boughtMinimum.max, filters.missing.boughtMinimum, "BOUGHT_MINIMUM_MISSING", "BOUGHT_MINIMUM_BELOW_MIN", "BOUGHT_MINIMUM_ABOVE_MAX", failures);
    if (filters.pageNumber.min !== null && subject.pageNumber < filters.pageNumber.min) {
        failures.push({ code: "PAGE_BELOW_MIN", field: "pageNumber", actual: subject.pageNumber, expected: `>= ${filters.pageNumber.min}` });
    }
    if (filters.pageNumber.max !== null && subject.pageNumber > filters.pageNumber.max) {
        failures.push({ code: "PAGE_ABOVE_MAX", field: "pageNumber", actual: subject.pageNumber, expected: `<= ${filters.pageNumber.max}` });
    }
    if (filters.sponsored === "only" && !subject.hasSponsoredOccurrence) {
        failures.push({ code: "SPONSORED_NOT_ALLOWED", field: "sponsored", actual: false, expected: "sponsored occurrence" });
    }
    if (filters.sponsored === "exclude" && !subject.hasOrganicOccurrence) {
        failures.push({ code: "ORGANIC_NOT_ALLOWED", field: "sponsored", actual: true, expected: "organic occurrence" });
    }
    if (filters.bestSeller === "only" && !subject.isBestSeller) {
        failures.push({ code: "BEST_SELLER_REQUIRED", field: "bestSeller", actual: false, expected: "true" });
    }
    if (filters.bestSeller === "exclude" && subject.isBestSeller) {
        failures.push({ code: "BEST_SELLER_EXCLUDED", field: "bestSeller", actual: true, expected: "false" });
    }
    if (filters.amazonChoice === "only" && !subject.isAmazonChoice) {
        failures.push({ code: "AMAZON_CHOICE_REQUIRED", field: "amazonChoice", actual: false, expected: "true" });
    }
    if (filters.amazonChoice === "exclude" && subject.isAmazonChoice) {
        failures.push({ code: "AMAZON_CHOICE_EXCLUDED", field: "amazonChoice", actual: true, expected: "false" });
    }
    return {
        productId: subject.productId,
        filterVersion: filters.version,
        passed: failures.length === 0,
        failures,
        evaluatedAt,
    };
}
function evaluateProduct(product, filters, evaluatedAt = (0, utils_1.nowIso)()) {
    return evaluateSubject(subjectFromProduct(product), filters, evaluatedAt);
}
function evaluateSnapshot(snapshot, filters, evaluatedAt = (0, utils_1.nowIso)()) {
    return evaluateSubject(subjectFromSnapshot(snapshot), filters, evaluatedAt);
}
function evaluateProducts(products, filters, evaluatedAt = (0, utils_1.nowIso)()) {
    return products.map((product) => evaluateProduct(product, filters, evaluatedAt));
}
},
"domain/services/product-merge-policy.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProductRecord = createProductRecord;
exports.mergeProductSnapshot = mergeProductSnapshot;
function uniqueBy(values, key) {
    const seen = new Set();
    return values.filter((value) => {
        const token = key(value);
        if (seen.has(token))
            return false;
        seen.add(token);
        return true;
    });
}
function placementFromSnapshot(snapshot) {
    const occurrence = snapshot.occurrence;
    return {
        occurrenceId: occurrence.occurrenceId,
        sourceUrl: occurrence.sourceUrl,
        sourcePageType: occurrence.sourcePageType,
        keyword: occurrence.keyword,
        sortCode: occurrence.sortCode,
        sortLabel: occurrence.sortLabel,
        pageNumber: occurrence.pageNumber,
        visualPosition: occurrence.visualPosition,
        organicPosition: occurrence.organicPosition,
        isSponsored: occurrence.isSponsored,
        bestSellerRank: occurrence.bestSellerRank,
        bestSellerCategory: occurrence.bestSellerCategory,
        categoryPath: occurrence.categoryPath,
        categoryNodeId: occurrence.categoryNodeId,
        departmentName: occurrence.departmentName,
        departmentSlug: occurrence.departmentSlug,
    };
}
function shouldPreferPlacement(current, candidate) {
    if (current.bestSellerRank !== null || candidate.bestSellerRank !== null) {
        if (current.bestSellerRank === null)
            return true;
        if (candidate.bestSellerRank === null)
            return false;
        if (current.bestSellerRank !== candidate.bestSellerRank)
            return candidate.bestSellerRank < current.bestSellerRank;
    }
    if (current.isSponsored !== candidate.isSponsored)
        return current.isSponsored && !candidate.isSponsored;
    if (candidate.pageNumber !== current.pageNumber)
        return candidate.pageNumber < current.pageNumber;
    const currentPosition = current.organicPosition ?? current.visualPosition;
    const candidatePosition = candidate.organicPosition ?? candidate.visualPosition;
    return candidatePosition < currentPosition;
}
function mergeBadges(left, right) {
    return uniqueBy([...left, ...right], (badge) => `${badge.code}|${badge.label}`);
}
function mergeWarnings(left, right) {
    return uniqueBy([...left, ...right], (warning) => `${warning.code}|${warning.selector ?? ""}`);
}
function createProductRecord(snapshot) {
    const placement = placementFromSnapshot(snapshot);
    return {
        recordKey: `${snapshot.jobId}|${snapshot.productId}`,
        jobId: snapshot.jobId,
        marketplace: snapshot.marketplace,
        source: snapshot.source,
        productId: snapshot.productId,
        asin: snapshot.asin,
        sku: snapshot.sku,
        title: snapshot.title,
        category: snapshot.category,
        canonicalUrl: snapshot.canonicalUrl,
        imageUrl: snapshot.imageUrl,
        pricing: snapshot.pricing,
        rating: snapshot.rating,
        reviewCount: snapshot.reviewCount,
        bought: snapshot.bought,
        badges: snapshot.badges,
        hasSponsoredOccurrence: snapshot.occurrence.isSponsored,
        hasOrganicOccurrence: !snapshot.occurrence.isSponsored,
        isBestSeller: snapshot.occurrence.bestSellerRank !== null || snapshot.badges.some((badge) => badge.code === "best-seller"),
        isAmazonChoice: snapshot.badges.some((badge) => badge.code === "amazon-choice"),
        isOverallPick: snapshot.badges.some((badge) => badge.code === "overall-pick"),
        primaryPlacement: placement,
        occurrenceCount: 1,
        firstSeenAt: snapshot.occurrence.scannedAt,
        lastSeenAt: snapshot.occurrence.scannedAt,
        selectorVersions: [snapshot.selectorVersion],
        warnings: snapshot.warnings,
    };
}
function mergeProductSnapshot(current, snapshot) {
    if (!current)
        return createProductRecord(snapshot);
    const candidatePlacement = placementFromSnapshot(snapshot);
    const preferCandidate = shouldPreferPlacement(current.primaryPlacement, candidatePlacement);
    const currentPrice = snapshot.pricing.current ?? current.pricing.current;
    const currentList = snapshot.pricing.list ?? current.pricing.list;
    const currentUnit = snapshot.pricing.unit ?? current.pricing.unit;
    const badges = mergeBadges(current.badges, snapshot.badges);
    return {
        ...current,
        title: snapshot.title || current.title,
        category: snapshot.category || current.category || "",
        canonicalUrl: snapshot.canonicalUrl || current.canonicalUrl,
        imageUrl: snapshot.imageUrl || current.imageUrl,
        pricing: { current: currentPrice, list: currentList, unit: currentUnit },
        rating: snapshot.rating ?? current.rating,
        reviewCount: snapshot.reviewCount ?? current.reviewCount,
        bought: snapshot.bought.minimum !== null || snapshot.bought.text ? snapshot.bought : current.bought,
        badges,
        hasSponsoredOccurrence: current.hasSponsoredOccurrence || snapshot.occurrence.isSponsored,
        hasOrganicOccurrence: current.hasOrganicOccurrence || !snapshot.occurrence.isSponsored,
        isBestSeller: current.isBestSeller || snapshot.occurrence.bestSellerRank !== null || badges.some((badge) => badge.code === "best-seller"),
        isAmazonChoice: badges.some((badge) => badge.code === "amazon-choice"),
        isOverallPick: badges.some((badge) => badge.code === "overall-pick"),
        primaryPlacement: preferCandidate ? candidatePlacement : current.primaryPlacement,
        occurrenceCount: current.occurrenceCount + 1,
        lastSeenAt: snapshot.occurrence.scannedAt,
        selectorVersions: uniqueBy([...current.selectorVersions, snapshot.selectorVersion], (value) => value),
        warnings: mergeWarnings(current.warnings, snapshot.warnings),
    };
}
},
"shared/parsing/text.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stripDirectionalMarks = stripDirectionalMarks;
exports.normalizeWhitespace = normalizeWhitespace;
exports.normalizeForSearch = normalizeForSearch;
exports.nonEmptyOrNull = nonEmptyOrNull;
exports.uniqueNonEmpty = uniqueNonEmpty;
/** Remove invisible directional marks that often appear in Amazon text. */
function stripDirectionalMarks(value) {
    return value.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");
}
function normalizeWhitespace(value) {
    return stripDirectionalMarks(String(value ?? ""))
        .replace(/\u00a0/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}
function normalizeForSearch(value) {
    return normalizeWhitespace(value).toLocaleLowerCase("en-US");
}
function nonEmptyOrNull(value) {
    const normalized = normalizeWhitespace(value);
    return normalized.length > 0 ? normalized : null;
}
function uniqueNonEmpty(values) {
    return [...new Set(values.map(normalizeWhitespace).filter(Boolean))];
}
},
"shared/parsing/amazon.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_ASIN_PATTERN = exports.AMAZON_US_ORIGIN = void 0;
exports.normalizeAmazonAsin = normalizeAmazonAsin;
exports.extractAmazonAsinFromUrl = extractAmazonAsinFromUrl;
exports.buildAmazonCanonicalUrl = buildAmazonCanonicalUrl;
exports.canonicalizeAmazonProductUrl = canonicalizeAmazonProductUrl;
exports.normalizeAmazonImageUrl = normalizeAmazonImageUrl;
const text_1 = require("shared/parsing/text.js");
exports.AMAZON_US_ORIGIN = "https://www.amazon.com";
exports.AMAZON_ASIN_PATTERN = /^[A-Z0-9]{10}$/;
const URL_ASIN_PATTERNS = [
    /\/dp\/([A-Z0-9]{10})(?:[/?]|$)/i,
    /\/gp\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,
    /\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,
    /[?&](?:asin|ASIN)=([A-Z0-9]{10})(?:&|$)/
];
function normalizeAmazonAsin(value) {
    const normalized = (0, text_1.normalizeWhitespace)(value).toUpperCase();
    return exports.AMAZON_ASIN_PATTERN.test(normalized) ? normalized : null;
}
function extractAmazonAsinFromUrl(value) {
    const url = (0, text_1.normalizeWhitespace)(value);
    if (!url)
        return null;
    for (const pattern of URL_ASIN_PATTERNS) {
        const match = url.match(pattern);
        const asin = normalizeAmazonAsin(match?.[1]);
        if (asin)
            return asin;
    }
    // Sponsored Amazon links often wrap the real /dp/ URL in a query parameter.
    try {
        const parsed = new URL(url, exports.AMAZON_US_ORIGIN);
        for (const key of ["url", "redirectUrl", "u"]) {
            const wrapped = parsed.searchParams.get(key);
            if (!wrapped)
                continue;
            let decoded = wrapped;
            for (let attempt = 0; attempt < 2; attempt += 1) {
                try {
                    decoded = decodeURIComponent(decoded);
                }
                catch {
                    break;
                }
            }
            for (const pattern of URL_ASIN_PATTERNS) {
                const match = decoded.match(pattern);
                const asin = normalizeAmazonAsin(match?.[1]);
                if (asin)
                    return asin;
            }
        }
    }
    catch {
        // Invalid URL falls through to null.
    }
    return null;
}
function buildAmazonCanonicalUrl(asin) {
    return `${exports.AMAZON_US_ORIGIN}/dp/${asin}`;
}
function canonicalizeAmazonProductUrl(url, fallbackAsin) {
    const asin = extractAmazonAsinFromUrl(url) ?? normalizeAmazonAsin(fallbackAsin);
    return asin ? buildAmazonCanonicalUrl(asin) : null;
}
/** Remove optional resizing suffixes while preserving the direct media URL. */
function normalizeAmazonImageUrl(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    let parsed;
    try {
        parsed = new URL(text, exports.AMAZON_US_ORIGIN);
    }
    catch {
        return null;
    }
    if (!/^https?:$/.test(parsed.protocol))
        return null;
    if (!/(?:^|\.)media-amazon\.com$/i.test(parsed.hostname))
        return parsed.toString();
    parsed.search = "";
    parsed.hash = "";
    parsed.pathname = parsed.pathname.replace(/\._[A-Z0-9_,]+_\.(?=[a-z]+$)/i, ".");
    return parsed.toString();
}
},
"shared/parsing/badges.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.classifyAmazonBadge = classifyAmazonBadge;
exports.parseAmazonBadges = parseAmazonBadges;
const text_1 = require("shared/parsing/text.js");
function classifyAmazonBadge(value) {
    const normalized = (0, text_1.normalizeForSearch)(value);
    if (normalized.includes("best seller"))
        return "best-seller";
    if (normalized.includes("amazon's choice") || normalized.includes("amazons choice")) {
        return "amazon-choice";
    }
    if (normalized.includes("overall pick"))
        return "overall-pick";
    return "other";
}
function parseAmazonBadges(values) {
    return (0, text_1.uniqueNonEmpty)(values.map(text_1.normalizeWhitespace)).map((label) => ({
        code: classifyAmazonBadge(label),
        label
    }));
}
},
"shared/parsing/numbers.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDecimalNumber = parseDecimalNumber;
exports.parseCompactNumber = parseCompactNumber;
exports.clampInteger = clampInteger;
const text_1 = require("shared/parsing/text.js");
const COMPACT_MULTIPLIERS = {
    k: 1_000,
    m: 1_000_000,
    b: 1_000_000_000
};
/** Parse a plain localized number such as 17,400 or 4.6. */
function parseDecimalNumber(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    const normalized = text.replace(/,/g, "");
    const match = normalized.match(/-?\d+(?:\.\d+)?/);
    if (!match)
        return null;
    const result = Number(match[0]);
    return Number.isFinite(result) ? result : null;
}
/** Parse compact counts such as 1.2K, 10K+, 2M. */
function parseCompactNumber(value) {
    const text = (0, text_1.normalizeWhitespace)(value).replace(/,/g, "");
    if (!text)
        return null;
    const compact = text.match(/(-?\d+(?:\.\d+)?)\s*([kmb])\+?/i);
    if (compact?.[1] && compact[2]) {
        const amount = Number(compact[1]);
        const multiplier = COMPACT_MULTIPLIERS[compact[2].toLowerCase()];
        if (Number.isFinite(amount) && multiplier) {
            return Math.round(amount * multiplier);
        }
    }
    return parseDecimalNumber(text);
}
function clampInteger(value, min, max) {
    return Math.min(max, Math.max(min, Math.trunc(value)));
}
},
"shared/parsing/bought.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isBoughtSignalText = isBoughtSignalText;
exports.parseBoughtSignal = parseBoughtSignal;
const numbers_1 = require("shared/parsing/numbers.js");
const text_1 = require("shared/parsing/text.js");
const BOUGHT_SIGNAL_PATTERN = /\b(?:bought|purchased)\s+in\s+(?:the\s+)?past\s+(?:month|week)\b/i;
function isBoughtSignalText(value) {
    return BOUGHT_SIGNAL_PATTERN.test((0, text_1.normalizeWhitespace)(value));
}
function parseBoughtSignal(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text || !isBoughtSignalText(text))
        return { text: "", minimum: null };
    const match = text.match(/([\d,.]+\s*[KMB]?\+?)/i);
    return {
        text,
        minimum: match?.[1] ? (0, numbers_1.parseCompactNumber)(match[1]) : null
    };
}
},
"shared/parsing/money.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseMoneyAmount = parseMoneyAmount;
exports.parseMoneyValue = parseMoneyValue;
exports.parseMoneyParts = parseMoneyParts;
exports.parseUnitPriceValue = parseUnitPriceValue;
const text_1 = require("shared/parsing/text.js");
const CURRENCY_SYMBOLS = {
    "$": "USD",
    USD: "USD"
};
function parseCurrency(text) {
    for (const [token, currency] of Object.entries(CURRENCY_SYMBOLS)) {
        if (text.toUpperCase().includes(token.toUpperCase()))
            return currency;
    }
    return null;
}
function parseMoneyAmount(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    const match = text.match(/(?:US\$|USD|\$)\s*(\d[\d,]*(?:\.\d{1,2})?)/i) ??
        text.match(/\b(\d[\d,]*\.\d{2})\b/);
    if (!match?.[1])
        return null;
    const amount = Number(match[1].replace(/,/g, ""));
    return Number.isFinite(amount) ? amount : null;
}
function parseMoneyValue(value) {
    const rawText = (0, text_1.normalizeWhitespace)(value);
    const amount = parseMoneyAmount(rawText);
    const currency = parseCurrency(rawText) ?? (amount === null ? null : "USD");
    if (amount === null || currency === null)
        return null;
    return { amount, currency, rawText };
}
/** Build price from visually split Amazon nodes: symbol, whole and fraction. */
function parseMoneyParts(symbol, whole, fraction) {
    const normalizedWhole = (0, text_1.normalizeWhitespace)(whole).replace(/[^\d,]/g, "");
    const normalizedFraction = (0, text_1.normalizeWhitespace)(fraction).replace(/\D/g, "").slice(0, 2);
    if (!normalizedWhole)
        return null;
    const rawText = `${(0, text_1.normalizeWhitespace)(symbol) || "$"}${normalizedWhole}${normalizedFraction ? `.${normalizedFraction}` : ""}`;
    return parseMoneyValue(rawText);
}
/** Examples: "$0.16 / 1 ounce", "($0.22 / count)". */
function parseUnitPriceValue(value) {
    const rawText = (0, text_1.normalizeWhitespace)(value);
    if (!rawText)
        return null;
    const money = parseMoneyValue(rawText);
    if (!money)
        return null;
    const unitMatch = rawText.match(/\/\s*(?:(\d+(?:\.\d+)?)\s*)?([a-z][a-z\s.]*?)(?:\)|$)/i);
    const basisQuantity = unitMatch?.[1] ? Number(unitMatch[1]) : null;
    const unitLabel = unitMatch?.[2]
        ? (0, text_1.normalizeWhitespace)(unitMatch[2]).replace(/\.$/, "").toLowerCase()
        : null;
    const normalizedBasis = basisQuantity !== null && Number.isFinite(basisQuantity) ? basisQuantity : null;
    const amountText = `$${money.amount.toFixed(2)}`;
    const unitText = unitLabel
        ? `${normalizedBasis !== null && normalizedBasis !== 1 ? `${normalizedBasis} ` : ""}${unitLabel}`
        : "unit";
    return {
        ...money,
        rawText: `(${amountText}/${unitText})`,
        unitLabel,
        basisQuantity: normalizedBasis
    };
}
},
"shared/parsing/rating.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonRating = parseAmazonRating;
const numbers_1 = require("shared/parsing/numbers.js");
const text_1 = require("shared/parsing/text.js");
function parseAmazonRating(value) {
    const text = (0, text_1.normalizeWhitespace)(value);
    const parsed = (0, numbers_1.parseDecimalNumber)(text);
    if (parsed === null || parsed < 0 || parsed > 5)
        return null;
    return parsed;
}
},
"shared/parsing/search-url.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAmazonBestSellersRootUrl = isAmazonBestSellersRootUrl;
exports.parseAmazonBestSellersPath = parseAmazonBestSellersPath;
exports.detectAmazonSourcePageType = detectAmazonSourcePageType;
exports.parseAmazonSearchKeyword = parseAmazonSearchKeyword;
exports.parseAmazonPageNumber = parseAmazonPageNumber;
exports.parseAmazonSortDescriptor = parseAmazonSortDescriptor;
exports.sortCodeToLabel = sortCodeToLabel;
exports.describeAmazonListingUrl = describeAmazonListingUrl;
exports.buildAmazonSearchPageUrl = buildAmazonSearchPageUrl;
exports.buildAmazonBestSellersPageUrl = buildAmazonBestSellersPageUrl;
exports.buildAmazonListingPageUrl = buildAmazonListingPageUrl;
const amazon_1 = require("shared/parsing/amazon.js");
const numbers_1 = require("shared/parsing/numbers.js");
const text_1 = require("shared/parsing/text.js");
function parsedAmazonUrl(value) {
    try {
        const url = new URL((0, text_1.normalizeWhitespace)(value), amazon_1.AMAZON_US_ORIGIN);
        if (url.hostname.toLowerCase() !== "www.amazon.com")
            return null;
        return url;
    }
    catch {
        return null;
    }
}
function isAmazonBestSellersRootUrl(value) {
    const url = parsedAmazonUrl(value);
    return Boolean(url && /^\/gp\/bestsellers\/?$/i.test(url.pathname));
}
function parseAmazonBestSellersPath(value) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return null;
    const parts = url.pathname.split("/").filter(Boolean);
    const zgbsIndex = parts.findIndex((part) => part.toLowerCase() === "zgbs");
    if (zgbsIndex < 0 || !parts[zgbsIndex + 1])
        return null;
    const departmentSlug = decodeURIComponent(parts[zgbsIndex + 1]).trim().toLowerCase();
    if (!departmentSlug)
        return null;
    const nodeCandidate = parts[zgbsIndex + 2] ?? "";
    return {
        departmentSlug,
        categoryNodeId: /^\d+$/.test(nodeCandidate) ? nodeCandidate : null,
    };
}
function detectAmazonSourcePageType(value) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return "unsupported";
    if (/^\/s\/?$/i.test(url.pathname))
        return "search";
    const bestSellers = parseAmazonBestSellersPath(url.toString());
    if (bestSellers) {
        return bestSellers.categoryNodeId ? "best-sellers-category" : "best-sellers-department";
    }
    return "unsupported";
}
function parseAmazonSearchKeyword(value) {
    const url = parsedAmazonUrl(value);
    return url ? (0, text_1.normalizeWhitespace)(url.searchParams.get("k")) : "";
}
function parseAmazonPageNumber(value) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return 1;
    const sourceType = detectAmazonSourcePageType(url.toString());
    const raw = sourceType === "best-sellers-department" || sourceType === "best-sellers-category"
        ? url.searchParams.get("pg") ?? "1"
        : url.searchParams.get("page") ?? "1";
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? (0, numbers_1.clampInteger)(parsed, 1, 400) : 1;
}
function parseAmazonSortDescriptor(value) {
    const sourceType = detectAmazonSourcePageType(value);
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        return { code: "best-sellers-rank", label: "Best Sellers" };
    }
    const url = parsedAmazonUrl(value);
    const code = url ? (0, text_1.normalizeWhitespace)(url.searchParams.get("s")) : "";
    return { code, label: sortCodeToLabel(code) };
}
function sortCodeToLabel(code) {
    const labels = {
        "": "Featured",
        "price-asc-rank": "Price: Low to High",
        "price-desc-rank": "Price: High to Low",
        "review-rank": "Avg. Customer Review",
        "date-desc-rank": "Newest Arrivals",
        "exact-aware-popularity-rank": "Best Sellers",
        "best-sellers-rank": "Best Sellers",
    };
    return labels[code] ?? code;
}
function describeAmazonListingUrl(value) {
    const sourcePageType = detectAmazonSourcePageType(value);
    const bestSellers = parseAmazonBestSellersPath(value);
    return {
        sourcePageType,
        departmentSlug: bestSellers?.departmentSlug ?? "",
        categoryNodeId: bestSellers?.categoryNodeId ?? null,
        keyword: parseAmazonSearchKeyword(value),
        sort: parseAmazonSortDescriptor(value),
        pageNumber: parseAmazonPageNumber(value),
    };
}
function buildAmazonSearchPageUrl(value, pageNumber) {
    const url = parsedAmazonUrl(value);
    if (!url)
        return null;
    url.searchParams.set("page", String((0, numbers_1.clampInteger)(pageNumber, 1, 400)));
    url.hash = "";
    return url.toString();
}
function buildAmazonBestSellersPageUrl(value, pageNumber) {
    const url = parsedAmazonUrl(value);
    if (!url || !parseAmazonBestSellersPath(url.toString()))
        return null;
    const page = (0, numbers_1.clampInteger)(pageNumber, 1, 400);
    url.searchParams.delete("page");
    if (page === 1)
        url.searchParams.delete("pg");
    else
        url.searchParams.set("pg", String(page));
    url.hash = "";
    return url.toString();
}
function buildAmazonListingPageUrl(value, pageNumber) {
    const sourceType = detectAmazonSourcePageType(value);
    if (sourceType === "search")
        return buildAmazonSearchPageUrl(value, pageNumber);
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        return buildAmazonBestSellersPageUrl(value, pageNumber);
    }
    return null;
}
},
"shared/parsing/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/parsing/amazon.js"), exports);
__exportStar(require("shared/parsing/badges.js"), exports);
__exportStar(require("shared/parsing/bought.js"), exports);
__exportStar(require("shared/parsing/money.js"), exports);
__exportStar(require("shared/parsing/numbers.js"), exports);
__exportStar(require("shared/parsing/rating.js"), exports);
__exportStar(require("shared/parsing/search-url.js"), exports);
__exportStar(require("shared/parsing/text.js"), exports);
},
"domain/services/scan-job-factory.js": function(require, module, exports) {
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
},
"domain/services/product-export-mapper.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapProductToExportRow = mapProductToExportRow;
function mapProductToExportRow(product) {
    const productImageUrl = product.imageUrl || "";
    return {
        productLink: product.canonicalUrl,
        productName: product.title ?? "",
        productImageUrl,
        // Excel-specific rendering belongs to the Excel exporter.
        // Keep this field as raw export data instead of a spreadsheet formula.
        productImage: null,
        currentPrice: product.pricing.current?.amount ?? null,
    };
}
},
"domain/services/result-view.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectProductsForResultView = selectProductsForResultView;
/**
 * Selects the products that should be rendered in the Side Panel.
 * Filter criteria are evaluated by the background job and represented by
 * passedProductIds. The UI must not reimplement price/rating/review logic.
 */
function selectProductsForResultView(input) {
    const passed = new Set(input.passedProductIds);
    const selected = new Set(input.selectedProductIds);
    return input.products.filter((product) => {
        if (input.view === "passed")
            return passed.has(product.productId);
        if (input.view === "selected")
            return selected.has(product.productId);
        return true;
    });
}
},
"domain/services/scan-criteria-policy.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.partitionSnapshotsByScanCriteria = partitionSnapshotsByScanCriteria;
exports.applyUniqueProductLimit = applyUniqueProductLimit;
exports.validateResultFiltersWithinScanCriteria = validateResultFiltersWithinScanCriteria;
const filter_engine_1 = require("domain/services/filter-engine.js");
/**
 * Áp dụng toàn bộ tiêu chí scan trước khi persist. Price Max là tiêu chí do
 * người dùng cấu hình cho từng job, không có hard cap toàn cục.
 */
function partitionSnapshotsByScanCriteria(snapshots, scanCriteria) {
    const accepted = [];
    const rejected = [];
    for (const snapshot of snapshots) {
        const passes = (0, filter_engine_1.evaluateSnapshot)(snapshot, scanCriteria).passed;
        (passes ? accepted : rejected).push(snapshot);
    }
    return { accepted, rejected };
}
/**
 * maxProducts là giới hạn số ASIN đạt tiêu chí được lưu. Snapshot trùng ASIN
 * đã lưu vẫn được giữ để merge occurrence mà không làm tăng unique count.
 */
function applyUniqueProductLimit(snapshots, existingProductIds, maxProducts) {
    const known = new Set(existingProductIds);
    let uniqueCount = known.size;
    const accepted = [];
    const skipped = [];
    for (const snapshot of snapshots) {
        if (known.has(snapshot.productId)) {
            accepted.push(snapshot);
            continue;
        }
        if (uniqueCount >= maxProducts) {
            skipped.push(snapshot);
            continue;
        }
        known.add(snapshot.productId);
        uniqueCount += 1;
        accepted.push(snapshot);
    }
    return { accepted, skipped };
}
function lowerBoundIsNarrower(scan, result) {
    if (scan === null)
        return true;
    return result !== null && result >= scan;
}
function upperBoundIsNarrower(scan, result) {
    if (scan === null)
        return true;
    return result !== null && result <= scan;
}
function rangeIsWithin(scan, result) {
    return lowerBoundIsNarrower(scan.min, result.min) && upperBoundIsNarrower(scan.max, result.max);
}
function normalizedSet(values) {
    return new Set(values.map((value) => value.trim().toLocaleLowerCase("en-US")).filter(Boolean));
}
function containsAllTerms(required, candidate) {
    const available = normalizedSet(candidate);
    return [...normalizedSet(required)].every((term) => available.has(term));
}
function includeModeIsWithin(scan, result) {
    if (scan === "all")
        return true;
    return result === scan;
}
function missingBehaviorIsWithin(scan, result) {
    if (scan === "include")
        return true;
    return result === "exclude";
}
/**
 * Bộ lọc kết quả chỉ được thu hẹp tập dữ liệu đã lấy. Nếu cần mở rộng giá,
 * rating hoặc reviews, người dùng phải tạo scan job mới.
 */
function validateResultFiltersWithinScanCriteria(scan, result) {
    const violations = [];
    if (!containsAllTerms(scan.text.excludes, result.text.excludes)) {
        violations.push("Bộ lọc kết quả phải giữ toàn bộ keyword loại trừ title của scan.");
    }
    if (!containsAllTerms(scan.text.categoryExcludes, result.text.categoryExcludes)) {
        violations.push("Bộ lọc kết quả phải giữ toàn bộ keyword loại trừ category của scan.");
    }
    if (!rangeIsWithin(scan.currentPrice, result.currentPrice)) {
        violations.push("Giá kết quả phải nằm trong phạm vi giá đã quét.");
    }
    if (!rangeIsWithin(scan.rating, result.rating)) {
        violations.push("Rating kết quả không được thấp hơn phạm vi đã quét.");
    }
    if (!rangeIsWithin(scan.reviewCount, result.reviewCount)) {
        violations.push("Reviews kết quả không được thấp hơn phạm vi đã quét.");
    }
    if (!rangeIsWithin(scan.boughtMinimum, result.boughtMinimum)) {
        violations.push("Bought kết quả phải nằm trong phạm vi đã quét.");
    }
    if (!rangeIsWithin(scan.pageNumber, result.pageNumber)) {
        violations.push("Trang kết quả phải nằm trong phạm vi đã quét.");
    }
    if (!includeModeIsWithin(scan.sponsored, result.sponsored)) {
        violations.push("Bộ lọc Sponsored không được mở rộng tập dữ liệu đã quét.");
    }
    if (!includeModeIsWithin(scan.bestSeller, result.bestSeller)) {
        violations.push("Bộ lọc Best Seller không được mở rộng tập dữ liệu đã quét.");
    }
    if (!includeModeIsWithin(scan.amazonChoice, result.amazonChoice)) {
        violations.push("Bộ lọc Amazon's Choice không được mở rộng tập dữ liệu đã quét.");
    }
    const missingFields = ["currentPrice", "rating", "reviewCount", "boughtMinimum"];
    for (const field of missingFields) {
        if (!missingBehaviorIsWithin(scan.missing[field], result.missing[field])) {
            violations.push(`Chính sách dữ liệu thiếu của ${field} không được mở rộng tập đã quét.`);
        }
    }
    return { valid: violations.length === 0, violations };
}
},
"domain/services/product-table-sort.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sortProductsForTable = sortProductsForTable;
function numericValue(product, key) {
    switch (key) {
        case "rank":
            return product.primaryPlacement.bestSellerRank;
        case "price":
            return product.pricing.current?.amount ?? null;
        case "rating":
            return product.rating;
        case "reviews":
            return product.reviewCount;
        case "bought":
            return product.bought.minimum;
    }
}
function compareNullableNumbers(left, right, direction) {
    if (left === null && right === null)
        return 0;
    if (left === null)
        return 1;
    if (right === null)
        return -1;
    return direction === "asc" ? left - right : right - left;
}
function comparePlacement(left, right) {
    const leftRank = left.primaryPlacement.bestSellerRank;
    const rightRank = right.primaryPlacement.bestSellerRank;
    if (leftRank !== null || rightRank !== null) {
        if (leftRank === null)
            return 1;
        if (rightRank === null)
            return -1;
        if (leftRank !== rightRank)
            return leftRank - rightRank;
    }
    const pageDifference = left.primaryPlacement.pageNumber - right.primaryPlacement.pageNumber;
    if (pageDifference !== 0)
        return pageDifference;
    const leftPosition = left.primaryPlacement.organicPosition ?? left.primaryPlacement.visualPosition;
    const rightPosition = right.primaryPlacement.organicPosition ?? right.primaryPlacement.visualPosition;
    const positionDifference = leftPosition - rightPosition;
    if (positionDifference !== 0)
        return positionDifference;
    return left.asin.localeCompare(right.asin);
}
/**
 * Sorts a copy of the product list for Side Panel display.
 * Missing numeric values always stay at the end, regardless of direction.
 */
function sortProductsForTable(products, sort) {
    if (!sort)
        return [...products];
    return products
        .map((product, originalIndex) => ({ product, originalIndex }))
        .sort((left, right) => {
        const valueDifference = compareNullableNumbers(numericValue(left.product, sort.key), numericValue(right.product, sort.key), sort.direction);
        if (valueDifference !== 0)
            return valueDifference;
        const placementDifference = comparePlacement(left.product, right.product);
        if (placementDifference !== 0)
            return placementDifference;
        return left.originalIndex - right.originalIndex;
    })
        .map(({ product }) => product);
}
},
"domain/services/scan-job-state.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasActivePage = hasActivePage;
exports.deriveTerminalJobStatus = deriveTerminalJobStatus;
exports.recoverInterruptedPages = recoverInterruptedPages;
exports.preparePagesForManualRetry = preparePagesForManualRetry;
const ACTIVE_PAGE_STATUSES = new Set([
    "pending",
    "loading",
    "parsing",
]);
function hasActivePage(records) {
    return records.some((record) => ACTIVE_PAGE_STATUSES.has(record.status));
}
/**
 * Derive a terminal job state from page states. Returns null while any page is
 * still runnable/in progress. A job can never be completed while a page is
 * pending, loading, parsing, partial, failed or blocked.
 */
function deriveTerminalJobStatus(records) {
    if (!records.length || hasActivePage(records))
        return null;
    if (records.some((record) => record.status === "blocked"))
        return "blocked";
    if (records.some((record) => record.status === "failed"))
        return "failed";
    if (records.some((record) => record.status === "partial"))
        return "partial";
    if (records.every((record) => record.status === "completed" || record.status === "skipped")) {
        return "completed";
    }
    return null;
}
function recoverInterruptedPages(records) {
    return records.map((record) => record.status === "loading" || record.status === "parsing"
        ? { ...record, status: "pending", completedAt: null }
        : record);
}
/** Manual retry creates a new generation with a fresh automatic-attempt budget. */
function preparePagesForManualRetry(records) {
    return records.map((record) => record.status === "failed" || record.status === "blocked" || record.status === "partial"
        ? {
            ...record,
            status: "pending",
            retryCycle: record.retryCycle + 1,
            completedAt: null,
        }
        : record);
}
},
"domain/services/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("domain/services/filter-engine.js"), exports);
__exportStar(require("domain/services/product-merge-policy.js"), exports);
__exportStar(require("domain/services/scan-job-factory.js"), exports);
__exportStar(require("domain/services/product-export-mapper.js"), exports);
__exportStar(require("domain/services/result-view.js"), exports);
__exportStar(require("domain/services/scan-criteria-policy.js"), exports);
__exportStar(require("domain/services/product-table-sort.js"), exports);
__exportStar(require("domain/services/scan-job-state.js"), exports);
},
"marketplaces/amazon/best-sellers/selectors.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_BEST_SELLERS_SELECTORS = exports.AMAZON_BEST_SELLERS_SELECTOR_VERSION = void 0;
exports.AMAZON_BEST_SELLERS_SELECTOR_VERSION = "amazon-us-best-sellers-v4";
/**
 * Selector groups intentionally combine stable semantic hooks with known
 * Amazon Best Sellers fallbacks. Hash-like class names are fallbacks only.
 */
exports.AMAZON_BEST_SELLERS_SELECTORS = {
    rankingRoot: [
        "#zg-ordered-list",
        "#zg-center-div",
        '[data-card-metrics-id*="p13n-zg-list-grid" i]',
        "main",
    ],
    card: [
        '[id="gridItemRoot"]',
        ".zg-grid-general-faceout",
        ".zg-item-immersion",
        ".p13n-sc-uncoverable-faceout",
    ],
    rank: [
        ".zg-bdg-text",
        '[class*="zg-bdg-text"]',
    ],
    productLink: [
        'a.a-link-normal[href*="/dp/"]',
        'a[href*="/gp/product/"]',
        'a[href*="/dp/"]',
    ],
    title: [
        '[class*="p13n-sc-css-line-clamp"]',
        ".p13n-sc-truncate-desktop-type2",
        ".p13n-sc-truncated",
        '[data-rows] > span',
        "a.a-link-normal > span",
    ],
    image: [
        "img.a-dynamic-image",
        "img.p13n-sc-dynamic-image",
        'img[src*="media-amazon.com"]',
        "img",
    ],
    price: [
        '[class*="p13n-sc-price"]',
        ".p13n-sc-price",
        ".a-price:not(.a-text-price) .a-offscreen",
        ".a-color-price",
    ],
    listPrice: [
        ".a-text-price .a-offscreen",
        ".a-price.a-text-price",
    ],
    rating: [
        "i.a-icon-star-small span.a-icon-alt",
        "i.a-icon-star span.a-icon-alt",
        '[aria-label*="out of 5 stars" i]',
        'span.a-icon-alt',
    ],
    reviewCount: [
        'a[href*="/product-reviews/"]',
        'a[href*="#customerReviews"]',
        'a[href*="customerReviews"]',
        'a.a-size-small.a-link-normal',
        '.a-size-small',
    ],
    bought: [
        '[data-cy="social-proofing-faceout-title"]',
        '[data-csa-c-content-id*="social-proofing" i]',
        '[data-component-type*="social-proofing" i]',
        ".a-size-base.a-color-secondary",
    ],
    heading: [
        "#zg_banner_text",
        "h1",
        "h2",
    ],
    selectedCategory: [
        "#zg_browseRoot .zg_selected",
        ".zg-browse-group .zg_selected",
        '[aria-current="page"]',
        '[class*="zg-selected"]',
    ],
    nextPage: [
        ".a-pagination .a-last:not(.a-disabled) a",
        "li.a-last:not(.a-disabled) a",
        'a[aria-label="Next page" i]',
        'a[aria-label="Go to next page" i]',
    ],
    previousPage: [
        ".a-pagination .a-first:not(.a-disabled) a",
        "li.a-first:not(.a-disabled) a",
        'a[aria-label="Previous page" i]',
    ],
    paginationItems: [
        ".a-pagination li",
        ".a-pagination a",
    ],
    location: ["#glow-ingress-line2", "#glow-ingress-block"],
};
},
"marketplaces/amazon/search/selectors.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_SEARCH_SELECTORS = exports.AMAZON_SEARCH_SELECTOR_VERSION = void 0;
/**
 * Central selector registry for Amazon US search result pages.
 * Keep selectors ordered from most specific/current to broad fallback.
 * Every DOM change should first be represented by an HTML fixture and test.
 */
exports.AMAZON_SEARCH_SELECTOR_VERSION = "amazon-us-search-v7";
exports.AMAZON_SEARCH_SELECTORS = {
    resultContainer: [
        "div.s-main-slot",
        "[data-component-type='s-search-results']",
        "main"
    ],
    productCard: [
        '[data-component-type="s-search-result"][data-asin]',
        'div.s-result-item[data-asin]'
    ],
    title: [
        // Current Amazon desktop layout places a brand heading before the real
        // product title. Only accept H2 text that is inside the product link.
        '[data-cy="title-recipe"] > a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2 span',
        '[data-cy="title-recipe"] > a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2',
        '[data-cy="title-recipe"] a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2 span',
        '[data-cy="title-recipe"] a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2',
        'a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2 span',
        'a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal h2',
        // Older Search layout: H2 wraps the product anchor.
        'h2 a[href] span',
        'h2 a[href]'
    ],
    productLink: [
        '[data-cy="title-recipe"] > a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal[href]',
        '[data-cy="title-recipe"] a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal[href]',
        'a.a-link-normal.s-line-clamp-3.s-link-style.a-text-normal[href]',
        'h2 a[href]',
        'a[href*="/sspa/click"]',
        'a[href*="/dp/"]'
    ],
    image: [
        "img.s-image",
        '[data-component-type="s-product-image"] img',
        "img[data-image-latency]"
    ],
    rating: [
        "i.a-icon-star-small span.a-icon-alt",
        "span.a-icon-alt",
        '[aria-label*="out of 5 stars" i]'
    ],
    reviewCount: [
        'a[aria-label*="ratings" i]',
        'a[href*="#customerReviews"][aria-label]',
        'a[href*="customerReviews"][aria-label]',
        'a[href*="#customerReviews"] span',
        'a[href*="customerReviews"] span',
        'a[aria-label*="ratings" i] span',
        ".s-underline-text"
    ],
    bought: [
        '[data-cy="social-proofing-faceout-title"]',
        '[data-csa-c-content-id*="social-proofing" i]',
        '[data-component-type*="social-proofing" i]',
        '.a-row.a-size-base .a-size-base.a-color-secondary',
        '.a-size-base.a-color-secondary'
    ],
    sponsored: [
        '[data-csa-c-asintype="SPONSORED"]',
        ".AdHolder",
        '[aria-label="Sponsored"]',
        '[aria-label^="Sponsored" i]',
        ".puis-sponsored-label-text",
        '[data-component-type="s-sponsored-label-info-icon"]'
    ],
    badges: [
        ".a-badge-text",
        '[data-a-badge-color] .a-badge-text',
        ".a-color-state"
    ],
    location: ["#glow-ingress-line2", "#glow-ingress-block"],
    keywordInput: ["#twotabsearchtextbox", 'input[name="field-keywords"]'],
    category: [
        "#searchDropdownBox option:checked",
        "#searchDropdownBox option[selected]",
        ".nav-search-label",
        "#nav-search-label-id"
    ],
    sortLabel: [
        "span.a-dropdown-prompt",
        '#s-result-sort-select option:checked',
        '[data-action="a-dropdown-button"] .a-dropdown-prompt'
    ],
    resultSummary: [
        "div.a-section.a-spacing-small.a-spacing-top-small span",
        '[data-component-type="s-result-info-bar"] h2',
        ".s-desktop-toolbar .a-size-base",
        ".s-breadcrumb span"
    ],
    currentPage: [
        ".s-pagination-item.s-pagination-selected",
        ".s-pagination-selected"
    ],
    nextPage: [
        "a.s-pagination-next:not(.s-pagination-disabled)",
        'a[aria-label="Go to next page"]'
    ],
    previousPage: [
        "a.s-pagination-previous:not(.s-pagination-disabled)",
        'a[aria-label="Go to previous page"]'
    ],
    paginationItems: [
        ".s-pagination-strip .s-pagination-item",
        ".s-pagination-container .s-pagination-item"
    ]
};
},
"marketplaces/amazon/listing/selectors.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_LISTING_SELECTOR_VERSION = void 0;
const best_sellers_selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
const search_selectors_1 = require("marketplaces/amazon/search/selectors.js");
exports.AMAZON_LISTING_SELECTOR_VERSION = `listing:${search_selectors_1.AMAZON_SEARCH_SELECTOR_VERSION}|${best_sellers_selectors_1.AMAZON_BEST_SELLERS_SELECTOR_VERSION}`;
},
"shared/runtime/responses.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRuntimeSuccess = createRuntimeSuccess;
exports.createRuntimeFailure = createRuntimeFailure;
const contracts_1 = require("domain/contracts/index.js");
const utils_1 = require("shared/utils/index.js");
function createRuntimeSuccess(type, requestId, data) {
    return {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId,
        type,
        result: { ok: true, data },
        sentAt: (0, utils_1.nowIso)()
    };
}
function createRuntimeFailure(type, requestId, error) {
    return {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId,
        type,
        result: { ok: false, error },
        sentAt: (0, utils_1.nowIso)()
    };
}
},
"shared/runtime/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/runtime/responses.js"), exports);
},
"shared/validation/helpers.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationCollector = void 0;
exports.isRecord = isRecord;
exports.isIsoDateTime = isIsoDateTime;
exports.isAmazonUrl = isAmazonUrl;
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
class ValidationCollector {
    issues = [];
    add(path, code, message) {
        this.issues.push({ path, code, message });
    }
    requireRecord(value, path) {
        if (!isRecord(value)) {
            this.add(path, "invalid_type", "Expected an object");
            return null;
        }
        return value;
    }
    requireString(value, path, allowEmpty = false) {
        if (typeof value !== "string") {
            this.add(path, "invalid_type", "Expected a string");
            return null;
        }
        if (!allowEmpty && value.trim().length === 0) {
            this.add(path, "too_small", "String must not be empty");
            return null;
        }
        return value;
    }
    requireBoolean(value, path) {
        if (typeof value !== "boolean") {
            this.add(path, "invalid_type", "Expected a boolean");
            return null;
        }
        return value;
    }
    requireFiniteNumber(value, path) {
        if (typeof value !== "number" || !Number.isFinite(value)) {
            this.add(path, "invalid_type", "Expected a finite number");
            return null;
        }
        return value;
    }
    requireInteger(value, path, options = {}) {
        const parsed = this.requireFiniteNumber(value, path);
        if (parsed === null)
            return null;
        if (!Number.isInteger(parsed)) {
            this.add(path, "invalid_integer", "Expected an integer");
            return null;
        }
        if (options.min !== undefined && parsed < options.min) {
            this.add(path, "too_small", `Must be at least ${options.min}`);
        }
        if (options.max !== undefined && parsed > options.max) {
            this.add(path, "too_big", `Must be at most ${options.max}`);
        }
        return parsed;
    }
    requireArray(value, path) {
        if (!Array.isArray(value)) {
            this.add(path, "invalid_type", "Expected an array");
            return null;
        }
        return value;
    }
    requireEnum(value, allowed, path) {
        if (typeof value !== "string" || !allowed.includes(value)) {
            this.add(path, "invalid_enum", `Expected one of: ${allowed.join(", ")}`);
            return null;
        }
        return value;
    }
    rejectUnknownKeys(record, allowed, path = "$") {
        const allowedSet = new Set(allowed);
        for (const key of Object.keys(record)) {
            if (!allowedSet.has(key)) {
                this.add(path === "$" ? key : `${path}.${key}`, "unknown_key", "Unknown field");
            }
        }
    }
}
exports.ValidationCollector = ValidationCollector;
function isIsoDateTime(value) {
    return /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value));
}
function isAmazonUrl(value) {
    try {
        return /(?:^|\.)amazon\.com$/i.test(new URL(value).hostname);
    }
    catch {
        return false;
    }
}
},
"shared/validation/result.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContractValidationError = void 0;
exports.success = success;
exports.failure = failure;
exports.unwrapValidation = unwrapValidation;
class ContractValidationError extends Error {
    issues;
    constructor(message, issues) {
        super(message);
        this.name = "ContractValidationError";
        this.issues = issues;
    }
}
exports.ContractValidationError = ContractValidationError;
function success(value) {
    return { ok: true, value };
}
function failure(issues) {
    return { ok: false, issues };
}
function unwrapValidation(result, label) {
    if (result.ok)
        return result.value;
    throw new ContractValidationError(`${label} is invalid`, result.issues);
}
},
"shared/validation/contracts.js": function(require, module, exports) {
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
},
"shared/validation/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("shared/validation/contracts.js"), exports);
__exportStar(require("shared/validation/helpers.js"), exports);
__exportStar(require("shared/validation/result.js"), exports);
},
"infrastructure/chrome/amazon-tab.js": function(require, module, exports) {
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
},
"infrastructure/chrome/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("infrastructure/chrome/amazon-tab.js"), exports);
},
"infrastructure/storage/indexed-db.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upsertProductSnapshots = upsertProductSnapshots;
exports.replaceProductSnapshotsForPage = replaceProductSnapshotsForPage;
exports.listProductsByJob = listProductsByJob;
exports.getProduct = getProduct;
exports.putPageScan = putPageScan;
exports.putFilterEvaluations = putFilterEvaluations;
exports.listPassedProductIds = listPassedProductIds;
exports.setSelections = setSelections;
exports.listSelectedProductIds = listSelectedProductIds;
exports.deleteProductsByIds = deleteProductsByIds;
exports.deleteJobData = deleteJobData;
const contracts_1 = require("domain/contracts/index.js");
const services_1 = require("domain/services/index.js");
const STORE_PRODUCTS = "products";
const STORE_SNAPSHOTS = "snapshots";
const STORE_OCCURRENCES = "occurrences";
const STORE_PAGE_SCANS = "pageScans";
const STORE_FILTERS = "filterEvaluations";
const STORE_SELECTIONS = "selections";
const LEGACY_STORE_EXPORTS = "exportRuns";
let dbPromise = null;
function requestResult(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
    });
}
function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed"));
        transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
    });
}
function openDatabase() {
    if (dbPromise)
        return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(contracts_1.INDEXED_DB_NAME, contracts_1.INDEXED_DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
                const store = db.createObjectStore(STORE_SNAPSHOTS, { keyPath: "snapshotId" });
                store.createIndex("jobId", "jobId", { unique: false });
                store.createIndex("pageKey", "pageKey", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_PRODUCTS)) {
                const store = db.createObjectStore(STORE_PRODUCTS, { keyPath: "recordKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_OCCURRENCES)) {
                const store = db.createObjectStore(STORE_OCCURRENCES, { keyPath: "occurrenceId" });
                store.createIndex("jobId", "jobId", { unique: false });
                store.createIndex("productId", "productId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_PAGE_SCANS)) {
                const store = db.createObjectStore(STORE_PAGE_SCANS, { keyPath: "pageKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_FILTERS)) {
                const store = db.createObjectStore(STORE_FILTERS, { keyPath: "evaluationKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_SELECTIONS)) {
                const store = db.createObjectStore(STORE_SELECTIONS, { keyPath: "selectionKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (db.objectStoreNames.contains(LEGACY_STORE_EXPORTS)) {
                db.deleteObjectStore(LEGACY_STORE_EXPORTS);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("Cannot open IndexedDB"));
    });
    return dbPromise;
}
async function getAllByIndex(storeName, indexName, value) {
    const db = await openDatabase();
    const tx = db.transaction(storeName, "readonly");
    const done = transactionDone(tx);
    const request = tx.objectStore(storeName).index(indexName).getAll(value);
    const result = await requestResult(request);
    await done;
    return result;
}
async function deleteByJob(storeName, jobId) {
    const db = await openDatabase();
    const readTx = db.transaction(storeName, "readonly");
    const readDone = transactionDone(readTx);
    const keys = await requestResult(readTx.objectStore(storeName).index("jobId").getAllKeys(jobId));
    await readDone;
    if (!keys.length)
        return;
    const writeTx = db.transaction(storeName, "readwrite");
    const writeDone = transactionDone(writeTx);
    const store = writeTx.objectStore(storeName);
    keys.forEach((key) => store.delete(key));
    await writeDone;
}
async function upsertProductSnapshots(jobId, snapshots) {
    const existing = await listProductsByJob(jobId);
    const existingOccurrences = await getAllByIndex(STORE_OCCURRENCES, "jobId", jobId);
    const occurrenceIds = new Set(existingOccurrences.map((occurrence) => occurrence.occurrenceId));
    const byKey = new Map(existing.map((record) => [record.recordKey, record]));
    const output = [];
    for (const snapshot of snapshots) {
        const recordKey = `${jobId}|${snapshot.productId}`;
        const current = byKey.get(recordKey) ?? null;
        const duplicateOccurrence = occurrenceIds.has(snapshot.occurrence.occurrenceId);
        let merged = (0, services_1.mergeProductSnapshot)(current, snapshot);
        if (duplicateOccurrence && current)
            merged = { ...merged, occurrenceCount: current.occurrenceCount };
        occurrenceIds.add(snapshot.occurrence.occurrenceId);
        byKey.set(recordKey, merged);
        output.push(merged);
    }
    const db = await openDatabase();
    const tx = db.transaction([STORE_PRODUCTS, STORE_OCCURRENCES, STORE_SNAPSHOTS], "readwrite");
    const done = transactionDone(tx);
    const productStore = tx.objectStore(STORE_PRODUCTS);
    const occurrenceStore = tx.objectStore(STORE_OCCURRENCES);
    const snapshotStore = tx.objectStore(STORE_SNAPSHOTS);
    output.forEach((record) => productStore.put(record));
    snapshots.forEach((snapshot) => {
        occurrenceStore.put(snapshot.occurrence);
        snapshotStore.put({ ...snapshot, pageKey: `${jobId}|${snapshot.occurrence.pageNumber}` });
    });
    await done;
    return output;
}
/**
 * Replace the accepted snapshot set for one Best Sellers page. Product ranks
 * are unique per ranking page, so stale products whose primary placement is
 * this page are removed before the fresh page generation is inserted. Other
 * pages remain untouched, including jobs created before the snapshot store was
 * introduced in v1.1.3.
 */
async function replaceProductSnapshotsForPage(jobId, pageNumber, snapshots) {
    const products = await listProductsByJob(jobId);
    const staleProductIds = products
        .filter((product) => product.primaryPlacement.pageNumber === pageNumber)
        .map((product) => product.productId);
    if (staleProductIds.length)
        await deleteProductsByIds(jobId, staleProductIds);
    const [occurrences, storedSnapshots] = await Promise.all([
        getAllByIndex(STORE_OCCURRENCES, "jobId", jobId),
        getAllByIndex(STORE_SNAPSHOTS, "jobId", jobId),
    ]);
    const pageKey = `${jobId}|${pageNumber}`;
    const occurrenceKeys = occurrences
        .filter((occurrence) => occurrence.pageNumber === pageNumber)
        .map((occurrence) => occurrence.occurrenceId);
    const snapshotKeys = storedSnapshots
        .filter((snapshot) => snapshot.pageKey === pageKey)
        .map((snapshot) => snapshot.snapshotId);
    if (occurrenceKeys.length || snapshotKeys.length) {
        const db = await openDatabase();
        const tx = db.transaction([STORE_OCCURRENCES, STORE_SNAPSHOTS], "readwrite");
        const done = transactionDone(tx);
        const occurrenceStore = tx.objectStore(STORE_OCCURRENCES);
        const snapshotStore = tx.objectStore(STORE_SNAPSHOTS);
        occurrenceKeys.forEach((key) => occurrenceStore.delete(key));
        snapshotKeys.forEach((key) => snapshotStore.delete(key));
        await done;
    }
    return upsertProductSnapshots(jobId, snapshots);
}
async function listProductsByJob(jobId) {
    const products = await getAllByIndex(STORE_PRODUCTS, "jobId", jobId);
    return products.sort((a, b) => {
        const aRank = a.primaryPlacement?.bestSellerRank;
        const bRank = b.primaryPlacement?.bestSellerRank;
        if (typeof aRank === "number" || typeof bRank === "number") {
            if (typeof aRank !== "number")
                return 1;
            if (typeof bRank !== "number")
                return -1;
            if (aRank !== bRank)
                return aRank - bRank;
        }
        const pageDelta = (a.primaryPlacement?.pageNumber ?? 1) - (b.primaryPlacement?.pageNumber ?? 1);
        if (pageDelta !== 0)
            return pageDelta;
        return (a.primaryPlacement?.visualPosition ?? 0) - (b.primaryPlacement?.visualPosition ?? 0);
    });
}
async function getProduct(jobId, productId) {
    const db = await openDatabase();
    const tx = db.transaction(STORE_PRODUCTS, "readonly");
    const done = transactionDone(tx);
    const value = await requestResult(tx.objectStore(STORE_PRODUCTS).get(`${jobId}|${productId}`));
    await done;
    return value ?? null;
}
async function putPageScan(record) {
    const db = await openDatabase();
    const tx = db.transaction(STORE_PAGE_SCANS, "readwrite");
    const done = transactionDone(tx);
    tx.objectStore(STORE_PAGE_SCANS).put({ ...record, pageKey: `${record.jobId}|${record.pageNumber}` });
    await done;
}
async function putFilterEvaluations(jobId, records) {
    await deleteByJob(STORE_FILTERS, jobId);
    const db = await openDatabase();
    const tx = db.transaction(STORE_FILTERS, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE_FILTERS);
    records.forEach((record) => store.put({ ...record, jobId, evaluationKey: `${jobId}|${record.productId}|${record.filterVersion}` }));
    await done;
}
async function listPassedProductIds(jobId) {
    const records = await getAllByIndex(STORE_FILTERS, "jobId", jobId);
    return records.filter((record) => record.passed).map((record) => record.productId);
}
async function setSelections(jobId, productIds, selected, updatedAt) {
    const db = await openDatabase();
    const tx = db.transaction(STORE_SELECTIONS, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE_SELECTIONS);
    productIds.forEach((productId) => {
        const record = {
            selectionKey: `${jobId}|${productId}`,
            jobId,
            productId,
            selected,
            updatedAt,
        };
        store.put(record);
    });
    await done;
    return productIds.length;
}
async function listSelectedProductIds(jobId) {
    const records = await getAllByIndex(STORE_SELECTIONS, "jobId", jobId);
    return records.filter((record) => record.selected).map((record) => record.productId);
}
async function deleteProductsByIds(jobId, productIds) {
    if (!productIds.length)
        return 0;
    const ids = new Set(productIds);
    const [occurrences, snapshots, filters, selections] = await Promise.all([
        getAllByIndex(STORE_OCCURRENCES, "jobId", jobId),
        getAllByIndex(STORE_SNAPSHOTS, "jobId", jobId),
        getAllByIndex(STORE_FILTERS, "jobId", jobId),
        getAllByIndex(STORE_SELECTIONS, "jobId", jobId),
    ]);
    const db = await openDatabase();
    const tx = db.transaction([STORE_PRODUCTS, STORE_SNAPSHOTS, STORE_OCCURRENCES, STORE_FILTERS, STORE_SELECTIONS], "readwrite");
    const done = transactionDone(tx);
    const productsStore = tx.objectStore(STORE_PRODUCTS);
    const snapshotsStore = tx.objectStore(STORE_SNAPSHOTS);
    const occurrencesStore = tx.objectStore(STORE_OCCURRENCES);
    const filtersStore = tx.objectStore(STORE_FILTERS);
    const selectionsStore = tx.objectStore(STORE_SELECTIONS);
    productIds.forEach((productId) => productsStore.delete(`${jobId}|${productId}`));
    snapshots
        .filter((record) => ids.has(record.productId))
        .forEach((record) => snapshotsStore.delete(record.snapshotId));
    occurrences
        .filter((record) => ids.has(record.productId))
        .forEach((record) => occurrencesStore.delete(record.occurrenceId));
    filters
        .filter((record) => ids.has(record.productId))
        .forEach((record) => filtersStore.delete(record.evaluationKey));
    selections
        .filter((record) => ids.has(record.productId))
        .forEach((record) => selectionsStore.delete(record.selectionKey));
    await done;
    return productIds.length;
}
async function deleteJobData(jobId) {
    await Promise.all([
        deleteByJob(STORE_PRODUCTS, jobId),
        deleteByJob(STORE_SNAPSHOTS, jobId),
        deleteByJob(STORE_OCCURRENCES, jobId),
        deleteByJob(STORE_PAGE_SCANS, jobId),
        deleteByJob(STORE_FILTERS, jobId),
        deleteByJob(STORE_SELECTIONS, jobId),
    ]);
}
},
"infrastructure/storage/local-state.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getActiveJob = getActiveJob;
exports.saveActiveJob = saveActiveJob;
exports.clearActiveJob = clearActiveJob;
exports.listRecentJobs = listRecentJobs;
exports.cleanupLegacyLocalState = cleanupLegacyLocalState;
const services_1 = require("domain/services/index.js");
const ACTIVE_JOB_KEY = "aps.activeJob";
const RECENT_JOBS_KEY = "aps.recentJobs";
const LEGACY_SETTINGS_KEY = "aps.settings";
async function getActiveJob() {
    const result = await chrome.storage.local.get(ACTIVE_JOB_KEY);
    const raw = result[ACTIVE_JOB_KEY];
    const migrated = (0, services_1.migrateStoredScanJob)(raw);
    if (!migrated)
        return null;
    const rawJob = raw;
    if (rawJob?.schemaVersion !== migrated.schemaVersion
        || rawJob?.dataPolicyVersion !== migrated.dataPolicyVersion
        || !rawJob?.resultFilters) {
        await chrome.storage.local.set({ [ACTIVE_JOB_KEY]: migrated });
    }
    return migrated;
}
async function saveActiveJob(job) {
    const summaries = await listRecentJobs(20);
    const next = [(0, services_1.summarizeJob)(job), ...summaries.filter((item) => item.id !== job.id)].slice(0, 20);
    await chrome.storage.local.set({
        [ACTIVE_JOB_KEY]: job,
        [RECENT_JOBS_KEY]: next,
    });
}
async function clearActiveJob(jobId) {
    const active = await getActiveJob();
    if (active?.id === jobId)
        await chrome.storage.local.remove(ACTIVE_JOB_KEY);
}
async function listRecentJobs(limit) {
    const result = await chrome.storage.local.get(RECENT_JOBS_KEY);
    const jobs = result[RECENT_JOBS_KEY] ?? [];
    return jobs.slice(0, limit);
}
/** Remove settings persisted by versions that supported Google Sheets export. */
async function cleanupLegacyLocalState() {
    await chrome.storage.local.remove(LEGACY_SETTINGS_KEY);
}
},
"infrastructure/storage/index.js": function(require, module, exports) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("infrastructure/storage/indexed-db.js"), exports);
__exportStar(require("infrastructure/storage/local-state.js"), exports);
},
"shared/i18n/index.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LOCALE_STORAGE_KEY = exports.SUPPORTED_LOCALES = exports.DEFAULT_LOCALE = void 0;
exports.normalizeLocale = normalizeLocale;
exports.detectBrowserLocale = detectBrowserLocale;
exports.translate = translate;
exports.runtimeErrorTranslationKey = runtimeErrorTranslationKey;
exports.warningTranslationKey = warningTranslationKey;

exports.DEFAULT_LOCALE = "en";
exports.SUPPORTED_LOCALES = ["en", "vi"];
exports.LOCALE_STORAGE_KEY = "aps.locale";

const messages = {
    en: {
        "brand.short": "Amazon Product Scanner",
        "language.label": "Language",
        "tabs.results": "Products",
        "tabs.settings": "Settings",
        "nav.aria": "Side Panel navigation",
        "job.panelAria": "Scan job status",
        "job.details": "Details",
        "stats.pages": "Pages",
        "stats.notStarted": "Not started",
        "stats.checked": "Checked",
        "stats.cardsRead": "Cards parsed successfully",
        "stats.saved": "Saved",
        "stats.afterDedupe": "After dedupe",
        "stats.results": "Results",
        "stats.afterFilter": "After filters",
        "stats.rejected": "Rejected",
        "stats.failedScan": "Did not match scan criteria",
        "stats.selected": "Selected",
        "stats.readyExport": "Ready to export",
        "stats.reload": "Needs retry",
        "stats.partialError": "Partial / error",
        "results.productNoun": "products",
        "results.noResults": "No scan results yet.",
        "results.selectVisible": "Select visible",
        "results.unselectVisible": "Unselect",
        "results.searchAria": "Search product titles",
        "results.searchPlaceholder": "Search titles…",
        "results.viewAria": "Result view",
        "results.viewPassed": "Filtered",
        "results.viewAll": "All collected",
        "results.viewSelected": "Selected",
        "results.sortAria": "Sort products",
        "sort.default": "Default",
        "sort.rankAsc": "Rank low → high",
        "sort.rankDesc": "Rank high → low",
        "sort.priceAsc": "Price low → high",
        "sort.priceDesc": "Price high → low",
        "sort.ratingDesc": "Rating high → low",
        "sort.ratingAsc": "Rating low → high",
        "sort.reviewsDesc": "Reviews high → low",
        "sort.reviewsAsc": "Reviews low → high",
        "sort.boughtDesc": "Bought high → low",
        "sort.boughtAsc": "Bought low → high",
        "filters.button": "Filters",
        "filters.titleChip": "Title: {value}",
        "filters.ratingChip": "Rating {value}+",
        "filters.reviewsChip": "Reviews {value}+",
        "filters.price": "Price within scanned range",
        "filters.rating": "Minimum rating",
        "filters.reviews": "Minimum reviews",
        "filters.scope": "Result filters can only narrow the scanned range.",
        "filters.apply": "Apply filters",
        "filters.applyChanges": "Apply changes",
        "filters.reset": "Reset to scan criteria",
        "selection.allVisible": "Select all visible",
        "selection.selected": "{count} selected",
        "selection.selectedVisible": "{selected}/{total} selected",
        "empty.noProducts": "No products yet. Open Settings to start a scan.",
        "empty.noProductsInView": "No products in the current view. Change the view or adjust filters.",
        "export.scopeAria": "Export data scope",
        "export.selected": "Selected products",
        "export.filtered": "Filtered results",
        "export.all": "All products",
        "export.button": "Export Excel",
        "settings.createJob": "Create scan job",
        "settings.syncTab": "↻ Sync tab",
        "settings.detectingTab": "Detecting the current Amazon tab…",
        "settings.openAmazon": "Open Amazon ↗",
        "settings.noUrl": "No URL",
        "settings.urlLabel": "Amazon Search / Best Sellers URL",
        "settings.urlPlaceholder": "Open Amazon Search or Best Sellers in the current tab",
        "settings.criteriaAria": "Scan criteria",
        "settings.startPage": "Start page",
        "settings.pagesToScan": "Pages to scan",
        "settings.maxProducts": "Product limit",
        "settings.priceMin": "Min Price ($)",
        "settings.priceMax": "Max Price ($) · Default $15",
        "settings.ratingMin": "Min Rating",
        "settings.reviewsMin": "Min Reviews",
        "settings.exclusions": "Product exclusion criteria",
        "settings.exclusionsHelp": "The system always excludes titles containing Amazon Grocery. Add more keywords separated by commas.",
        "settings.excludeTitle": "Exclude title containing",
        "settings.excludeTitlePlaceholder": "Example: Amazon Fresh, Renewed",
        "settings.excludeCategory": "Exclude category containing",
        "settings.excludeCategoryPlaceholder": "Example: Books, Electronics",
        "actions.start": "▶ Start scan",
        "actions.rescanNew": "↻ Rescan with new criteria",
        "actions.rescan": "↻ Rescan this job",
        "actions.pause": "Ⅱ Pause",
        "actions.resume": "▶ Resume",
        "actions.stop": "■ Stop",
        "actions.retry": "↻ Retry failed pages",
        "actions.clear": "Delete job",
        "app.checkingTab": "Checking tab",
        "app.ready": "Ready",
        "app.scanningSearch": "Scanning Search directly",
        "app.scanningBestSellers": "Scanning Best Sellers directly",
        "app.scanningAmazon": "Scanning Amazon",
        "app.noAmazonTab": "No Amazon tab",
        "app.unsupportedPage": "Unsupported page",
        "app.tabReady": "Amazon tab ready",
        "app.scanning": "Scanning",
        "app.needsAttention": "Needs Attention",
        "app.partialScan": "Partial Scan",
        "app.scanComplete": "Scan Complete",
        "tab.notAmazon": "The current tab is not Amazon. Open Amazon Search or Best Sellers.",
        "tab.unsupported": "The current Amazon tab is not a supported Search or Best Sellers page.",
        "tab.ready": "Current tab ready · {title}",
        "tab.required": "Open the Amazon Search or Best Sellers tab you want to scan.",
        "tab.requiredSupported": "The current Amazon tab is not a supported Search or Best Sellers page.",
        "validation.currentPriceLabel": "Current price",
        "validation.ratingLabel": "Rating",
        "validation.reviewsLabel": "Reviews",
        "validation.range": "{label}: Min cannot be greater than Max.",
        "validation.ratingRange": "Min Rating must be between 0 and 5.",
        "validation.priceMin": "Min Price cannot be below 0.",
        "validation.priceMaxRequired": "Max Price is required.",
        "validation.priceMax": "Max Price cannot be below 0.",
        "validation.reviewsMin": "Min Reviews cannot be below 0.",
        "filters.priceRange": "Price within scanned range (${min}–${max})",
        "filters.ratingFloor": "Minimum rating · Not below {min}",
        "filters.reviewsFloor": "Minimum reviews · Not below {min}",
        "filters.scopeDetailed": "Result filters may only narrow collected data: price ${min}–${max}, rating {rating}+, reviews {reviews}+. To broaden the criteria, run a new scan.",
        "filters.dirty": "{view} · Filter changes have not been applied.",
        "filters.outsideScan": "Result filters can only narrow the original scan criteria. Change the scan criteria above and run the scan again.",
        "job.searchFallback": "Amazon Search Job",
        "job.bestSellersPrefix": "Best Sellers",
        "job.pageRange": "Page {start}–{end}",
        "job.summary": "{completed}/{planned} pages · {checked} checked · {saved} saved",
        "job.processingPage": "Processing page {page}",
        "job.finished": "Finished",
        "job.waiting": "Waiting",
        "job.stateConflict": "STATE CONFLICT",
        "job.status.pending": "PENDING",
        "job.status.queued": "QUEUED",
        "job.status.initializing": "INITIALIZING",
        "job.status.running": "RUNNING",
        "job.status.pause-requested": "PAUSING",
        "job.status.paused": "PAUSED",
        "job.status.stop-requested": "STOPPING",
        "job.status.stopped": "STOPPED",
        "job.status.completed": "COMPLETED",
        "job.status.partial": "PARTIAL",
        "job.status.failed": "FAILED",
        "job.status.blocked": "BLOCKED",
        "page.status.pending": "pending",
        "page.status.loading": "loading",
        "page.status.parsing": "parsing",
        "page.status.completed": "completed",
        "page.status.partial": "partial",
        "page.status.failed": "failed",
        "page.status.blocked": "blocked",
        "page.status.skipped": "skipped",
        "page.partialTitle": "Incomplete load: {loaded}/{target}{missing} · Retry cycle {cycle}",
        "page.missingRanks": " · Missing {ranks}",
        "page.attemptsTitle": "Attempts: {attempts} · Retry cycle {cycle}",
        "product.selectAria": "Select {name}",
        "product.unknownTitle": "Title unavailable",
        "product.reviews": "{count} reviews",
        "product.rank": "Rank #{rank}",
        "message.invalidResponse": "The extension returned an invalid response.",
        "message.readJobFailed": "Could not read job status.",
        "message.bestSellersRootUnsupported": "The /gp/bestsellers page is an Amazon-wide hub. Open a specific Best Sellers department or category.",
        "message.onlySupportedPages": "Only Amazon Search (/s) and Amazon Best Sellers (/zgbs/{department}/...) are supported.",
        "message.invalidAmazonUrl": "Invalid Amazon URL.",
        "message.unsupportedAmazonUrl": "This Amazon URL is not supported.",
        "message.searchJobCreated": "Search job created. The extension will fetch HTML directly; you may switch tabs as long as the source Amazon tab remains open.",
        "message.bestSellersJobCreated": "Best Sellers job created. Direct HTML + ACP will run in the background; no scrolling or visible-tab wait is required.",
        "message.createJobFailed": "Could not create the scan job.",
        "job.action.pause": "Pause",
        "job.action.resume": "Resume",
        "job.action.stop": "Stop",
        "job.action.retry-failed-pages": "Retry failed pages",
        "message.jobActionSent": "{action} request sent.",
        "message.updateJobFailed": "Could not update the job.",
        "message.clearConfirm": "Delete all results and history for the current job?",
        "message.jobCleared": "Job and product data deleted.",
        "message.clearJobFailed": "Could not delete the job.",
        "message.filtersUpdated": "Filters updated. Showing {passed}/{total} matching products.",
        "message.applyFiltersFailed": "Could not apply filters.",
        "message.filtersReset": "Result filters reset to scan criteria: {passed}/{total} products.",
        "message.resetFiltersFailed": "Could not reset result filters.",
        "message.selectionFailed": "Could not update selection.",
        "message.noExportProducts": "No products are available in the selected Excel export scope.",
        "message.exportCreated": "Created {fileName} · {count} products",
        "message.exportSuccess": "Exported {count} products to Excel.",
        "message.exportFailed": "Could not create the Excel file.",
        "action.openExtension": "Open Amazon Product Scanner",
        "runtime.TAB_NOT_FOUND": "The Amazon tab used for scanning is no longer available.",
        "runtime.TAB_NOT_ACTIVE": "The source Amazon tab is no longer the active source. Return to that tab and create the scan job again.",
        "runtime.INVALID_AMAZON_SEARCH_URL": "Could not create a valid Amazon Search / Best Sellers page URL.",
        "runtime.UNSUPPORTED_PAGE": "The current page is not a supported Amazon Search or Best Sellers page.",
        "runtime.ROBOT_CHECK_DETECTED": "Amazon requested a Robot Check. The job stopped for manual action.",
        "runtime.ACCESS_DENIED_DETECTED": "Amazon denied access to the current page. The job stopped.",
        "runtime.DIRECT_SEARCH_FETCH_TIMEOUT": "Direct Search HTML timed out.",
        "runtime.DIRECT_BEST_SELLERS_FETCH_TIMEOUT": "Direct Best Sellers HTML / ACP timed out.",
        "runtime.DIRECT_SEARCH_FETCH_FAILED": "Could not fetch Amazon Search directly.",
        "runtime.DIRECT_BEST_SELLERS_FETCH_FAILED": "Could not fetch Amazon Best Sellers directly.",
        "runtime.BEST_SELLERS_PARTIAL_LOAD": "Amazon Best Sellers returned a partial result. Retry the affected page.",
        "runtime.JOB_NOT_FOUND": "Job not found.",
        "runtime.JOB_STATE_CONFLICT": "The job state changed and this action cannot be completed.",
        "runtime.VALIDATION_FAILED": "The request is not valid for the current scan state.",
        "runtime.UNKNOWN_ERROR": "An unexpected error occurred.",
        "warning.BEST_SELLERS_PARTIAL_LOAD": "Best Sellers returned a partial result.",
        "warning.BEST_SELLERS_RANK_ASIN_VALIDATION_FAILED": "Best Sellers rank / ASIN verification did not fully match Amazon metadata.",
        "warning.BEST_SELLERS_ACP_CONTEXT_MISSING": "Could not find the ACP context needed to load the rest of Best Sellers.",
        "warning.BEST_SELLERS_METADATA_NOT_FOUND": "Could not find Best Sellers metadata used for verification.",
        "warning.SEARCH_CONTAINER_NOT_FOUND": "Could not find product cards on the Amazon page.",
        "warning.NO_PRODUCTS_FOUND": "No products were found on the Amazon Search page.",
        "warning.ROBOT_CHECK_DETECTED": "Amazon is showing Robot Check.",
        "warning.ACCESS_DENIED_DETECTED": "Amazon denied access to the page.",
        "warning.UNSUPPORTED_PAGE": "The current Amazon page is not supported."
    },
    vi: {
        "brand.short": "Quét Sản Phẩm Amazon",
        "language.label": "Ngôn ngữ",
        "tabs.results": "Sản phẩm",
        "tabs.settings": "Cài đặt",
        "nav.aria": "Điều hướng Side Panel",
        "job.panelAria": "Trạng thái scan job",
        "job.details": "Chi tiết",
        "stats.pages": "Trang",
        "stats.notStarted": "Chưa chạy",
        "stats.checked": "Đã kiểm tra",
        "stats.cardsRead": "Card đọc thành công",
        "stats.saved": "Đã lưu",
        "stats.afterDedupe": "Sau dedupe",
        "stats.results": "Kết quả",
        "stats.afterFilter": "Sau bộ lọc",
        "stats.rejected": "Bị loại",
        "stats.failedScan": "Không đạt scan",
        "stats.selected": "Đã chọn",
        "stats.readyExport": "Sẵn sàng xuất",
        "stats.reload": "Cần tải lại",
        "stats.partialError": "Partial / lỗi",
        "results.productNoun": "sản phẩm",
        "results.noResults": "Chưa có kết quả quét.",
        "results.selectVisible": "Chọn hiển thị",
        "results.unselectVisible": "Bỏ chọn",
        "results.searchAria": "Tìm trong tiêu đề sản phẩm",
        "results.searchPlaceholder": "Tìm trong title…",
        "results.viewAria": "Chế độ xem kết quả",
        "results.viewPassed": "Theo bộ lọc",
        "results.viewAll": "Tất cả đã lấy",
        "results.viewSelected": "Đã chọn",
        "results.sortAria": "Sắp xếp sản phẩm",
        "sort.default": "Mặc định",
        "sort.rankAsc": "Hạng thấp → cao",
        "sort.rankDesc": "Hạng cao → thấp",
        "sort.priceAsc": "Giá thấp → cao",
        "sort.priceDesc": "Giá cao → thấp",
        "sort.ratingDesc": "Đánh giá cao → thấp",
        "sort.ratingAsc": "Đánh giá thấp → cao",
        "sort.reviewsDesc": "Lượt đánh giá cao → thấp",
        "sort.reviewsAsc": "Lượt đánh giá thấp → cao",
        "sort.boughtDesc": "Lượt mua cao → thấp",
        "sort.boughtAsc": "Lượt mua thấp → cao",
        "filters.button": "Bộ lọc",
        "filters.titleChip": "Tiêu đề: {value}",
        "filters.ratingChip": "Đánh giá {value}+",
        "filters.reviewsChip": "Lượt đánh giá {value}+",
        "filters.price": "Giá trong phạm vi đã quét",
        "filters.rating": "Đánh giá tối thiểu",
        "filters.reviews": "Lượt đánh giá tối thiểu",
        "filters.scope": "Bộ lọc kết quả chỉ thu hẹp phạm vi đã quét.",
        "filters.apply": "Áp dụng bộ lọc",
        "filters.applyChanges": "Áp dụng thay đổi",
        "filters.reset": "Đặt lại theo scan",
        "selection.allVisible": "Chọn tất cả đang hiển thị",
        "selection.selected": "{count} đã chọn",
        "selection.selectedVisible": "{selected}/{total} đã chọn",
        "empty.noProducts": "Chưa có sản phẩm. Mở Cài đặt để bắt đầu quét.",
        "empty.noProductsInView": "Không có sản phẩm trong chế độ xem hiện tại. Hãy đổi chế độ xem hoặc điều chỉnh bộ lọc.",
        "export.scopeAria": "Phạm vi xuất dữ liệu",
        "export.selected": "Sản phẩm đã chọn",
        "export.filtered": "Theo bộ lọc kết quả",
        "export.all": "Tất cả sản phẩm",
        "export.button": "Xuất Excel",
        "settings.createJob": "Tạo tác vụ quét",
        "settings.syncTab": "↻ Đồng bộ tab",
        "settings.detectingTab": "Đang nhận diện tab Amazon hiện tại…",
        "settings.openAmazon": "Mở Amazon ↗",
        "settings.noUrl": "Chưa có URL",
        "settings.urlLabel": "Amazon Search / Best Sellers URL",
        "settings.urlPlaceholder": "Hãy mở Amazon Search hoặc Best Sellers trong tab hiện tại",
        "settings.criteriaAria": "Tiêu chí quét",
        "settings.startPage": "Trang bắt đầu",
        "settings.pagesToScan": "Số trang quét",
        "settings.maxProducts": "Giới hạn sản phẩm",
        "settings.priceMin": "Giá Min ($)",
        "settings.priceMax": "Giá Max ($) · Mặc định $15",
        "settings.ratingMin": "Đánh giá tối thiểu",
        "settings.reviewsMin": "Lượt đánh giá tối thiểu",
        "settings.exclusions": "Tiêu chí loại bỏ sản phẩm",
        "settings.exclusionsHelp": "Hệ thống luôn loại title chứa Amazon Grocery. Có thể thêm keyword, phân cách bằng dấu phẩy.",
        "settings.excludeTitle": "Loại title chứa",
        "settings.excludeTitlePlaceholder": "Ví dụ: Amazon Fresh, Renewed",
        "settings.excludeCategory": "Loại category chứa",
        "settings.excludeCategoryPlaceholder": "Ví dụ: Books, Electronics",
        "actions.start": "▶ Bắt đầu quét",
        "actions.rescanNew": "↻ Quét lại với tiêu chí mới",
        "actions.rescan": "↻ Quét lại job này",
        "actions.pause": "Ⅱ Tạm dừng",
        "actions.resume": "▶ Tiếp tục",
        "actions.stop": "■ Dừng",
        "actions.retry": "↻ Thử lại trang lỗi",
        "actions.clear": "Xóa tác vụ",
        "app.checkingTab": "Đang kiểm tra tab",
        "app.ready": "Sẵn sàng",
        "app.scanningSearch": "Đang quét Search trực tiếp",
        "app.scanningBestSellers": "Đang quét Best Sellers trực tiếp",
        "app.scanningAmazon": "Đang quét Amazon",
        "app.noAmazonTab": "Chưa có tab Amazon",
        "app.unsupportedPage": "Trang chưa hỗ trợ",
        "app.tabReady": "Tab Amazon sẵn sàng",
        "app.scanning": "Đang quét",
        "app.needsAttention": "Cần xử lý",
        "app.partialScan": "Quét một phần",
        "app.scanComplete": "Quét hoàn tất",
        "tab.notAmazon": "Tab hiện tại không phải Amazon. Hãy mở Amazon Search hoặc Best Sellers.",
        "tab.unsupported": "Tab Amazon hiện tại chưa phải Search hoặc Best Sellers được hỗ trợ.",
        "tab.ready": "Tab hiện tại sẵn sàng · {title}",
        "tab.required": "Hãy mở tab Amazon Search hoặc Best Sellers cần quét.",
        "tab.requiredSupported": "Tab Amazon hiện tại chưa phải Search hoặc Best Sellers được hỗ trợ.",
        "validation.currentPriceLabel": "Giá hiện tại",
        "validation.ratingLabel": "Đánh giá",
        "validation.reviewsLabel": "Lượt đánh giá",
        "validation.range": "{label}: giá trị Min không được lớn hơn Max.",
        "validation.ratingRange": "Rating Min phải nằm trong khoảng 0–5.",
        "validation.priceMin": "Giá Min không được nhỏ hơn 0.",
        "validation.priceMaxRequired": "Giá Max là bắt buộc.",
        "validation.priceMax": "Giá Max không được nhỏ hơn 0.",
        "validation.reviewsMin": "Reviews Min không được nhỏ hơn 0.",
        "filters.priceRange": "Giá trong phạm vi đã quét (${min}–${max})",
        "filters.ratingFloor": "Đánh giá tối thiểu · Không dưới {min}",
        "filters.reviewsFloor": "Lượt đánh giá tối thiểu · Không dưới {min}",
        "filters.scopeDetailed": "Bộ lọc kết quả chỉ được thu hẹp tập đã lấy: giá ${min}–${max}, rating {rating}+, reviews {reviews}+. Muốn mở rộng phải quét lại.",
        "filters.dirty": "{view} · Có thay đổi bộ lọc chưa áp dụng.",
        "filters.outsideScan": "Bộ lọc kết quả chỉ được thu hẹp tiêu chí scan. Hãy thay đổi tiêu chí phía trên và quét lại.",
        "job.searchFallback": "Amazon Search Job",
        "job.bestSellersPrefix": "Best Sellers",
        "job.pageRange": "Trang {start}–{end}",
        "job.summary": "{completed}/{planned} trang · {checked} đã kiểm tra · {saved} đã lưu",
        "job.processingPage": "Đang xử lý trang {page}",
        "job.finished": "Đã kết thúc",
        "job.waiting": "Đang chờ",
        "job.stateConflict": "XUNG ĐỘT TRẠNG THÁI",
        "job.status.pending": "CHỜ",
        "job.status.queued": "ĐÃ XẾP HÀNG",
        "job.status.initializing": "ĐANG KHỞI TẠO",
        "job.status.running": "ĐANG QUÉT",
        "job.status.pause-requested": "ĐANG TẠM DỪNG",
        "job.status.paused": "TẠM DỪNG",
        "job.status.stop-requested": "ĐANG DỪNG",
        "job.status.stopped": "ĐÃ DỪNG",
        "job.status.completed": "HOÀN TẤT",
        "job.status.partial": "MỘT PHẦN",
        "job.status.failed": "LỖI",
        "job.status.blocked": "BỊ CHẶN",
        "page.status.pending": "chờ",
        "page.status.loading": "đang tải",
        "page.status.parsing": "đang đọc",
        "page.status.completed": "hoàn tất",
        "page.status.partial": "một phần",
        "page.status.failed": "lỗi",
        "page.status.blocked": "bị chặn",
        "page.status.skipped": "bỏ qua",
        "page.partialTitle": "Tải chưa đầy đủ: {loaded}/{target}{missing} · Chu kỳ thử lại {cycle}",
        "page.missingRanks": " · Thiếu {ranks}",
        "page.attemptsTitle": "Số lần thử: {attempts} · Chu kỳ thử lại {cycle}",
        "product.selectAria": "Chọn {name}",
        "product.unknownTitle": "Không đọc được title",
        "product.reviews": "{count} đánh giá",
        "product.rank": "Hạng #{rank}",
        "message.invalidResponse": "Extension không trả về dữ liệu hợp lệ.",
        "message.readJobFailed": "Không thể đọc trạng thái job.",
        "message.bestSellersRootUnsupported": "Trang /gp/bestsellers là trang tổng hợp toàn Amazon. Hãy mở Best Sellers của một department hoặc category cụ thể.",
        "message.onlySupportedPages": "Chỉ hỗ trợ Amazon Search (/s) hoặc Amazon Best Sellers (/zgbs/{department}/...).",
        "message.invalidAmazonUrl": "Amazon URL không hợp lệ.",
        "message.unsupportedAmazonUrl": "URL Amazon chưa được hỗ trợ.",
        "message.searchJobCreated": "Đã tạo tác vụ Search. Extension sẽ tải HTML trực tiếp; bạn có thể chuyển sang tab khác, chỉ cần giữ tab Amazon nguồn mở.",
        "message.bestSellersJobCreated": "Đã tạo tác vụ Best Sellers. Direct HTML + ACP sẽ chạy nền; không cần giữ tab hiển thị hoặc chờ cuộn trang.",
        "message.createJobFailed": "Không thể tạo tác vụ quét.",
        "job.action.pause": "tạm dừng",
        "job.action.resume": "tiếp tục",
        "job.action.stop": "dừng",
        "job.action.retry-failed-pages": "thử lại trang lỗi",
        "message.jobActionSent": "Đã gửi yêu cầu {action}.",
        "message.updateJobFailed": "Không thể cập nhật job.",
        "message.clearConfirm": "Xóa toàn bộ kết quả và lịch sử của job hiện tại?",
        "message.jobCleared": "Đã xóa tác vụ và dữ liệu sản phẩm.",
        "message.clearJobFailed": "Không thể xóa tác vụ.",
        "message.filtersUpdated": "Bộ lọc đã cập nhật và đang hiển thị {passed}/{total} sản phẩm đạt điều kiện.",
        "message.applyFiltersFailed": "Không thể áp dụng bộ lọc.",
        "message.filtersReset": "Đã đặt lại bộ lọc kết quả theo tiêu chí scan: {passed}/{total} sản phẩm.",
        "message.resetFiltersFailed": "Không thể đặt lại bộ lọc kết quả.",
        "message.selectionFailed": "Không thể cập nhật lựa chọn.",
        "message.noExportProducts": "Không có sản phẩm trong phạm vi xuất Excel đã chọn.",
        "message.exportCreated": "Đã tạo {fileName} · {count} sản phẩm",
        "message.exportSuccess": "Đã xuất {count} sản phẩm ra file Excel.",
        "message.exportFailed": "Không thể tạo file Excel.",
        "action.openExtension": "Mở tiện ích Quét Sản Phẩm Amazon",
        "runtime.TAB_NOT_FOUND": "Tab Amazon dùng để quét không còn khả dụng.",
        "runtime.TAB_NOT_ACTIVE": "Tab Amazon nguồn không còn là tab nguồn hiện tại. Hãy quay lại tab đó rồi tạo scan job.",
        "runtime.INVALID_AMAZON_SEARCH_URL": "Không thể tạo URL Amazon Search / Best Sellers hợp lệ.",
        "runtime.UNSUPPORTED_PAGE": "Trang hiện tại không phải Amazon Search hoặc Amazon Best Sellers được hỗ trợ.",
        "runtime.ROBOT_CHECK_DETECTED": "Amazon yêu cầu Robot Check. Job đã dừng để xử lý thủ công.",
        "runtime.ACCESS_DENIED_DETECTED": "Amazon từ chối truy cập trang hiện tại. Job đã dừng.",
        "runtime.DIRECT_SEARCH_FETCH_TIMEOUT": "Direct Search HTML đã hết thời gian chờ.",
        "runtime.DIRECT_BEST_SELLERS_FETCH_TIMEOUT": "Direct Best Sellers HTML / ACP đã hết thời gian chờ.",
        "runtime.DIRECT_SEARCH_FETCH_FAILED": "Không thể tải Amazon Search trực tiếp.",
        "runtime.DIRECT_BEST_SELLERS_FETCH_FAILED": "Không thể tải Amazon Best Sellers trực tiếp.",
        "runtime.BEST_SELLERS_PARTIAL_LOAD": "Amazon Best Sellers trả về kết quả chưa đầy đủ. Hãy retry trang bị ảnh hưởng.",
        "runtime.JOB_NOT_FOUND": "Không tìm thấy tác vụ.",
        "runtime.JOB_STATE_CONFLICT": "Trạng thái tác vụ đã thay đổi nên không thể hoàn tất thao tác này.",
        "runtime.VALIDATION_FAILED": "Yêu cầu không hợp lệ với trạng thái scan hiện tại.",
        "runtime.UNKNOWN_ERROR": "Đã xảy ra lỗi không xác định.",
        "warning.BEST_SELLERS_PARTIAL_LOAD": "Best Sellers trả về kết quả chưa đầy đủ.",
        "warning.BEST_SELLERS_RANK_ASIN_VALIDATION_FAILED": "Xác minh rank / ASIN của Best Sellers chưa khớp hoàn toàn metadata Amazon.",
        "warning.BEST_SELLERS_ACP_CONTEXT_MISSING": "Không tìm thấy ACP context để tải phần còn lại của Best Sellers.",
        "warning.BEST_SELLERS_METADATA_NOT_FOUND": "Không tìm thấy metadata Best Sellers dùng để xác minh.",
        "warning.SEARCH_CONTAINER_NOT_FOUND": "Không tìm thấy product card trên trang Amazon.",
        "warning.NO_PRODUCTS_FOUND": "Trang Amazon Search không có sản phẩm.",
        "warning.ROBOT_CHECK_DETECTED": "Amazon đang hiển thị Robot Check.",
        "warning.ACCESS_DENIED_DETECTED": "Amazon từ chối truy cập trang.",
        "warning.UNSUPPORTED_PAGE": "Trang Amazon hiện tại chưa được hỗ trợ."
    }
};

const runtimeErrorKeys = new Set([
    "TAB_NOT_FOUND", "TAB_NOT_ACTIVE", "INVALID_AMAZON_SEARCH_URL", "UNSUPPORTED_PAGE",
    "ROBOT_CHECK_DETECTED", "ACCESS_DENIED_DETECTED", "DIRECT_SEARCH_FETCH_TIMEOUT",
    "DIRECT_BEST_SELLERS_FETCH_TIMEOUT", "DIRECT_SEARCH_FETCH_FAILED", "DIRECT_BEST_SELLERS_FETCH_FAILED",
    "BEST_SELLERS_PARTIAL_LOAD", "JOB_NOT_FOUND", "JOB_STATE_CONFLICT", "VALIDATION_FAILED", "UNKNOWN_ERROR"
]);
const warningKeys = new Set([
    "BEST_SELLERS_PARTIAL_LOAD", "BEST_SELLERS_RANK_ASIN_VALIDATION_FAILED", "BEST_SELLERS_ACP_CONTEXT_MISSING",
    "BEST_SELLERS_METADATA_NOT_FOUND", "SEARCH_CONTAINER_NOT_FOUND", "NO_PRODUCTS_FOUND", "ROBOT_CHECK_DETECTED",
    "ACCESS_DENIED_DETECTED", "UNSUPPORTED_PAGE"
]);

function normalizeLocale(value) {
    const code = String(value ?? "").trim().toLowerCase().split(/[-_]/)[0];
    return exports.SUPPORTED_LOCALES.includes(code) ? code : exports.DEFAULT_LOCALE;
}
function detectBrowserLocale(value) {
    return normalizeLocale(value);
}
function translate(locale, key, params = {}) {
    const normalized = normalizeLocale(locale);
    const template = messages[normalized]?.[key] ?? messages.en[key] ?? key;
    return template.replace(/\{([A-Za-z0-9_]+)\}/g, (_match, token) => String(params[token] ?? ""));
}
function runtimeErrorTranslationKey(code) {
    return runtimeErrorKeys.has(code) ? `runtime.${code}` : "runtime.UNKNOWN_ERROR";
}
function warningTranslationKey(code) {
    return warningKeys.has(code) ? `warning.${code}` : null;
}
},
"entrypoints/background/service-worker.js": function(require, module, exports) {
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
}
};
const __cache = Object.create(null);
function __require(id) {
  if (__cache[id]) return __cache[id].exports;
  const factory = __modules[id];
  if (!factory) throw new Error("Module not found: " + id);
  const module = { exports: {} };
  __cache[id] = module;
  factory(__require, module, module.exports);
  return module.exports;
}
__require("entrypoints/background/service-worker.js");
})();
