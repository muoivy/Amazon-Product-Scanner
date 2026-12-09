"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_LISTING_SELECTOR_VERSION = void 0;
const best_sellers_selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
const search_selectors_1 = require("marketplaces/amazon/search/selectors.js");
exports.AMAZON_LISTING_SELECTOR_VERSION = `listing:${search_selectors_1.AMAZON_SEARCH_SELECTOR_VERSION}|${best_sellers_selectors_1.AMAZON_BEST_SELLERS_SELECTOR_VERSION}`;
