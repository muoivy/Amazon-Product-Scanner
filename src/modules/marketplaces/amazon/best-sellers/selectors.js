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
