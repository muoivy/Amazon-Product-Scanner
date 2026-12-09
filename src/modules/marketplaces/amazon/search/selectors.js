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
