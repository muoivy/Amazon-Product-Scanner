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
