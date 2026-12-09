"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE = void 0;
exports.expectedBestSellersRankRange = expectedBestSellersRankRange;
exports.parseBestSellersRank = parseBestSellersRank;
exports.summarizeBestSellersRanks = summarizeBestSellersRanks;
const parsing_1 = require("shared/parsing/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE = 50;
function expectedBestSellersRankRange(pageNumber) {
    const safePage = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
    return {
        start: (safePage - 1) * exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE + 1,
        end: safePage * exports.AMAZON_BEST_SELLERS_ITEMS_PER_PAGE,
    };
}
function parseBestSellersRank(element) {
    for (const rankElement of (0, dom_1.queryAll)(element, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.rank)) {
        const rankText = (0, parsing_1.normalizeWhitespace)(rankElement.getAttribute("aria-label")
            || rankElement.getAttribute("title")
            || rankElement.textContent);
        const match = rankText.match(/#?\s*(\d{1,3})\b/);
        if (!match)
            continue;
        const rank = Number(match[1]);
        if (Number.isInteger(rank) && rank >= 1 && rank <= 1_000)
            return rank;
    }
    return null;
}
function summarizeBestSellersRanks(cards, pageNumber) {
    const range = expectedBestSellersRankRange(pageNumber);
    const rankSet = new Set();
    for (const card of cards) {
        const rank = parseBestSellersRank(card);
        if (rank !== null && rank >= range.start && rank <= range.end)
            rankSet.add(rank);
    }
    const loadedRanks = [...rankSet].sort((left, right) => left - right);
    const missingRanks = [];
    for (let rank = range.start; rank <= range.end; rank += 1) {
        if (!rankSet.has(rank))
            missingRanks.push(rank);
    }
    return {
        range,
        loadedRanks,
        missingRanks,
        loadedCount: loadedRanks.length,
        maxRank: loadedRanks.at(-1) ?? null,
        complete: missingRanks.length === 0,
    };
}
