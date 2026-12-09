"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectAmazonListingPageKind = detectAmazonListingPageKind;
const parsing_1 = require("shared/parsing/index.js");
const page_detector_1 = require("marketplaces/amazon/search/page-detector.js");
const ROBOT_TEXT_MARKERS = [
    "enter the characters you see below",
    "type the characters you see in this image",
    "sorry, we just need to make sure you're not a robot",
];
function detectBlockingPage(document) {
    const title = (0, parsing_1.normalizeForSearch)(document.title);
    const bodyText = (0, parsing_1.normalizeForSearch)(document.body?.textContent);
    if (document.querySelector('form[action*="validateCaptcha" i], input#captchacharacters, img[src*="captcha" i]') ||
        title.includes("robot check") ||
        ROBOT_TEXT_MARKERS.some((marker) => bodyText.includes(marker)))
        return "robot-check";
    if (title.includes("access denied") ||
        bodyText.includes("access denied") ||
        document.querySelector("#access-denied, .access-denied"))
        return "access-denied";
    return null;
}
function detectAmazonListingPageKind(document, url) {
    const blocked = detectBlockingPage(document);
    if (blocked)
        return blocked;
    if ((0, parsing_1.isAmazonBestSellersRootUrl)(url))
        return "unsupported";
    const sourceType = (0, parsing_1.detectAmazonSourcePageType)(url);
    if (sourceType === "best-sellers-department" || sourceType === "best-sellers-category") {
        // URL shape is authoritative during client-side rendering; the parser will
        // report a retriable empty-grid warning if cards have not appeared.
        return "best-sellers-results";
    }
    if (sourceType === "search")
        return (0, page_detector_1.detectAmazonPageKind)(document, url);
    return "unsupported";
}
