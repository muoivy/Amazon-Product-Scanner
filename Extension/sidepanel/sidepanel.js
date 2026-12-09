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
"infrastructure/excel/xlsx-runtime.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getXlsxRuntime = getXlsxRuntime;
function getXlsxRuntime() {
    const runtime = globalThis.__AMAZON_SPY_XLSX__;
    if (!runtime) {
        throw new Error("SheetJS runtime is unavailable. Reload the Amazon Product Scanner Side Panel.");
    }
    return runtime;
}
},
"infrastructure/excel/xlsx-exporter.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FINAL_EXPORT_HEADERS = void 0;
exports.excelImageFormula = excelImageFormula;
exports.buildExcelWorkbook = buildExcelWorkbook;
exports.downloadExcel = downloadExcel;
const xlsx_runtime_1 = require("infrastructure/excel/xlsx-runtime.js");
exports.FINAL_EXPORT_HEADERS = [
    "Product Link",
    "Product Name",
    "Product Image URL",
    "Product Image",
    "Current Price",
];
function excelColumnName(indexZeroBased) {
    let value = indexZeroBased + 1;
    let output = "";
    while (value > 0) {
        value -= 1;
        output = String.fromCharCode(65 + (value % 26)) + output;
        value = Math.floor(value / 26);
    }
    return output;
}
function excelImageFormula(imageUrlCellRef) {
    // IMAGE is a newer Excel function. OOXML stores future functions with the
    // _xlfn. prefix. Writing plain IMAGE(...) makes some Excel versions inject
    // an implicit-intersection @ operator (=@IMAGE(...)), which can fail with
    // #NAME?. Excel hides _xlfn. automatically when the function is supported.
    return `_xlfn.IMAGE(${imageUrlCellRef})`;
}
function rowValues(row, index) {
    const sheetRow = index + 2;
    const imageUrlColumn = excelColumnName(exports.FINAL_EXPORT_HEADERS.indexOf("Product Image URL"));
    return [
        row.productLink,
        row.productName ?? "",
        row.productImageUrl,
        `=${excelImageFormula(`${imageUrlColumn}${sheetRow}`)}`,
        row.currentPrice,
    ];
}
function applyCellFormats(sheet, rowCount) {
    const headerIndex = new Map(exports.FINAL_EXPORT_HEADERS.map((header, index) => [header, index]));
    const cell = (header, row) => sheet[`${excelColumnName(headerIndex.get(header))}${row}`];
    for (let rowIndex = 2; rowIndex <= rowCount + 1; rowIndex += 1) {
        const currentPrice = cell("Current Price", rowIndex);
        if (currentPrice)
            currentPrice.z = "$0.00";
        const productLink = cell("Product Link", rowIndex);
        if (productLink?.v)
            productLink.l = { Target: String(productLink.v), Tooltip: "Open Amazon product" };
        const productImageUrl = cell("Product Image URL", rowIndex);
        if (productImageUrl?.v)
            productImageUrl.l = { Target: String(productImageUrl.v), Tooltip: "Open product image" };
        const productImage = cell("Product Image", rowIndex);
        if (productImage?.v && typeof productImage.v === "string" && productImage.v.startsWith("=")) {
            productImage.f = productImage.v.slice(1);
            productImage.v = "";
            productImage.t = "s";
        }
    }
}
function buildExcelWorkbook(rows, sheetName = "AMAZON SPY PRODUCTS") {
    const matrix = [Array.from(exports.FINAL_EXPORT_HEADERS), ...rows.map(rowValues)];
    const { utils } = (0, xlsx_runtime_1.getXlsxRuntime)();
    const sheet = utils.aoa_to_sheet(matrix, { cellDates: true, dateNF: "yyyy-mm-dd hh:mm:ss" });
    const lastColumn = excelColumnName(exports.FINAL_EXPORT_HEADERS.length - 1);
    sheet["!autofilter"] = { ref: `A1:${lastColumn}${Math.max(1, rows.length + 1)}` };
    sheet["!cols"] = exports.FINAL_EXPORT_HEADERS.map((header) => ({
        wch: header === "Product Name" ? 60
            : header === "Product Link" || header === "Product Image URL" ? 48
            : header === "Product Image" ? 18
                : header === "Current Price" ? 14
                    : Math.max(10, Math.min(24, header.length + 2)),
    }));
    applyCellFormats(sheet, rows.length);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, sheet, sheetName.slice(0, 31));
    return workbook;
}
function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.style.display = "none";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2_000);
}
function downloadExcel(rows, fileName) {
    const workbook = buildExcelWorkbook(rows);
    const { write } = (0, xlsx_runtime_1.getXlsxRuntime)();
    const array = write(workbook, { bookType: "xlsx", type: "array", compression: true, cellDates: true });
    downloadBlob(new Blob([array], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), fileName);
}
},
"infrastructure/excel/index.js": function(require, module, exports) {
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
__exportStar(require("infrastructure/excel/xlsx-exporter.js"), exports);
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
"entrypoints/sidepanel/sidepanel.js": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const contracts_1 = require("domain/contracts/index.js");
const config_1 = require("domain/config/index.js");
const services_1 = require("domain/services/index.js");
const parsing_1 = require("shared/parsing/index.js");
const utils_1 = require("shared/utils/index.js");
const excel_1 = require("infrastructure/excel/index.js");
const i18n_1 = require("shared/i18n/index.js");
const elements = {
    appStatus: document.querySelector("#app-status"),
    viewResultsTab: document.querySelector("#view-results-tab"),
    viewSettingsTab: document.querySelector("#view-settings-tab"),
    resultsView: document.querySelector("#results-view"),
    settingsView: document.querySelector("#settings-view"),
    resultsTabCount: document.querySelector("#results-tab-count"),
    currentTabStatus: document.querySelector("#current-tab-status"),
    refreshCurrentTab: document.querySelector("#refresh-current-tab"),
    sourceUrl: document.querySelector("#source-url"),
    sourceUrlLink: document.querySelector("#source-url-link"),
    startPage: document.querySelector("#start-page"),
    pagesToScan: document.querySelector("#pages-to-scan"),
    maxProducts: document.querySelector("#max-products"),
    priceMin: document.querySelector("#price-min"),
    priceMax: document.querySelector("#price-max"),
    ratingMin: document.querySelector("#rating-min"),
    reviewsMin: document.querySelector("#reviews-min"),
    excludeTitleKeywords: document.querySelector("#exclude-title-keywords"),
    excludeCategoryKeywords: document.querySelector("#exclude-category-keywords"),
    start: document.querySelector("#start-job"),
    pause: document.querySelector("#pause-job"),
    resume: document.querySelector("#resume-job"),
    stop: document.querySelector("#stop-job"),
    retry: document.querySelector("#retry-job"),
    clear: document.querySelector("#clear-job"),
    message: document.querySelector("#message"),
    jobPanel: document.querySelector("#job-panel"),
    jobTitle: document.querySelector("#job-title"),
    jobMeta: document.querySelector("#job-meta"),
    jobSummary: document.querySelector("#job-summary"),
    jobStatus: document.querySelector("#job-status"),
    progressBar: document.querySelector("#progress-bar"),
    statPages: document.querySelector("#stat-pages"),
    statCurrentPage: document.querySelector("#stat-current-page"),
    statCards: document.querySelector("#stat-cards"),
    statProducts: document.querySelector("#stat-products"),
    statPassed: document.querySelector("#stat-passed"),
    statRejected: document.querySelector("#stat-rejected"),
    statSelected: document.querySelector("#stat-selected"),
    statFailed: document.querySelector("#stat-failed"),
    pageStatuses: document.querySelector("#page-statuses"),
    resultsPanel: document.querySelector("#results-panel"),
    visibleCount: document.querySelector("#visible-count"),
    resultsSummary: document.querySelector("#results-summary"),
    resultView: document.querySelector("#result-view"),
    sortSelect: document.querySelector("#sort-select"),
    selectVisible: document.querySelector("#select-visible"),
    unselectVisible: document.querySelector("#unselect-visible"),
    selectAllPage: document.querySelector("#select-all-page"),
    listSelectionCount: document.querySelector("#list-selection-count"),
    filterKeyword: document.querySelector("#filter-keyword"),
    toggleFilters: document.querySelector("#toggle-filters"),
    filtersDrawer: document.querySelector("#filters-drawer"),
    filterCount: document.querySelector("#filter-count"),
    filterChips: document.querySelector("#filter-chips"),
    filterPriceLabel: document.querySelector("#filter-price-label"),
    filterRatingLabel: document.querySelector("#filter-rating-label"),
    filterReviewsLabel: document.querySelector("#filter-reviews-label"),
    resultFilterScope: document.querySelector("#result-filter-scope"),
    filterPriceMin: document.querySelector("#filter-price-min"),
    filterPriceMax: document.querySelector("#filter-price-max"),
    filterRatingMin: document.querySelector("#filter-rating-min"),
    filterReviewsMin: document.querySelector("#filter-reviews-min"),
    applyFilters: document.querySelector("#apply-filters"),
    resetResultFilters: document.querySelector("#reset-result-filters"),
    productList: document.querySelector("#product-list"),
    selectionSummary: document.querySelector("#selection-summary"),
    exportScope: document.querySelector("#export-scope"),
    exportExcel: document.querySelector("#export-excel"),
    excelExportStatus: document.querySelector("#excel-export-status"),
    appVersion: document.querySelector("#app-version"),
    languageSelect: document.querySelector("#language-select"),
};
let activeJob = null;
let productsPayload = { products: [], passedProductIds: [], selectedProductIds: [] };
let polling = false;
let lastProductsSignature = "";
let hydratedJobId = null;
let resultFiltersDirty = false;
let scanConfigDirty = false;
let productTableSort = null;
let currentAmazonTab = null;
let currentView = "settings";
let autoOpenedResultsJobId = null;
let currentLocale = i18n_1.DEFAULT_LOCALE;
const scanBuilderControls = [
    elements.sourceUrl,
    elements.startPage,
    elements.pagesToScan,
    elements.maxProducts,
    elements.priceMin,
    elements.priceMax,
    elements.ratingMin,
    elements.reviewsMin,
    elements.excludeTitleKeywords,
    elements.excludeCategoryKeywords,
];
function tr(key, params = {}) {
    return (0, i18n_1.translate)(currentLocale, key, params);
}
function localeNumberFormat(options) {
    return new Intl.NumberFormat(currentLocale === "vi" ? "vi-VN" : "en-US", options);
}
function applyStaticTranslations() {
    document.documentElement.lang = currentLocale;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
        const key = node.getAttribute("data-i18n");
        if (key)
            node.textContent = tr(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
        const key = node.getAttribute("data-i18n-placeholder");
        if (key)
            node.setAttribute("placeholder", tr(key));
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
        const key = node.getAttribute("data-i18n-aria-label");
        if (key)
            node.setAttribute("aria-label", tr(key));
    });
    document.title = chrome.runtime.getManifest().name;
    if (elements.languageSelect)
        elements.languageSelect.value = currentLocale;
}
function localizedRuntimeError(error) {
    if (!error || typeof error !== "object")
        return tr("runtime.UNKNOWN_ERROR");
    const code = typeof error.code === "string" ? error.code : "UNKNOWN_ERROR";
    const key = (0, i18n_1.runtimeErrorTranslationKey)(code);
    return tr(key);
}
function jobStatusLabel(status) {
    const key = `job.status.${status}`;
    const label = tr(key);
    return label === key ? String(status).toUpperCase() : label;
}
function pageStatusLabel(status) {
    const key = `page.status.${status}`;
    const label = tr(key);
    return label === key ? String(status) : label;
}
async function readStoredLocale() {
    const result = await chrome.storage.local.get(i18n_1.LOCALE_STORAGE_KEY);
    const saved = result[i18n_1.LOCALE_STORAGE_KEY];
    if (typeof saved === "string")
        return (0, i18n_1.normalizeLocale)(saved);
    return (0, i18n_1.detectBrowserLocale)(navigator.language);
}
async function changeLocale(locale, persist = true) {
    currentLocale = (0, i18n_1.normalizeLocale)(locale);
    if (persist)
        await chrome.storage.local.set({ [i18n_1.LOCALE_STORAGE_KEY]: currentLocale });
    applyStaticTranslations();
    hideMessage();
    updateSourceLink();
    updateStartButtonLabel();
    if (activeJob) {
        syncResultFilterConstraints(activeJob.config.filters);
        renderJob(activeJob);
    }
    renderProducts();
    await chrome.action.setTitle({ title: tr("action.openExtension") });
    await syncCurrentTab({ updateBuilder: false });
}
function showMessage(text, kind) {
    elements.message.textContent = text;
    elements.message.className = `message ${kind}`;
}
function hideMessage() {
    elements.message.className = "message hidden";
    elements.message.textContent = "";
}
function setAppStatus(text, kind = "ready") {
    elements.appStatus.textContent = text;
    elements.appStatus.className = `status ${kind === "ready" ? "" : kind}`.trim();
}
const ACTIVE_VIEW_KEY = "amazon-product-scanner.active-view";
const LEGACY_ACTIVE_VIEW_KEYS = ["amazon-product-research.active-view", "amazon-product-spy.active-view"];
function showView(view, persist = true) {
    currentView = view;
    const showingResults = view === "results";
    elements.resultsView.classList.toggle("hidden", !showingResults);
    elements.settingsView.classList.toggle("hidden", showingResults);
    elements.viewResultsTab.classList.toggle("active", showingResults);
    elements.viewSettingsTab.classList.toggle("active", !showingResults);
    elements.viewResultsTab.setAttribute("aria-selected", String(showingResults));
    elements.viewSettingsTab.setAttribute("aria-selected", String(!showingResults));
    if (persist)
        localStorage.setItem(ACTIVE_VIEW_KEY, view);
}
function initializeView() {
    const legacySaved = LEGACY_ACTIVE_VIEW_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
    const saved = localStorage.getItem(ACTIVE_VIEW_KEY) ?? legacySaved;
    if (saved)
        localStorage.setItem(ACTIVE_VIEW_KEY, saved);
    for (const key of LEGACY_ACTIVE_VIEW_KEYS)
        localStorage.removeItem(key);
    showView(saved === "results" ? "results" : "settings", false);
}
function toggleFilterDrawer(force) {
    const shouldOpen = force ?? elements.filtersDrawer.classList.contains("hidden");
    elements.filtersDrawer.classList.toggle("hidden", !shouldOpen);
    elements.toggleFilters.setAttribute("aria-expanded", String(shouldOpen));
}
function isAmazonTab(tab) {
    if (typeof tab?.id !== "number" || !tab.url)
        return false;
    try {
        return /(?:^|\.)amazon\.com$/i.test(new URL(tab.url).hostname);
    }
    catch {
        return false;
    }
}
function isSupportedListingUrl(url) {
    return (0, parsing_1.detectAmazonSourcePageType)(url) !== "unsupported" && !(0, parsing_1.isAmazonBestSellersRootUrl)(url);
}
function runningScanStatusLabel() {
    if (!activeJob || isTerminal(activeJob.status))
        return null;
    if (activeJob.config.sourcePageType === "search")
        return tr("app.scanningSearch");
    if (activeJob.config.sourcePageType === "best-sellers-department" || activeJob.config.sourcePageType === "best-sellers-category")
        return tr("app.scanningBestSellers");
    return tr("app.scanningAmazon");
}
async function readCurrentAmazonTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return isAmazonTab(tab) ? tab : null;
}
async function syncCurrentTab(options = {}) {
    const tab = await readCurrentAmazonTab();
    currentAmazonTab = tab;
    const banner = elements.currentTabStatus.parentElement;
    banner?.classList.remove("warning", "error");
    if (!tab) {
        elements.currentTabStatus.textContent = tr("tab.notAmazon");
        banner?.classList.add("warning");
        if (!activeJob)
            elements.start.disabled = true;
        const runningLabel = runningScanStatusLabel();
        setAppStatus(runningLabel ?? tr("app.noAmazonTab"), runningLabel ? "success" : "warning");
        return;
    }
    if (!isSupportedListingUrl(tab.url)) {
        elements.currentTabStatus.textContent = tr("tab.unsupported");
        banner?.classList.add("warning");
        if (!activeJob)
            elements.start.disabled = true;
        const runningLabel = runningScanStatusLabel();
        setAppStatus(runningLabel ?? tr("app.unsupportedPage"), runningLabel ? "success" : "warning");
        return;
    }
    elements.currentTabStatus.textContent = tr("tab.ready", { title: tab.title ?? "Amazon" });
    if (canSyncBuilderFromCurrentTab())
        elements.start.disabled = false;
    setAppStatus(runningScanStatusLabel() ?? tr("app.tabReady"));
    if (options.updateBuilder || !elements.sourceUrl.value.trim()) {
        elements.sourceUrl.value = tab.url;
        elements.startPage.value = String((0, parsing_1.parseAmazonPageNumber)(tab.url));
        updateSourceLink();
        if (!activeJob)
            scanConfigDirty = false;
    }
}
async function requireCurrentAmazonTab() {
    await syncCurrentTab();
    if (!currentAmazonTab)
        throw new Error(tr("tab.required"));
    if (!isSupportedListingUrl(currentAmazonTab.url)) {
        throw new Error(tr("tab.requiredSupported"));
    }
    return currentAmazonTab;
}
async function sendCommand(type, payload) {
    const request = {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId: (0, utils_1.createId)("request"),
        type,
        payload,
        sentAt: (0, utils_1.nowIso)(),
    };
    const response = await chrome.runtime.sendMessage(request);
    if (!response?.result?.ok) {
        throw new Error(response?.result && !response.result.ok ? localizedRuntimeError(response.result.error) : tr("message.invalidResponse"));
    }
    return response.result.data;
}
function inputNumber(input, fallback) {
    const value = Number(input.value);
    return Number.isFinite(value) ? value : fallback;
}
function nullableInputNumber(input) {
    if (!input.value.trim())
        return null;
    const value = Number(input.value);
    return Number.isFinite(value) ? value : null;
}
function setNullableInputNumber(input, value) {
    input.value = value === null ? "" : String(value);
}
function parseKeywordList(value) {
    const unique = new Map();
    for (const token of value.split(/[\n,;]+/)) {
        const clean = token.trim();
        if (!clean)
            continue;
        unique.set(clean.toLocaleLowerCase("en-US"), clean);
    }
    return [...unique.values()];
}
function formatKeywordList(values) {
    return values.join(", ");
}
function removeSystemKeywords(values, systemValues) {
    const system = new Set(systemValues.map((value) => value.toLocaleLowerCase("en-US")));
    return values.filter((value) => !system.has(value.toLocaleLowerCase("en-US")));
}
function validateNumericRange(label, min, max) {
    if (min !== null && max !== null && min > max) {
        throw new Error(tr("validation.range", { label }));
    }
}
function validateFilterConfig(filters) {
    validateNumericRange(tr("validation.currentPriceLabel"), filters.currentPrice.min, filters.currentPrice.max);
    validateNumericRange(tr("validation.ratingLabel"), filters.rating.min, filters.rating.max);
    validateNumericRange(tr("validation.reviewsLabel"), filters.reviewCount.min, filters.reviewCount.max);
    if (filters.rating.min !== null && (filters.rating.min < 0 || filters.rating.min > 5)) {
        throw new Error(tr("validation.ratingRange"));
    }
    if (filters.currentPrice.min !== null && filters.currentPrice.min < 0) {
        throw new Error(tr("validation.priceMin"));
    }
    if (filters.currentPrice.max === null) {
        throw new Error(tr("validation.priceMaxRequired"));
    }
    if (filters.currentPrice.max < 0) {
        throw new Error(tr("validation.priceMax"));
    }
    if (filters.reviewCount.min !== null && filters.reviewCount.min < 0) {
        throw new Error(tr("validation.reviewsMin"));
    }
}
function syncResultFilterInputs(filters) {
    elements.filterKeyword.value = filters.text.contains[0] ?? "";
    setNullableInputNumber(elements.filterPriceMin, filters.currentPrice.min);
    setNullableInputNumber(elements.filterPriceMax, filters.currentPrice.max);
    setNullableInputNumber(elements.filterRatingMin, filters.rating.min);
    setNullableInputNumber(elements.filterReviewsMin, filters.reviewCount.min);
    resultFiltersDirty = false;
    elements.applyFilters.classList.remove("filter-dirty");
    elements.toggleFilters.classList.remove("filter-dirty");
    elements.applyFilters.textContent = tr("filters.apply");
    updateFilterUi(filters);
}
function sameNullableNumber(left, right) {
    return left === right;
}
function updateFilterUi(filters = activeJob?.resultFilters) {
    if (!filters || !activeJob) {
        elements.filterCount.textContent = "0";
        elements.filterChips.replaceChildren();
        return;
    }
    const scan = activeJob.config.filters;
    const labels = [];
    const keyword = filters.text.contains[0]?.trim();
    if (keyword)
        labels.push(tr("filters.titleChip", { value: keyword }));
    if (!sameNullableNumber(filters.currentPrice.min, scan.currentPrice.min)
        || !sameNullableNumber(filters.currentPrice.max, scan.currentPrice.max)) {
        labels.push(`$${numberLabel(filters.currentPrice.min, "0")}–$${numberLabel(filters.currentPrice.max, String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD))}`);
    }
    if (!sameNullableNumber(filters.rating.min, scan.rating.min)) {
        labels.push(tr("filters.ratingChip", { value: numberLabel(filters.rating.min, "0") }));
    }
    if (!sameNullableNumber(filters.reviewCount.min, scan.reviewCount.min)) {
        labels.push(tr("filters.reviewsChip", { value: numberLabel(filters.reviewCount.min, "0") }));
    }
    elements.filterCount.textContent = String(labels.length);
    elements.filterChips.replaceChildren(...labels.map((label) => {
        const chip = document.createElement("span");
        chip.className = "filter-chip";
        chip.textContent = label;
        return chip;
    }));
}
function syncBuilderFilterInputs(filters) {
    setNullableInputNumber(elements.priceMin, filters.currentPrice.min);
    setNullableInputNumber(elements.priceMax, filters.currentPrice.max);
    setNullableInputNumber(elements.ratingMin, filters.rating.min);
    setNullableInputNumber(elements.reviewsMin, filters.reviewCount.min);
    elements.excludeTitleKeywords.value = formatKeywordList(removeSystemKeywords(filters.text.excludes ?? [], config_1.SYSTEM_TITLE_EXCLUSION_KEYWORDS));
    elements.excludeCategoryKeywords.value = formatKeywordList(removeSystemKeywords(filters.text.categoryExcludes ?? [], config_1.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS));
}
function numberLabel(value, fallback) {
    return value === null ? fallback : localeNumberFormat({ maximumFractionDigits: 2 }).format(value);
}
function syncResultFilterConstraints(scan) {
    const priceFloor = scan.currentPrice.min ?? 0;
    const priceCeiling = scan.currentPrice.max ?? contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD;
    elements.filterPriceMin.min = String(priceFloor);
    elements.filterPriceMin.max = String(priceCeiling);
    elements.filterPriceMax.min = String(priceFloor);
    elements.filterPriceMax.max = String(priceCeiling);
    elements.filterRatingMin.min = String(scan.rating.min ?? 0);
    elements.filterRatingMin.max = String(scan.rating.max ?? 5);
    elements.filterReviewsMin.min = String(scan.reviewCount.min ?? 0);
    if (scan.reviewCount.max !== null)
        elements.filterReviewsMin.max = String(scan.reviewCount.max);
    else
        elements.filterReviewsMin.removeAttribute("max");
    elements.filterPriceLabel.textContent = tr("filters.priceRange", { min: numberLabel(scan.currentPrice.min, "0"), max: numberLabel(scan.currentPrice.max, String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD)) });
    elements.filterRatingLabel.textContent = tr("filters.ratingFloor", { min: numberLabel(scan.rating.min, "0") });
    elements.filterReviewsLabel.textContent = tr("filters.reviewsFloor", { min: numberLabel(scan.reviewCount.min, "0") });
    elements.resultFilterScope.textContent = tr("filters.scopeDetailed", { min: numberLabel(scan.currentPrice.min, "0"), max: numberLabel(scan.currentPrice.max, String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD)), rating: numberLabel(scan.rating.min, "0"), reviews: numberLabel(scan.reviewCount.min, "0") });
}
function updateStartButtonLabel() {
    if (!activeJob) {
        elements.start.textContent = tr("actions.start");
        return;
    }
    elements.start.textContent = scanConfigDirty
        ? tr("actions.rescanNew")
        : tr("actions.rescan");
}
function hydrateFromJob(job) {
    elements.sourceUrl.value = job.config.sourceUrl;
    elements.startPage.value = String(job.config.pages.startPage);
    elements.pagesToScan.value = String(job.config.pages.pagesToScan);
    elements.maxProducts.value = String(job.config.maxProducts);
    syncBuilderFilterInputs(job.config.filters);
    syncResultFilterConstraints(job.config.filters);
    syncResultFilterInputs(job.resultFilters);
    elements.resultView.value = "passed";
    productTableSort = job.config.sourcePageType === "search" ? null : { key: "rank", direction: "asc" };
    updateSourceLink();
    scanConfigDirty = false;
    updateStartButtonLabel();
    hydratedJobId = job.id;
}
function markResultFiltersDirty() {
    resultFiltersDirty = true;
    elements.applyFilters.classList.add("filter-dirty");
    elements.applyFilters.textContent = tr("filters.applyChanges");
    elements.toggleFilters.classList.add("filter-dirty");
}
function markScanConfigDirty() {
    if (!activeJob)
        return;
    scanConfigDirty = true;
    updateStartButtonLabel();
}
function setScanBuilderDisabled(disabled) {
    scanBuilderControls.forEach((control) => {
        control.disabled = disabled;
    });
}
function enforceRequiredPriceMaxInput(input) {
    if (!input.value.trim()) {
        input.value = String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD);
        return;
    }
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < 0) {
        input.value = String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD);
    }
}
function clampNumber(value, min, max) {
    return Math.min(Math.max(value, min), max);
}
function enforceResultFilterBounds() {
    if (!activeJob)
        return;
    const scan = activeJob.config.filters;
    const priceMin = scan.currentPrice.min ?? 0;
    const priceMax = scan.currentPrice.max ?? contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD;
    const ratingMin = scan.rating.min ?? 0;
    const ratingMax = scan.rating.max ?? 5;
    const reviewsMin = scan.reviewCount.min ?? 0;
    const reviewsMax = scan.reviewCount.max ?? Number.MAX_SAFE_INTEGER;
    const controls = [
        [elements.filterPriceMin, priceMin, priceMax],
        [elements.filterPriceMax, priceMin, priceMax],
        [elements.filterRatingMin, ratingMin, ratingMax],
        [elements.filterReviewsMin, reviewsMin, reviewsMax],
    ];
    for (const [input, min, max] of controls) {
        const value = Number(input.value);
        input.value = String(Number.isFinite(value) ? clampNumber(value, min, max) : min);
    }
}
function buildScanCriteria() {
    return {
        ...contracts_1.LOW_PRICE_HIGH_RATING_FILTER,
        text: {
            contains: [],
            excludes: (0, config_1.mergeExclusionKeywords)(config_1.SYSTEM_TITLE_EXCLUSION_KEYWORDS, parseKeywordList(elements.excludeTitleKeywords.value)),
            categoryExcludes: (0, config_1.mergeExclusionKeywords)(config_1.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS, parseKeywordList(elements.excludeCategoryKeywords.value)),
            asinQuery: "",
        },
        currentPrice: {
            min: nullableInputNumber(elements.priceMin),
            max: nullableInputNumber(elements.priceMax),
        },
        rating: { min: nullableInputNumber(elements.ratingMin), max: null },
        reviewCount: { min: nullableInputNumber(elements.reviewsMin), max: null },
        sponsored: "all",
    };
}
function buildResultFilterConfig() {
    const scan = activeJob?.config.filters ?? contracts_1.LOW_PRICE_HIGH_RATING_FILTER;
    const base = activeJob?.resultFilters ?? scan;
    const enteredPriceMax = nullableInputNumber(elements.filterPriceMax);
    return {
        ...base,
        text: {
            ...base.text,
            contains: elements.filterKeyword.value.trim() ? [elements.filterKeyword.value.trim()] : [],
        },
        currentPrice: {
            min: nullableInputNumber(elements.filterPriceMin) ?? scan.currentPrice.min,
            max: enteredPriceMax === null ? scan.currentPrice.max : enteredPriceMax,
        },
        rating: { ...base.rating, min: nullableInputNumber(elements.filterRatingMin) ?? scan.rating.min },
        reviewCount: { ...base.reviewCount, min: nullableInputNumber(elements.filterReviewsMin) ?? scan.reviewCount.min },
    };
}
function buildJobConfig() {
    const sourceUrl = elements.sourceUrl.value.trim();
    const descriptor = (0, parsing_1.describeAmazonListingUrl)(sourceUrl);
    if (descriptor.sourcePageType === "unsupported") {
        if ((0, parsing_1.isAmazonBestSellersRootUrl)(sourceUrl)) {
            throw new Error(tr("message.bestSellersRootUnsupported"));
        }
        throw new Error(tr("message.onlySupportedPages"));
    }
    const keyword = descriptor.keyword || descriptor.departmentSlug || "Amazon Best Sellers";
    return {
        marketplace: "amazon-us",
        sourcePageType: descriptor.sourcePageType,
        sourceUrl,
        keyword,
        sort: descriptor.sort,
        pages: {
            startPage: Math.trunc(inputNumber(elements.startPage, 1)),
            pagesToScan: Math.trunc(inputNumber(elements.pagesToScan, 3)),
        },
        maxProducts: Math.trunc(inputNumber(elements.maxProducts, 500)),
        filters: buildScanCriteria(),
        behavior: {
            scanMode: "current-tab",
            restoreInitialUrlAfterCompletion: false,
            pageLoadTimeoutMs: 45_000,
            parseTimeoutMs: 110_000,
            stopOnRobotCheck: true,
            stopOnAccessDenied: true,
            retryPolicy: {
                maxAttemptsPerPage: 2,
                initialBackoffMs: 1500,
                maxBackoffMs: 5000,
            },
        },
    };
}
function updateSourceLink() {
    const value = elements.sourceUrl.value.trim();
    elements.sourceUrlLink.href = value || "#";
    elements.sourceUrlLink.textContent = value ? tr("settings.openAmazon") : tr("settings.noUrl");
    if (value)
        elements.startPage.value = String((0, parsing_1.parseAmazonPageNumber)(value));
}
function canPause(status) {
    return status === "running" || status === "queued" || status === "initializing";
}
function isTerminal(status) {
    return status === "completed" || status === "partial" || status === "stopped" || status === "failed" || status === "blocked";
}
function canSyncBuilderFromCurrentTab() {
    return activeJob === null || isTerminal(activeJob.status);
}
function formatRankRanges(ranks) {
    if (!ranks.length)
        return "";
    const sorted = [...new Set(ranks)].sort((a, b) => a - b);
    const ranges = [];
    let start = sorted[0];
    let previous = start;
    for (const rank of sorted.slice(1)) {
        if (rank === previous + 1) {
            previous = rank;
            continue;
        }
        ranges.push(start === previous ? `#${start}` : `#${start}–#${previous}`);
        start = rank;
        previous = rank;
    }
    ranges.push(start === previous ? `#${start}` : `#${start}–#${previous}`);
    return ranges.join(", ");
}
function renderJob(job) {
    activeJob = job;
    if (!job) {
        elements.jobPanel.classList.add("hidden");
        setScanBuilderDisabled(false);
        scanConfigDirty = false;
        updateStartButtonLabel();
        elements.pause.disabled = true;
        elements.resume.disabled = true;
        elements.stop.disabled = true;
        elements.retry.disabled = true;
        elements.clear.disabled = true;
        hydratedJobId = null;
        autoOpenedResultsJobId = null;
        setAppStatus(tr("app.ready"));
        updateExportControls();
        if (currentView !== "settings")
            showView("settings");
        return;
    }
    elements.jobPanel.classList.remove("hidden");
    if (hydratedJobId !== job.id)
        hydrateFromJob(job);
    elements.jobTitle.textContent = job.config.sourcePageType === "search"
        ? (job.config.keyword || "Amazon Search Job")
        : `Best Sellers · ${job.config.keyword}`;
    const sourceLabel = job.config.sourcePageType === "search" ? "Search" : "Best Sellers";
    const pageEnd = job.config.pages.startPage + job.config.pages.pagesToScan - 1;
    const searchSort = job.config.sourcePageType === "search" && job.config.sort.label !== "Featured"
        ? ` · ${job.config.sort.label}`
        : "";
    elements.jobMeta.textContent = `${sourceLabel}${searchSort} · ${tr("job.pageRange", { start: job.config.pages.startPage, end: pageEnd })}`;
    const derivedTerminal = (0, services_1.deriveTerminalJobStatus)(job.pageRecords);
    const stateConflict = job.status === "completed" && derivedTerminal !== "completed";
    const displayedStatus = stateConflict ? "failed" : job.status;
    elements.jobStatus.textContent = stateConflict ? tr("job.stateConflict") : jobStatusLabel(job.status);
    elements.jobStatus.className = `job-status ${displayedStatus}`;
    const completedOrSkipped = job.pageRecords.filter((record) => record.status === "completed" || record.status === "partial" || record.status === "skipped").length;
    const progress = job.counters.pagesPlanned
        ? Math.min(100, completedOrSkipped / job.counters.pagesPlanned * 100)
        : 0;
    elements.progressBar.style.width = `${progress}%`;
    const number = localeNumberFormat();
    const completedPages = job.counters.pagesCompleted + job.counters.pagesPartial;
    elements.jobSummary.textContent = tr("job.summary", { completed: completedPages, planned: job.counters.pagesPlanned, checked: number.format(job.counters.snapshotsParsed), saved: number.format(job.counters.uniqueProducts) });
    elements.statPages.textContent = `${completedPages} / ${job.counters.pagesPlanned}`;
    elements.statCurrentPage.textContent = job.currentPage
        ? tr("job.processingPage", { page: job.currentPage })
        : isTerminal(job.status) ? tr("job.finished") : tr("job.waiting");
    elements.statCards.textContent = number.format(job.counters.snapshotsParsed);
    elements.statProducts.textContent = number.format(job.counters.uniqueProducts);
    elements.statPassed.textContent = number.format(job.counters.passedProducts);
    elements.statRejected.textContent = number.format(job.counters.rejectedSnapshots);
    elements.statSelected.textContent = number.format(job.counters.selectedProducts);
    elements.statFailed.textContent = String(job.counters.pagesFailed + job.counters.pagesPartial);
    elements.pageStatuses.replaceChildren(...job.pageRecords.map((record) => {
        const chip = document.createElement("span");
        chip.className = `page-chip ${record.status}`;
        const hydrationProgress = record.hydrationTargetCards
            ? ` ${record.hydrationLoadedCards}/${record.hydrationTargetCards}`
            : "";
        chip.textContent = `P${record.pageNumber}:${hydrationProgress} · ${pageStatusLabel(record.status)}`;
        if (record.hydrationStatus === "partial") {
            const missing = formatRankRanges(record.hydrationMissingRanks);
            chip.title = tr("page.partialTitle", { loaded: record.hydrationLoadedCards, target: record.hydrationTargetCards ?? 50, missing: missing ? tr("page.missingRanks", { ranks: missing }) : "", cycle: record.retryCycle });
        }
        else if (record.attempts.length) {
            chip.title = tr("page.attemptsTitle", { attempts: record.attempts.length, cycle: record.retryCycle });
        }
        return chip;
    }));
    const terminal = isTerminal(job.status);
    setScanBuilderDisabled(!terminal);
    elements.start.disabled = !terminal;
    updateStartButtonLabel();
    elements.pause.disabled = !canPause(job.status);
    elements.resume.disabled = job.status !== "paused" && job.status !== "blocked" && job.status !== "failed";
    elements.stop.disabled = terminal || job.status === "stop-requested";
    elements.retry.disabled = !job.pageRecords.some((record) => record.status === "failed" || record.status === "blocked" || record.status === "partial");
    elements.clear.disabled = !terminal && job.status !== "paused";
    updateExportControls();
    if (job.status === "running")
        setAppStatus(tr("app.scanning"), "working");
    else if (job.status === "failed" || job.status === "blocked")
        setAppStatus(tr("app.needsAttention"), "error");
    else if (job.status === "partial")
        setAppStatus(tr("app.partialScan"), "warning");
    else if (job.status === "completed")
        setAppStatus(tr("app.scanComplete"));
    else
        setAppStatus(jobStatusLabel(job.status));
}
function money(value) {
    return value === null ? "—" : localeNumberFormat({ style: "currency", currency: "USD" }).format(value);
}
function count(value) {
    return value === null ? "—" : localeNumberFormat().format(value);
}
function compactCount(value) {
    return value === null
        ? "—"
        : localeNumberFormat({ notation: "compact", maximumFractionDigits: 1 }).format(value);
}
function unitPriceText(unit) {
    const amount = `$${unit.amount.toFixed(2)}`;
    const basis = unit.basisQuantity !== null && unit.basisQuantity !== 1 ? `${unit.basisQuantity} ` : "";
    const label = unit.unitLabel || "unit";
    return `(${amount}/${basis}${label})`;
}
function visibleProducts() {
    const products = (0, services_1.selectProductsForResultView)({
        products: productsPayload.products,
        passedProductIds: productsPayload.passedProductIds,
        selectedProductIds: productsPayload.selectedProductIds,
        view: elements.resultView.value,
    });
    return (0, services_1.sortProductsForTable)(products, productTableSort);
}
function syncSortSelect() {
    elements.sortSelect.value = productTableSort
        ? `${productTableSort.key}:${productTableSort.direction}`
        : "default";
}
function updateProductSort(value) {
    if (value === "default") {
        productTableSort = null;
    }
    else {
        const [key, direction] = value.split(":");
        productTableSort = { key, direction };
    }
    renderProducts();
}
function renderProducts() {
    syncSortSelect();
    const visible = visibleProducts();
    const selected = new Set(productsPayload.selectedProductIds);
    const selectedVisible = visible.filter((product) => selected.has(product.productId)).length;
    const stored = productsPayload.products.length;
    const viewLabel = elements.resultView.selectedOptions[0]?.textContent ?? tr("stats.results");
    elements.visibleCount.textContent = `${visible.length} / ${stored}`;
    elements.resultsTabCount.textContent = String(stored);
    const summaryText = resultFiltersDirty
        ? tr("filters.dirty", { view: viewLabel })
        : stored === 0 ? tr("results.noResults") : "";
    elements.resultsSummary.textContent = summaryText;
    elements.resultsSummary.classList.toggle("hidden", !summaryText);
    elements.listSelectionCount.textContent = tr("selection.selectedVisible", { selected: selectedVisible, total: visible.length });
    elements.selectionSummary.textContent = tr("selection.selected", { count: selected.size });
    elements.selectAllPage.checked = visible.length > 0 && selectedVisible === visible.length;
    elements.selectAllPage.indeterminate = selectedVisible > 0 && selectedVisible < visible.length;
    elements.productList.replaceChildren();
    updateExportControls();
    updateFilterUi();
    if (!visible.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = activeJob
            ? tr("empty.noProductsInView")
            : tr("empty.noProducts");
        elements.productList.append(empty);
        return;
    }
    visible.forEach((product, index) => {
        const row = document.createElement("article");
        row.className = `product-row${selected.has(product.productId) ? " selected" : ""}`;
        row.setAttribute("role", "listitem");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "product-select";
        checkbox.checked = selected.has(product.productId);
        checkbox.setAttribute("aria-label", tr("product.selectAria", { name: product.title || product.asin }));
        checkbox.addEventListener("change", () => void updateSelection([product.productId], checkbox.checked));
        const indexLabel = document.createElement("span");
        indexLabel.className = "product-index";
        indexLabel.textContent = String(index + 1);
        const image = document.createElement("img");
        image.className = "product-image";
        image.loading = "lazy";
        image.alt = product.title || product.asin;
        if (product.imageUrl)
            image.src = product.imageUrl;
        const copy = document.createElement("div");
        copy.className = "product-copy";
        const title = document.createElement("a");
        title.className = "product-title";
        title.href = product.canonicalUrl;
        title.target = "_blank";
        title.rel = "noreferrer";
        title.textContent = product.title || tr("product.unknownTitle");
        title.title = product.title || product.asin;
        const meta = document.createElement("div");
        meta.className = "product-meta";
        const addMeta = (text, className = "") => {
            const item = document.createElement("span");
            item.textContent = text;
            if (className)
                item.className = className;
            meta.append(item);
        };
        addMeta(`ASIN ${product.asin}`);
        addMeta(product.rating === null ? "★ —" : `★ ${product.rating.toFixed(1)}`);
        addMeta(tr("product.reviews", { count: compactCount(product.reviewCount) }));
        if (product.primaryPlacement.bestSellerRank !== null) {
            addMeta(tr("product.rank", { rank: product.primaryPlacement.bestSellerRank }), "rank-value");
        }
        const position = product.primaryPlacement.bestSellerRank
            ?? product.primaryPlacement.organicPosition
            ?? product.primaryPlacement.visualPosition;
        addMeta(`P${product.primaryPlacement.pageNumber} · #${position}`);
        if (product.bought.text)
            addMeta(product.bought.text);
        copy.append(title, meta);
        const price = document.createElement("div");
        price.className = "product-price";
        const mainPrice = document.createElement("span");
        mainPrice.className = "price-main";
        mainPrice.textContent = money(product.pricing.current?.amount ?? null);
        price.append(mainPrice);
        if (product.pricing.unit) {
            const unitPrice = document.createElement("span");
            unitPrice.className = "unit-price";
            unitPrice.textContent = unitPriceText(product.pricing.unit);
            price.append(unitPrice);
        }
        row.append(checkbox, indexLabel, image, copy, price);
        elements.productList.append(row);
    });
}
async function refreshProducts(force = false) {
    if (!activeJob)
        return;
    const signature = `${activeJob.id}|${activeJob.counters.uniqueProducts}|${activeJob.counters.passedProducts}|${activeJob.counters.selectedProducts}|${activeJob.updatedAt}`;
    if (!force && signature === lastProductsSignature)
        return;
    productsPayload = await sendCommand("job/products/list", { jobId: activeJob.id });
    lastProductsSignature = signature;
    renderProducts();
    if (productsPayload.products.length > 0 && isTerminal(activeJob.status) && autoOpenedResultsJobId !== activeJob.id) {
        autoOpenedResultsJobId = activeJob.id;
        showView("results");
    }
}
async function refreshState(forceProducts = false) {
    try {
        const job = await sendCommand("job/get-active", {});
        renderJob(job);
        await refreshProducts(forceProducts);
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.readJobFailed"), "error");
    }
}
async function pollLoop() {
    if (polling)
        return;
    polling = true;
    while (polling) {
        await refreshState();
        await new Promise((resolve) => setTimeout(resolve, activeJob && !isTerminal(activeJob.status) ? 900 : 1800));
    }
}
async function startJob() {
    hideMessage();
    try {
        const tab = await requireCurrentAmazonTab();
        const config = buildJobConfig();
        validateFilterConfig(config.filters);
        const parsed = new URL(config.sourceUrl);
        if (!/(?:^|\.)amazon\.com$/i.test(parsed.hostname))
            throw new Error(tr("message.invalidAmazonUrl"));
        if ((0, parsing_1.detectAmazonSourcePageType)(config.sourceUrl) === "unsupported")
            throw new Error(tr("message.unsupportedAmazonUrl"));
        elements.start.disabled = true;
        const job = await sendCommand("job/create", { config, sourceTabId: tab.id });
        productsPayload = { products: [], passedProductIds: [], selectedProductIds: [] };
        lastProductsSignature = "";
        autoOpenedResultsJobId = null;
        scanConfigDirty = false;
        syncResultFilterConstraints(config.filters);
        syncResultFilterInputs(job.resultFilters);
        elements.resultView.value = "passed";
        renderJob(job);
        showMessage(job.config.sourcePageType === "search"
            ? tr("message.searchJobCreated")
            : tr("message.bestSellersJobCreated"), "success");
        await refreshState(true);
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.createJobFailed"), "error");
    }
    finally {
        elements.start.disabled = activeJob ? !isTerminal(activeJob.status) : false;
    }
}
async function jobAction(type) {
    if (!activeJob)
        return;
    try {
        const job = await sendCommand(type, { jobId: activeJob.id });
        renderJob(job);
        const action = type.split("/")[1];
        showMessage(tr("message.jobActionSent", { action: tr(`job.action.${action}`) }), "info");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.updateJobFailed"), "error");
    }
}
async function clearJob() {
    if (!activeJob)
        return;
    if (!confirm(tr("message.clearConfirm")))
        return;
    try {
        await sendCommand("job/clear-results", { jobId: activeJob.id });
        activeJob = null;
        productsPayload = { products: [], passedProductIds: [], selectedProductIds: [] };
        lastProductsSignature = "";
        hydratedJobId = null;
        scanConfigDirty = false;
        renderJob(null);
        renderProducts();
        showView("settings");
        showMessage(tr("message.jobCleared"), "success");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.clearJobFailed"), "error");
    }
}
async function applyFilters() {
    if (!activeJob)
        return;
    try {
        elements.applyFilters.disabled = true;
        const filters = buildResultFilterConfig();
        validateFilterConfig(filters);
        const scope = (0, services_1.validateResultFiltersWithinScanCriteria)(activeJob.config.filters, filters);
        if (!scope.valid)
            throw new Error(tr("filters.outsideScan"));
        const job = await sendCommand("result-filters/update", { jobId: activeJob.id, filters });
        activeJob = job;
        syncResultFilterInputs(job.resultFilters);
        elements.resultView.value = "passed";
        renderJob(job);
        await refreshProducts(true);
        renderProducts();
        showMessage(tr("message.filtersUpdated", { passed: job.counters.passedProducts, total: job.counters.uniqueProducts }), "success");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.applyFiltersFailed"), "error");
    }
    finally {
        elements.applyFilters.disabled = false;
    }
}
async function resetResultFilters() {
    if (!activeJob)
        return;
    try {
        elements.resetResultFilters.disabled = true;
        const job = await sendCommand("result-filters/update", {
            jobId: activeJob.id,
            filters: structuredClone(activeJob.config.filters),
        });
        activeJob = job;
        syncResultFilterInputs(job.resultFilters);
        elements.resultView.value = "passed";
        renderJob(job);
        await refreshProducts(true);
        showMessage(tr("message.filtersReset", { passed: job.counters.passedProducts, total: job.counters.uniqueProducts }), "success");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.resetFiltersFailed"), "error");
    }
    finally {
        elements.resetResultFilters.disabled = false;
    }
}
async function updateSelection(ids, selected) {
    if (!activeJob || ids.length === 0)
        return;
    try {
        await sendCommand("selection/set", { jobId: activeJob.id, productIds: ids, selected });
        const set = new Set(productsPayload.selectedProductIds);
        ids.forEach((id) => selected ? set.add(id) : set.delete(id));
        productsPayload.selectedProductIds = [...set];
        renderProducts();
        await refreshState(true);
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.selectionFailed"), "error");
    }
}
function productsForExportScope(scope) {
    const selectedIds = new Set(productsPayload.selectedProductIds);
    const passedIds = new Set(productsPayload.passedProductIds);
    let products = productsPayload.products;
    if (scope === "selected")
        products = products.filter((product) => selectedIds.has(product.productId));
    else if (scope === "passed")
        products = products.filter((product) => passedIds.has(product.productId));
    return (0, services_1.sortProductsForTable)(products, productTableSort);
}
function updateExportControls() {
    const scope = elements.exportScope.value;
    const productCount = productsForExportScope(scope).length;
    const disabled = !activeJob || productCount === 0;
    elements.exportExcel.disabled = disabled;
    elements.exportExcel.textContent = `${tr("export.button")} · ${productCount}`;
}
function fileSafe(value) {
    return value
        .normalize("NFKD")
        .replace(/[\\/:*?"<>|]+/g, "-")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70) || "amazon-products";
}
function localFileTimestamp(date = new Date()) {
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}
function exportExcelFile() {
    if (!activeJob)
        return;
    try {
        const scope = elements.exportScope.value;
        const products = productsForExportScope(scope);
        if (!products.length)
            throw new Error(tr("message.noExportProducts"));
        const rows = products.map((product) => (0, services_1.mapProductToExportRow)(product));
        const keyword = fileSafe(activeJob.config.keyword || "amazon-products");
        const fileName = `amazon-product-scanner_${keyword}_${localFileTimestamp()}.xlsx`;
        (0, excel_1.downloadExcel)(rows, fileName);
        elements.excelExportStatus.textContent = tr("message.exportCreated", { fileName, count: rows.length });
        showMessage(tr("message.exportSuccess", { count: rows.length }), "success");
    }
    catch (error) {
        const message = error instanceof Error ? error.message : tr("message.exportFailed");
        elements.excelExportStatus.textContent = message;
        showMessage(message, "error");
    }
}
if (elements.appVersion)
    elements.appVersion.textContent = `v${chrome.runtime.getManifest().version}`;
elements.viewResultsTab.addEventListener("click", () => showView("results"));
elements.viewSettingsTab.addEventListener("click", () => showView("settings"));
elements.languageSelect.addEventListener("change", () => void changeLocale(elements.languageSelect.value));
elements.toggleFilters.addEventListener("click", () => toggleFilterDrawer());
elements.refreshCurrentTab.addEventListener("click", () => void syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() }));
scanBuilderControls.forEach((control) => {
    control.addEventListener("input", markScanConfigDirty);
    control.addEventListener("change", markScanConfigDirty);
});
elements.priceMax.addEventListener("change", () => enforceRequiredPriceMaxInput(elements.priceMax));
elements.priceMax.addEventListener("blur", () => enforceRequiredPriceMaxInput(elements.priceMax));
[elements.filterPriceMin, elements.filterPriceMax, elements.filterRatingMin, elements.filterReviewsMin].forEach((input) => {
    input.addEventListener("change", enforceResultFilterBounds);
    input.addEventListener("blur", enforceResultFilterBounds);
});
elements.start.addEventListener("click", () => void startJob());
elements.pause.addEventListener("click", () => void jobAction("job/pause"));
elements.resume.addEventListener("click", () => void jobAction("job/resume"));
elements.stop.addEventListener("click", () => void jobAction("job/stop"));
elements.retry.addEventListener("click", () => void jobAction("job/retry-failed-pages"));
elements.clear.addEventListener("click", () => void clearJob());
elements.applyFilters.addEventListener("click", () => void applyFilters());
elements.resetResultFilters.addEventListener("click", () => void resetResultFilters());
elements.resultView.addEventListener("change", renderProducts);
elements.sortSelect.addEventListener("change", () => updateProductSort(elements.sortSelect.value));
const resultFilterControls = [
    elements.filterKeyword,
    elements.filterPriceMin,
    elements.filterPriceMax,
    elements.filterRatingMin,
    elements.filterReviewsMin,
];
resultFilterControls.forEach((control) => {
    control.addEventListener("input", markResultFiltersDirty);
    control.addEventListener("change", markResultFiltersDirty);
    control.addEventListener("keydown", (event) => {
        const keyboardEvent = event;
        if (keyboardEvent.key === "Enter") {
            keyboardEvent.preventDefault();
            void applyFilters();
        }
    });
});
elements.selectVisible.addEventListener("click", () => void updateSelection(visibleProducts().map((product) => product.productId), true));
elements.unselectVisible.addEventListener("click", () => void updateSelection(visibleProducts().map((product) => product.productId), false));
elements.selectAllPage.addEventListener("change", () => void updateSelection(visibleProducts().map((product) => product.productId), elements.selectAllPage.checked));
elements.exportScope.addEventListener("change", updateExportControls);
elements.exportExcel.addEventListener("click", exportExcelFile);
chrome.tabs.onActivated.addListener(() => {
    void syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() });
});
chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
    if (tab.active && (changeInfo.url || changeInfo.status === "complete")) {
        void syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() });
    }
});
void (async () => {
    currentLocale = await readStoredLocale();
    applyStaticTranslations();
    await chrome.action.setTitle({ title: tr("action.openExtension") });
    initializeView();
    updateSourceLink();
    updateStartButtonLabel();
    await refreshState(true);
    await syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() });
    await pollLoop();
})();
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
__require("entrypoints/sidepanel/sidepanel.js");
})();
