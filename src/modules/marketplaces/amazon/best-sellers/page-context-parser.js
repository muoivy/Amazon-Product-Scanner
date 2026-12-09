"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAmazonBestSellersPageContext = parseAmazonBestSellersPageContext;
const parsing_1 = require("shared/parsing/index.js");
const dom_1 = require("marketplaces/amazon/search/dom.js");
const selectors_1 = require("marketplaces/amazon/best-sellers/selectors.js");
function titleCaseSlug(slug) {
    return slug
        .split(/[-_]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}
function stripHeadingPrefix(value) {
    return (0, parsing_1.normalizeWhitespace)(value)
        .replace(/^amazon\s+best\s+sellers\s*:?\s*/i, "")
        .replace(/^best\s+sellers\s+in\s+/i, "")
        .replace(/^best\s+sellers\s*:?\s*/i, "")
        .trim();
}
function cleanBrowseText(value) {
    return (0, parsing_1.normalizeWhitespace)(value)
        .replace(/^[‹<›>\-–—]+\s*/, "")
        .replace(/\s*[›>]+$/, "")
        .replace(/\s*\(\s*current\s*\)\s*$/i, "")
        .trim();
}
/**
 * Amazon renders sibling categories under the selected node. Only elements
 * marked as browse-up ancestors or the selected node belong to the active
 * category path; collecting every left-nav link would mix unrelated siblings.
 */
function directBrowseLabel(item) {
    const directAnchor = item.querySelector(":scope > .a-list-item > a, :scope > span.a-list-item > a, :scope > a");
    const directSelected = item.querySelector(":scope > .a-list-item > [aria-current='page'], :scope > span.a-list-item > [aria-current='page'], :scope > [aria-current='page'], :scope > .a-list-item > [class*='zg-selected'], :scope > span.a-list-item > [class*='zg-selected']");
    const directBrowseUp = item.querySelector(":scope > .a-list-item > .zg_browseUp, :scope > span.a-list-item > .zg_browseUp, :scope > .a-list-item > [class*='zg-browse-up'], :scope > span.a-list-item > [class*='zg-browse-up']");
    return cleanBrowseText(directAnchor?.textContent || directSelected?.textContent || directBrowseUp?.textContent || "");
}
function parseCategoryPath(document) {
    const root = document.querySelector("#zg_browseRoot, .zg-browse-group, [role='group'][aria-label='Navigation Tree'], [class*='zg-browse-root']");
    if (!root)
        return [];
    const selectedMarker = root.querySelector("[aria-current='page'], .zg_selected, [class*='zg-selected']");
    if (selectedMarker) {
        const reversed = [];
        const selectedItem = selectedMarker.closest("li");
        const selectedText = selectedItem ? directBrowseLabel(selectedItem) : cleanBrowseText(selectedMarker.textContent || "");
        if (selectedText && !/^any department$/i.test(selectedText))
            reversed.push(selectedText);
        let currentList = selectedItem?.parentElement ?? null;
        while (currentList && root.contains(currentList)) {
            const branchItem = currentList.parentElement?.closest("li") ?? null;
            if (!branchItem || !root.contains(branchItem))
                break;
            let parentItem = branchItem.previousElementSibling;
            while (parentItem && parentItem.tagName !== "LI")
                parentItem = parentItem.previousElementSibling;
            const parentText = parentItem ? directBrowseLabel(parentItem) : "";
            if (parentText && !/^any department$/i.test(parentText))
                reversed.push(parentText);
            currentList = branchItem.parentElement;
        }
        const path = [];
        for (const text of reversed.reverse()) {
            if (!path.some((existing) => existing.toLocaleLowerCase("en-US") === text.toLocaleLowerCase("en-US")))
                path.push(text);
        }
        if (path.length)
            return path;
    }
    // Legacy fallback for older Best Sellers navigation markup.
    const markerSelector = ".zg_browseUp, .zg_selected, [class*='zg-browse-up'], [class*='zg-selected'], [aria-current='page']";
    const path = [];
    for (const marker of root.querySelectorAll(markerSelector)) {
        const item = marker.closest("li");
        const text = item ? directBrowseLabel(item) : cleanBrowseText(marker.textContent || "");
        if (!text || /^any department$/i.test(text))
            continue;
        if (!path.some((existing) => existing.toLocaleLowerCase("en-US") === text.toLocaleLowerCase("en-US")))
            path.push(text);
    }
    return path;
}
function parseSelectedCategory(document) {
    for (const element of (0, dom_1.queryAll)(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.selectedCategory)) {
        const text = cleanBrowseText(element.textContent || "");
        if (text && !/^any department$/i.test(text))
            return text;
    }
    return "";
}
function parseHeading(document) {
    for (const selector of selectors_1.AMAZON_BEST_SELLERS_SELECTORS.heading) {
        for (const element of document.querySelectorAll(selector)) {
            const text = (0, parsing_1.normalizeWhitespace)(element.textContent);
            if (!/best sellers/i.test(text))
                continue;
            const stripped = stripHeadingPrefix(text);
            if (stripped)
                return stripped;
        }
    }
    const title = stripHeadingPrefix(document.title);
    return title && !/^amazon$/i.test(title) ? title : "";
}
function hrefFrom(document, selectors, baseUrl) {
    return (0, dom_1.absoluteUrl)((0, dom_1.queryFirst)(document, selectors)?.getAttribute("href"), baseUrl);
}
function parseTotalPages(document) {
    const values = (0, dom_1.queryAll)(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.paginationItems)
        .map((element) => (0, parsing_1.parseCompactNumber)((0, parsing_1.normalizeWhitespace)(element.textContent)))
        .filter((value) => value !== null && value >= 1 && value <= 400)
        .map(Math.trunc);
    return values.length ? Math.max(...values) : null;
}
function normalizePath(values, departmentName, categoryName) {
    const result = [];
    for (const value of [departmentName, ...values, categoryName]) {
        const text = (0, parsing_1.normalizeWhitespace)(value);
        if (!text)
            continue;
        if (!result.some((existing) => existing.toLocaleLowerCase("en-US") === text.toLocaleLowerCase("en-US"))) {
            result.push(text);
        }
    }
    return result;
}
function parseAmazonBestSellersPageContext(document, url, detectedAt) {
    const path = (0, parsing_1.parseAmazonBestSellersPath)(url);
    const departmentSlug = path?.departmentSlug ?? "";
    const heading = parseHeading(document);
    const selected = parseSelectedCategory(document);
    const parsedPath = parseCategoryPath(document);
    const fallbackDepartment = titleCaseSlug(departmentSlug);
    const departmentName = parsedPath[0]
        || (!path?.categoryNodeId ? selected || heading : "")
        || fallbackDepartment;
    const categoryName = selected || heading || parsedPath.at(-1) || departmentName;
    const categoryPath = normalizePath(parsedPath, departmentName, categoryName);
    const sourcePageType = path?.categoryNodeId ? "best-sellers-category" : "best-sellers-department";
    const currentPage = (0, parsing_1.parseAmazonPageNumber)(url);
    return {
        marketplace: "amazon-us",
        kind: "best-sellers-results",
        sourcePageType,
        url,
        keyword: categoryName || departmentName,
        category: categoryName || departmentName,
        sort: { code: "best-sellers-rank", label: "Best Sellers" },
        locationText: (0, parsing_1.normalizeWhitespace)((0, dom_1.queryFirst)(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.location)?.textContent),
        resultSummaryText: categoryName ? `Amazon Best Sellers in ${categoryName}` : "Amazon Best Sellers",
        estimatedTotalResults: 100,
        pagination: {
            currentPage,
            totalPages: parseTotalPages(document),
            nextPageUrl: hrefFrom(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.nextPage, url),
            previousPageUrl: hrefFrom(document, selectors_1.AMAZON_BEST_SELLERS_SELECTORS.previousPage, url),
        },
        bestSellers: {
            departmentSlug,
            departmentName,
            categoryName,
            categoryPath,
            categoryNodeId: path?.categoryNodeId ?? null,
        },
        detectedAt,
    };
}
