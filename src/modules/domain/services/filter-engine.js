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
