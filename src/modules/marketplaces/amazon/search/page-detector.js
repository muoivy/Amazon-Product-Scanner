"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectAmazonPageKind = detectAmazonPageKind;
const parsing_1 = require("shared/parsing/index.js");
const selectors_1 = require("marketplaces/amazon/search/selectors.js");
const ROBOT_TEXT_MARKERS = [
    "enter the characters you see below",
    "type the characters you see in this image",
    "sorry, we just need to make sure you're not a robot"
];
const EMPTY_TEXT_MARKERS = [
    "no results for",
    "did not match any products",
    "try checking your spelling",
    "use fewer or different keywords"
];
function detectAmazonPageKind(document, url) {
    const title = (0, parsing_1.normalizeForSearch)(document.title);
    const bodyText = (0, parsing_1.normalizeForSearch)(document.body?.textContent);
    if (document.querySelector('form[action*="validateCaptcha" i], input#captchacharacters, img[src*="captcha" i]') ||
        title.includes("robot check") ||
        ROBOT_TEXT_MARKERS.some((marker) => bodyText.includes(marker))) {
        return "robot-check";
    }
    if (title.includes("access denied") ||
        bodyText.includes("access denied") ||
        document.querySelector("#access-denied, .access-denied")) {
        return "access-denied";
    }
    const cardCount = document.querySelectorAll(selectors_1.AMAZON_SEARCH_SELECTORS.productCard.join(",")).length;
    if (cardCount > 0)
        return "search-results";
    const hasSearchContainer = selectors_1.AMAZON_SEARCH_SELECTORS.resultContainer.some((selector) => Boolean(document.querySelector(selector)));
    if (hasSearchContainer && EMPTY_TEXT_MARKERS.some((marker) => bodyText.includes(marker))) {
        return "search-empty";
    }
    try {
        const parsed = new URL(url);
        if (hasSearchContainer && (parsed.pathname === "/s" || parsed.searchParams.has("k"))) {
            return "search-empty";
        }
    }
    catch {
        // Invalid URL is represented as unsupported at the detector boundary.
    }
    return "unsupported";
}
