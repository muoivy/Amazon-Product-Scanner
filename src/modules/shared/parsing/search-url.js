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
