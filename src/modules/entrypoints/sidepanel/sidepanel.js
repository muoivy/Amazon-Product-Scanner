"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const contracts_1 = require("domain/contracts/index.js");
const config_1 = require("domain/config/index.js");
const services_1 = require("domain/services/index.js");
const parsing_1 = require("shared/parsing/index.js");
const utils_1 = require("shared/utils/index.js");
const excel_1 = require("infrastructure/excel/index.js");
const i18n_1 = require("shared/i18n/index.js");
const elements = {
    appStatus: document.querySelector("#app-status"),
    viewResultsTab: document.querySelector("#view-results-tab"),
    viewSettingsTab: document.querySelector("#view-settings-tab"),
    resultsView: document.querySelector("#results-view"),
    settingsView: document.querySelector("#settings-view"),
    resultsTabCount: document.querySelector("#results-tab-count"),
    currentTabStatus: document.querySelector("#current-tab-status"),
    refreshCurrentTab: document.querySelector("#refresh-current-tab"),
    sourceUrl: document.querySelector("#source-url"),
    sourceUrlLink: document.querySelector("#source-url-link"),
    startPage: document.querySelector("#start-page"),
    pagesToScan: document.querySelector("#pages-to-scan"),
    maxProducts: document.querySelector("#max-products"),
    priceMin: document.querySelector("#price-min"),
    priceMax: document.querySelector("#price-max"),
    ratingMin: document.querySelector("#rating-min"),
    reviewsMin: document.querySelector("#reviews-min"),
    excludeTitleKeywords: document.querySelector("#exclude-title-keywords"),
    excludeCategoryKeywords: document.querySelector("#exclude-category-keywords"),
    start: document.querySelector("#start-job"),
    pause: document.querySelector("#pause-job"),
    resume: document.querySelector("#resume-job"),
    stop: document.querySelector("#stop-job"),
    retry: document.querySelector("#retry-job"),
    clear: document.querySelector("#clear-job"),
    message: document.querySelector("#message"),
    jobPanel: document.querySelector("#job-panel"),
    jobTitle: document.querySelector("#job-title"),
    jobMeta: document.querySelector("#job-meta"),
    jobSummary: document.querySelector("#job-summary"),
    jobStatus: document.querySelector("#job-status"),
    progressBar: document.querySelector("#progress-bar"),
    statPages: document.querySelector("#stat-pages"),
    statCurrentPage: document.querySelector("#stat-current-page"),
    statCards: document.querySelector("#stat-cards"),
    statProducts: document.querySelector("#stat-products"),
    statPassed: document.querySelector("#stat-passed"),
    statRejected: document.querySelector("#stat-rejected"),
    statSelected: document.querySelector("#stat-selected"),
    statFailed: document.querySelector("#stat-failed"),
    pageStatuses: document.querySelector("#page-statuses"),
    resultsPanel: document.querySelector("#results-panel"),
    visibleCount: document.querySelector("#visible-count"),
    resultsSummary: document.querySelector("#results-summary"),
    resultView: document.querySelector("#result-view"),
    sortSelect: document.querySelector("#sort-select"),
    selectVisible: document.querySelector("#select-visible"),
    unselectVisible: document.querySelector("#unselect-visible"),
    selectAllPage: document.querySelector("#select-all-page"),
    listSelectionCount: document.querySelector("#list-selection-count"),
    filterKeyword: document.querySelector("#filter-keyword"),
    toggleFilters: document.querySelector("#toggle-filters"),
    filtersDrawer: document.querySelector("#filters-drawer"),
    filterCount: document.querySelector("#filter-count"),
    filterChips: document.querySelector("#filter-chips"),
    filterPriceLabel: document.querySelector("#filter-price-label"),
    filterRatingLabel: document.querySelector("#filter-rating-label"),
    filterReviewsLabel: document.querySelector("#filter-reviews-label"),
    resultFilterScope: document.querySelector("#result-filter-scope"),
    filterPriceMin: document.querySelector("#filter-price-min"),
    filterPriceMax: document.querySelector("#filter-price-max"),
    filterRatingMin: document.querySelector("#filter-rating-min"),
    filterReviewsMin: document.querySelector("#filter-reviews-min"),
    applyFilters: document.querySelector("#apply-filters"),
    resetResultFilters: document.querySelector("#reset-result-filters"),
    productList: document.querySelector("#product-list"),
    selectionSummary: document.querySelector("#selection-summary"),
    exportScope: document.querySelector("#export-scope"),
    exportExcel: document.querySelector("#export-excel"),
    excelExportStatus: document.querySelector("#excel-export-status"),
    appVersion: document.querySelector("#app-version"),
    languageSelect: document.querySelector("#language-select"),
};
let activeJob = null;
let productsPayload = { products: [], passedProductIds: [], selectedProductIds: [] };
let polling = false;
let lastProductsSignature = "";
let hydratedJobId = null;
let resultFiltersDirty = false;
let scanConfigDirty = false;
let productTableSort = null;
let currentAmazonTab = null;
let currentView = "settings";
let autoOpenedResultsJobId = null;
let currentLocale = i18n_1.DEFAULT_LOCALE;
const scanBuilderControls = [
    elements.sourceUrl,
    elements.startPage,
    elements.pagesToScan,
    elements.maxProducts,
    elements.priceMin,
    elements.priceMax,
    elements.ratingMin,
    elements.reviewsMin,
    elements.excludeTitleKeywords,
    elements.excludeCategoryKeywords,
];
function tr(key, params = {}) {
    return (0, i18n_1.translate)(currentLocale, key, params);
}
function localeNumberFormat(options) {
    return new Intl.NumberFormat(currentLocale === "vi" ? "vi-VN" : "en-US", options);
}
function applyStaticTranslations() {
    document.documentElement.lang = currentLocale;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
        const key = node.getAttribute("data-i18n");
        if (key)
            node.textContent = tr(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
        const key = node.getAttribute("data-i18n-placeholder");
        if (key)
            node.setAttribute("placeholder", tr(key));
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
        const key = node.getAttribute("data-i18n-aria-label");
        if (key)
            node.setAttribute("aria-label", tr(key));
    });
    document.title = chrome.runtime.getManifest().name;
    if (elements.languageSelect)
        elements.languageSelect.value = currentLocale;
}
function localizedRuntimeError(error) {
    if (!error || typeof error !== "object")
        return tr("runtime.UNKNOWN_ERROR");
    const code = typeof error.code === "string" ? error.code : "UNKNOWN_ERROR";
    const key = (0, i18n_1.runtimeErrorTranslationKey)(code);
    return tr(key);
}
function jobStatusLabel(status) {
    const key = `job.status.${status}`;
    const label = tr(key);
    return label === key ? String(status).toUpperCase() : label;
}
function pageStatusLabel(status) {
    const key = `page.status.${status}`;
    const label = tr(key);
    return label === key ? String(status) : label;
}
async function readStoredLocale() {
    const result = await chrome.storage.local.get(i18n_1.LOCALE_STORAGE_KEY);
    const saved = result[i18n_1.LOCALE_STORAGE_KEY];
    if (typeof saved === "string")
        return (0, i18n_1.normalizeLocale)(saved);
    return (0, i18n_1.detectBrowserLocale)(navigator.language);
}
async function changeLocale(locale, persist = true) {
    currentLocale = (0, i18n_1.normalizeLocale)(locale);
    if (persist)
        await chrome.storage.local.set({ [i18n_1.LOCALE_STORAGE_KEY]: currentLocale });
    applyStaticTranslations();
    hideMessage();
    updateSourceLink();
    updateStartButtonLabel();
    if (activeJob) {
        syncResultFilterConstraints(activeJob.config.filters);
        renderJob(activeJob);
    }
    renderProducts();
    await chrome.action.setTitle({ title: tr("action.openExtension") });
    await syncCurrentTab({ updateBuilder: false });
}
function showMessage(text, kind) {
    elements.message.textContent = text;
    elements.message.className = `message ${kind}`;
}
function hideMessage() {
    elements.message.className = "message hidden";
    elements.message.textContent = "";
}
function setAppStatus(text, kind = "ready") {
    elements.appStatus.textContent = text;
    elements.appStatus.className = `status ${kind === "ready" ? "" : kind}`.trim();
}
const ACTIVE_VIEW_KEY = "amazon-product-scanner.active-view";
const LEGACY_ACTIVE_VIEW_KEYS = ["amazon-product-research.active-view", "amazon-product-spy.active-view"];
function showView(view, persist = true) {
    currentView = view;
    const showingResults = view === "results";
    elements.resultsView.classList.toggle("hidden", !showingResults);
    elements.settingsView.classList.toggle("hidden", showingResults);
    elements.viewResultsTab.classList.toggle("active", showingResults);
    elements.viewSettingsTab.classList.toggle("active", !showingResults);
    elements.viewResultsTab.setAttribute("aria-selected", String(showingResults));
    elements.viewSettingsTab.setAttribute("aria-selected", String(!showingResults));
    if (persist)
        localStorage.setItem(ACTIVE_VIEW_KEY, view);
}
function initializeView() {
    const legacySaved = LEGACY_ACTIVE_VIEW_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
    const saved = localStorage.getItem(ACTIVE_VIEW_KEY) ?? legacySaved;
    if (saved)
        localStorage.setItem(ACTIVE_VIEW_KEY, saved);
    for (const key of LEGACY_ACTIVE_VIEW_KEYS)
        localStorage.removeItem(key);
    showView(saved === "results" ? "results" : "settings", false);
}
function toggleFilterDrawer(force) {
    const shouldOpen = force ?? elements.filtersDrawer.classList.contains("hidden");
    elements.filtersDrawer.classList.toggle("hidden", !shouldOpen);
    elements.toggleFilters.setAttribute("aria-expanded", String(shouldOpen));
}
function isAmazonTab(tab) {
    if (typeof tab?.id !== "number" || !tab.url)
        return false;
    try {
        return /(?:^|\.)amazon\.com$/i.test(new URL(tab.url).hostname);
    }
    catch {
        return false;
    }
}
function isSupportedListingUrl(url) {
    return (0, parsing_1.detectAmazonSourcePageType)(url) !== "unsupported" && !(0, parsing_1.isAmazonBestSellersRootUrl)(url);
}
function runningScanStatusLabel() {
    if (!activeJob || isTerminal(activeJob.status))
        return null;
    if (activeJob.config.sourcePageType === "search")
        return tr("app.scanningSearch");
    if (activeJob.config.sourcePageType === "best-sellers-department" || activeJob.config.sourcePageType === "best-sellers-category")
        return tr("app.scanningBestSellers");
    return tr("app.scanningAmazon");
}
async function readCurrentAmazonTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return isAmazonTab(tab) ? tab : null;
}
async function syncCurrentTab(options = {}) {
    const tab = await readCurrentAmazonTab();
    currentAmazonTab = tab;
    const banner = elements.currentTabStatus.parentElement;
    banner?.classList.remove("warning", "error");
    if (!tab) {
        elements.currentTabStatus.textContent = tr("tab.notAmazon");
        banner?.classList.add("warning");
        if (!activeJob)
            elements.start.disabled = true;
        const runningLabel = runningScanStatusLabel();
        setAppStatus(runningLabel ?? tr("app.noAmazonTab"), runningLabel ? "success" : "warning");
        return;
    }
    if (!isSupportedListingUrl(tab.url)) {
        elements.currentTabStatus.textContent = tr("tab.unsupported");
        banner?.classList.add("warning");
        if (!activeJob)
            elements.start.disabled = true;
        const runningLabel = runningScanStatusLabel();
        setAppStatus(runningLabel ?? tr("app.unsupportedPage"), runningLabel ? "success" : "warning");
        return;
    }
    elements.currentTabStatus.textContent = tr("tab.ready", { title: tab.title ?? "Amazon" });
    if (canSyncBuilderFromCurrentTab())
        elements.start.disabled = false;
    setAppStatus(runningScanStatusLabel() ?? tr("app.tabReady"));
    if (options.updateBuilder || !elements.sourceUrl.value.trim()) {
        elements.sourceUrl.value = tab.url;
        elements.startPage.value = String((0, parsing_1.parseAmazonPageNumber)(tab.url));
        updateSourceLink();
        if (!activeJob)
            scanConfigDirty = false;
    }
}
async function requireCurrentAmazonTab() {
    await syncCurrentTab();
    if (!currentAmazonTab)
        throw new Error(tr("tab.required"));
    if (!isSupportedListingUrl(currentAmazonTab.url)) {
        throw new Error(tr("tab.requiredSupported"));
    }
    return currentAmazonTab;
}
async function sendCommand(type, payload) {
    const request = {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId: (0, utils_1.createId)("request"),
        type,
        payload,
        sentAt: (0, utils_1.nowIso)(),
    };
    const response = await chrome.runtime.sendMessage(request);
    if (!response?.result?.ok) {
        throw new Error(response?.result && !response.result.ok ? localizedRuntimeError(response.result.error) : tr("message.invalidResponse"));
    }
    return response.result.data;
}
function inputNumber(input, fallback) {
    const value = Number(input.value);
    return Number.isFinite(value) ? value : fallback;
}
function nullableInputNumber(input) {
    if (!input.value.trim())
        return null;
    const value = Number(input.value);
    return Number.isFinite(value) ? value : null;
}
function setNullableInputNumber(input, value) {
    input.value = value === null ? "" : String(value);
}
function parseKeywordList(value) {
    const unique = new Map();
    for (const token of value.split(/[\n,;]+/)) {
        const clean = token.trim();
        if (!clean)
            continue;
        unique.set(clean.toLocaleLowerCase("en-US"), clean);
    }
    return [...unique.values()];
}
function formatKeywordList(values) {
    return values.join(", ");
}
function removeSystemKeywords(values, systemValues) {
    const system = new Set(systemValues.map((value) => value.toLocaleLowerCase("en-US")));
    return values.filter((value) => !system.has(value.toLocaleLowerCase("en-US")));
}
function validateNumericRange(label, min, max) {
    if (min !== null && max !== null && min > max) {
        throw new Error(tr("validation.range", { label }));
    }
}
function validateFilterConfig(filters) {
    validateNumericRange(tr("validation.currentPriceLabel"), filters.currentPrice.min, filters.currentPrice.max);
    validateNumericRange(tr("validation.ratingLabel"), filters.rating.min, filters.rating.max);
    validateNumericRange(tr("validation.reviewsLabel"), filters.reviewCount.min, filters.reviewCount.max);
    if (filters.rating.min !== null && (filters.rating.min < 0 || filters.rating.min > 5)) {
        throw new Error(tr("validation.ratingRange"));
    }
    if (filters.currentPrice.min !== null && filters.currentPrice.min < 0) {
        throw new Error(tr("validation.priceMin"));
    }
    if (filters.currentPrice.max === null) {
        throw new Error(tr("validation.priceMaxRequired"));
    }
    if (filters.currentPrice.max < 0) {
        throw new Error(tr("validation.priceMax"));
    }
    if (filters.reviewCount.min !== null && filters.reviewCount.min < 0) {
        throw new Error(tr("validation.reviewsMin"));
    }
}
function syncResultFilterInputs(filters) {
    elements.filterKeyword.value = filters.text.contains[0] ?? "";
    setNullableInputNumber(elements.filterPriceMin, filters.currentPrice.min);
    setNullableInputNumber(elements.filterPriceMax, filters.currentPrice.max);
    setNullableInputNumber(elements.filterRatingMin, filters.rating.min);
    setNullableInputNumber(elements.filterReviewsMin, filters.reviewCount.min);
    resultFiltersDirty = false;
    elements.applyFilters.classList.remove("filter-dirty");
    elements.toggleFilters.classList.remove("filter-dirty");
    elements.applyFilters.textContent = tr("filters.apply");
    updateFilterUi(filters);
}
function sameNullableNumber(left, right) {
    return left === right;
}
function updateFilterUi(filters = activeJob?.resultFilters) {
    if (!filters || !activeJob) {
        elements.filterCount.textContent = "0";
        elements.filterChips.replaceChildren();
        return;
    }
    const scan = activeJob.config.filters;
    const labels = [];
    const keyword = filters.text.contains[0]?.trim();
    if (keyword)
        labels.push(tr("filters.titleChip", { value: keyword }));
    if (!sameNullableNumber(filters.currentPrice.min, scan.currentPrice.min)
        || !sameNullableNumber(filters.currentPrice.max, scan.currentPrice.max)) {
        labels.push(`$${numberLabel(filters.currentPrice.min, "0")}–$${numberLabel(filters.currentPrice.max, String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD))}`);
    }
    if (!sameNullableNumber(filters.rating.min, scan.rating.min)) {
        labels.push(tr("filters.ratingChip", { value: numberLabel(filters.rating.min, "0") }));
    }
    if (!sameNullableNumber(filters.reviewCount.min, scan.reviewCount.min)) {
        labels.push(tr("filters.reviewsChip", { value: numberLabel(filters.reviewCount.min, "0") }));
    }
    elements.filterCount.textContent = String(labels.length);
    elements.filterChips.replaceChildren(...labels.map((label) => {
        const chip = document.createElement("span");
        chip.className = "filter-chip";
        chip.textContent = label;
        return chip;
    }));
}
function syncBuilderFilterInputs(filters) {
    setNullableInputNumber(elements.priceMin, filters.currentPrice.min);
    setNullableInputNumber(elements.priceMax, filters.currentPrice.max);
    setNullableInputNumber(elements.ratingMin, filters.rating.min);
    setNullableInputNumber(elements.reviewsMin, filters.reviewCount.min);
    elements.excludeTitleKeywords.value = formatKeywordList(removeSystemKeywords(filters.text.excludes ?? [], config_1.SYSTEM_TITLE_EXCLUSION_KEYWORDS));
    elements.excludeCategoryKeywords.value = formatKeywordList(removeSystemKeywords(filters.text.categoryExcludes ?? [], config_1.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS));
}
function numberLabel(value, fallback) {
    return value === null ? fallback : localeNumberFormat({ maximumFractionDigits: 2 }).format(value);
}
function syncResultFilterConstraints(scan) {
    const priceFloor = scan.currentPrice.min ?? 0;
    const priceCeiling = scan.currentPrice.max ?? contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD;
    elements.filterPriceMin.min = String(priceFloor);
    elements.filterPriceMin.max = String(priceCeiling);
    elements.filterPriceMax.min = String(priceFloor);
    elements.filterPriceMax.max = String(priceCeiling);
    elements.filterRatingMin.min = String(scan.rating.min ?? 0);
    elements.filterRatingMin.max = String(scan.rating.max ?? 5);
    elements.filterReviewsMin.min = String(scan.reviewCount.min ?? 0);
    if (scan.reviewCount.max !== null)
        elements.filterReviewsMin.max = String(scan.reviewCount.max);
    else
        elements.filterReviewsMin.removeAttribute("max");
    elements.filterPriceLabel.textContent = tr("filters.priceRange", { min: numberLabel(scan.currentPrice.min, "0"), max: numberLabel(scan.currentPrice.max, String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD)) });
    elements.filterRatingLabel.textContent = tr("filters.ratingFloor", { min: numberLabel(scan.rating.min, "0") });
    elements.filterReviewsLabel.textContent = tr("filters.reviewsFloor", { min: numberLabel(scan.reviewCount.min, "0") });
    elements.resultFilterScope.textContent = tr("filters.scopeDetailed", { min: numberLabel(scan.currentPrice.min, "0"), max: numberLabel(scan.currentPrice.max, String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD)), rating: numberLabel(scan.rating.min, "0"), reviews: numberLabel(scan.reviewCount.min, "0") });
}
function updateStartButtonLabel() {
    if (!activeJob) {
        elements.start.textContent = tr("actions.start");
        return;
    }
    elements.start.textContent = scanConfigDirty
        ? tr("actions.rescanNew")
        : tr("actions.rescan");
}
function hydrateFromJob(job) {
    elements.sourceUrl.value = job.config.sourceUrl;
    elements.startPage.value = String(job.config.pages.startPage);
    elements.pagesToScan.value = String(job.config.pages.pagesToScan);
    elements.maxProducts.value = String(job.config.maxProducts);
    syncBuilderFilterInputs(job.config.filters);
    syncResultFilterConstraints(job.config.filters);
    syncResultFilterInputs(job.resultFilters);
    elements.resultView.value = "passed";
    productTableSort = job.config.sourcePageType === "search" ? null : { key: "rank", direction: "asc" };
    updateSourceLink();
    scanConfigDirty = false;
    updateStartButtonLabel();
    hydratedJobId = job.id;
}
function markResultFiltersDirty() {
    resultFiltersDirty = true;
    elements.applyFilters.classList.add("filter-dirty");
    elements.applyFilters.textContent = tr("filters.applyChanges");
    elements.toggleFilters.classList.add("filter-dirty");
}
function markScanConfigDirty() {
    if (!activeJob)
        return;
    scanConfigDirty = true;
    updateStartButtonLabel();
}
function setScanBuilderDisabled(disabled) {
    scanBuilderControls.forEach((control) => {
        control.disabled = disabled;
    });
}
function enforceRequiredPriceMaxInput(input) {
    if (!input.value.trim()) {
        input.value = String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD);
        return;
    }
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < 0) {
        input.value = String(contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD);
    }
}
function clampNumber(value, min, max) {
    return Math.min(Math.max(value, min), max);
}
function enforceResultFilterBounds() {
    if (!activeJob)
        return;
    const scan = activeJob.config.filters;
    const priceMin = scan.currentPrice.min ?? 0;
    const priceMax = scan.currentPrice.max ?? contracts_1.DEFAULT_MAX_CURRENT_PRICE_USD;
    const ratingMin = scan.rating.min ?? 0;
    const ratingMax = scan.rating.max ?? 5;
    const reviewsMin = scan.reviewCount.min ?? 0;
    const reviewsMax = scan.reviewCount.max ?? Number.MAX_SAFE_INTEGER;
    const controls = [
        [elements.filterPriceMin, priceMin, priceMax],
        [elements.filterPriceMax, priceMin, priceMax],
        [elements.filterRatingMin, ratingMin, ratingMax],
        [elements.filterReviewsMin, reviewsMin, reviewsMax],
    ];
    for (const [input, min, max] of controls) {
        const value = Number(input.value);
        input.value = String(Number.isFinite(value) ? clampNumber(value, min, max) : min);
    }
}
function buildScanCriteria() {
    return {
        ...contracts_1.LOW_PRICE_HIGH_RATING_FILTER,
        text: {
            contains: [],
            excludes: (0, config_1.mergeExclusionKeywords)(config_1.SYSTEM_TITLE_EXCLUSION_KEYWORDS, parseKeywordList(elements.excludeTitleKeywords.value)),
            categoryExcludes: (0, config_1.mergeExclusionKeywords)(config_1.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS, parseKeywordList(elements.excludeCategoryKeywords.value)),
            asinQuery: "",
        },
        currentPrice: {
            min: nullableInputNumber(elements.priceMin),
            max: nullableInputNumber(elements.priceMax),
        },
        rating: { min: nullableInputNumber(elements.ratingMin), max: null },
        reviewCount: { min: nullableInputNumber(elements.reviewsMin), max: null },
        sponsored: "all",
    };
}
function buildResultFilterConfig() {
    const scan = activeJob?.config.filters ?? contracts_1.LOW_PRICE_HIGH_RATING_FILTER;
    const base = activeJob?.resultFilters ?? scan;
    const enteredPriceMax = nullableInputNumber(elements.filterPriceMax);
    return {
        ...base,
        text: {
            ...base.text,
            contains: elements.filterKeyword.value.trim() ? [elements.filterKeyword.value.trim()] : [],
        },
        currentPrice: {
            min: nullableInputNumber(elements.filterPriceMin) ?? scan.currentPrice.min,
            max: enteredPriceMax === null ? scan.currentPrice.max : enteredPriceMax,
        },
        rating: { ...base.rating, min: nullableInputNumber(elements.filterRatingMin) ?? scan.rating.min },
        reviewCount: { ...base.reviewCount, min: nullableInputNumber(elements.filterReviewsMin) ?? scan.reviewCount.min },
    };
}
function buildJobConfig() {
    const sourceUrl = elements.sourceUrl.value.trim();
    const descriptor = (0, parsing_1.describeAmazonListingUrl)(sourceUrl);
    if (descriptor.sourcePageType === "unsupported") {
        if ((0, parsing_1.isAmazonBestSellersRootUrl)(sourceUrl)) {
            throw new Error(tr("message.bestSellersRootUnsupported"));
        }
        throw new Error(tr("message.onlySupportedPages"));
    }
    const keyword = descriptor.keyword || descriptor.departmentSlug || "Amazon Best Sellers";
    return {
        marketplace: "amazon-us",
        sourcePageType: descriptor.sourcePageType,
        sourceUrl,
        keyword,
        sort: descriptor.sort,
        pages: {
            startPage: Math.trunc(inputNumber(elements.startPage, 1)),
            pagesToScan: Math.trunc(inputNumber(elements.pagesToScan, 3)),
        },
        maxProducts: Math.trunc(inputNumber(elements.maxProducts, 500)),
        filters: buildScanCriteria(),
        behavior: {
            scanMode: "current-tab",
            restoreInitialUrlAfterCompletion: false,
            pageLoadTimeoutMs: 45_000,
            parseTimeoutMs: 110_000,
            stopOnRobotCheck: true,
            stopOnAccessDenied: true,
            retryPolicy: {
                maxAttemptsPerPage: 2,
                initialBackoffMs: 1500,
                maxBackoffMs: 5000,
            },
        },
    };
}
function updateSourceLink() {
    const value = elements.sourceUrl.value.trim();
    elements.sourceUrlLink.href = value || "#";
    elements.sourceUrlLink.textContent = value ? tr("settings.openAmazon") : tr("settings.noUrl");
    if (value)
        elements.startPage.value = String((0, parsing_1.parseAmazonPageNumber)(value));
}
function canPause(status) {
    return status === "running" || status === "queued" || status === "initializing";
}
function isTerminal(status) {
    return status === "completed" || status === "partial" || status === "stopped" || status === "failed" || status === "blocked";
}
function canSyncBuilderFromCurrentTab() {
    return activeJob === null || isTerminal(activeJob.status);
}
function formatRankRanges(ranks) {
    if (!ranks.length)
        return "";
    const sorted = [...new Set(ranks)].sort((a, b) => a - b);
    const ranges = [];
    let start = sorted[0];
    let previous = start;
    for (const rank of sorted.slice(1)) {
        if (rank === previous + 1) {
            previous = rank;
            continue;
        }
        ranges.push(start === previous ? `#${start}` : `#${start}–#${previous}`);
        start = rank;
        previous = rank;
    }
    ranges.push(start === previous ? `#${start}` : `#${start}–#${previous}`);
    return ranges.join(", ");
}
function renderJob(job) {
    activeJob = job;
    if (!job) {
        elements.jobPanel.classList.add("hidden");
        setScanBuilderDisabled(false);
        scanConfigDirty = false;
        updateStartButtonLabel();
        elements.pause.disabled = true;
        elements.resume.disabled = true;
        elements.stop.disabled = true;
        elements.retry.disabled = true;
        elements.clear.disabled = true;
        hydratedJobId = null;
        autoOpenedResultsJobId = null;
        setAppStatus(tr("app.ready"));
        updateExportControls();
        if (currentView !== "settings")
            showView("settings");
        return;
    }
    elements.jobPanel.classList.remove("hidden");
    if (hydratedJobId !== job.id)
        hydrateFromJob(job);
    elements.jobTitle.textContent = job.config.sourcePageType === "search"
        ? (job.config.keyword || "Amazon Search Job")
        : `Best Sellers · ${job.config.keyword}`;
    const sourceLabel = job.config.sourcePageType === "search" ? "Search" : "Best Sellers";
    const pageEnd = job.config.pages.startPage + job.config.pages.pagesToScan - 1;
    const searchSort = job.config.sourcePageType === "search" && job.config.sort.label !== "Featured"
        ? ` · ${job.config.sort.label}`
        : "";
    elements.jobMeta.textContent = `${sourceLabel}${searchSort} · ${tr("job.pageRange", { start: job.config.pages.startPage, end: pageEnd })}`;
    const derivedTerminal = (0, services_1.deriveTerminalJobStatus)(job.pageRecords);
    const stateConflict = job.status === "completed" && derivedTerminal !== "completed";
    const displayedStatus = stateConflict ? "failed" : job.status;
    elements.jobStatus.textContent = stateConflict ? tr("job.stateConflict") : jobStatusLabel(job.status);
    elements.jobStatus.className = `job-status ${displayedStatus}`;
    const completedOrSkipped = job.pageRecords.filter((record) => record.status === "completed" || record.status === "partial" || record.status === "skipped").length;
    const progress = job.counters.pagesPlanned
        ? Math.min(100, completedOrSkipped / job.counters.pagesPlanned * 100)
        : 0;
    elements.progressBar.style.width = `${progress}%`;
    const number = localeNumberFormat();
    const completedPages = job.counters.pagesCompleted + job.counters.pagesPartial;
    elements.jobSummary.textContent = tr("job.summary", { completed: completedPages, planned: job.counters.pagesPlanned, checked: number.format(job.counters.snapshotsParsed), saved: number.format(job.counters.uniqueProducts) });
    elements.statPages.textContent = `${completedPages} / ${job.counters.pagesPlanned}`;
    elements.statCurrentPage.textContent = job.currentPage
        ? tr("job.processingPage", { page: job.currentPage })
        : isTerminal(job.status) ? tr("job.finished") : tr("job.waiting");
    elements.statCards.textContent = number.format(job.counters.snapshotsParsed);
    elements.statProducts.textContent = number.format(job.counters.uniqueProducts);
    elements.statPassed.textContent = number.format(job.counters.passedProducts);
    elements.statRejected.textContent = number.format(job.counters.rejectedSnapshots);
    elements.statSelected.textContent = number.format(job.counters.selectedProducts);
    elements.statFailed.textContent = String(job.counters.pagesFailed + job.counters.pagesPartial);
    elements.pageStatuses.replaceChildren(...job.pageRecords.map((record) => {
        const chip = document.createElement("span");
        chip.className = `page-chip ${record.status}`;
        const hydrationProgress = record.hydrationTargetCards
            ? ` ${record.hydrationLoadedCards}/${record.hydrationTargetCards}`
            : "";
        chip.textContent = `P${record.pageNumber}:${hydrationProgress} · ${pageStatusLabel(record.status)}`;
        if (record.hydrationStatus === "partial") {
            const missing = formatRankRanges(record.hydrationMissingRanks);
            chip.title = tr("page.partialTitle", { loaded: record.hydrationLoadedCards, target: record.hydrationTargetCards ?? 50, missing: missing ? tr("page.missingRanks", { ranks: missing }) : "", cycle: record.retryCycle });
        }
        else if (record.attempts.length) {
            chip.title = tr("page.attemptsTitle", { attempts: record.attempts.length, cycle: record.retryCycle });
        }
        return chip;
    }));
    const terminal = isTerminal(job.status);
    setScanBuilderDisabled(!terminal);
    elements.start.disabled = !terminal;
    updateStartButtonLabel();
    elements.pause.disabled = !canPause(job.status);
    elements.resume.disabled = job.status !== "paused" && job.status !== "blocked" && job.status !== "failed";
    elements.stop.disabled = terminal || job.status === "stop-requested";
    elements.retry.disabled = !job.pageRecords.some((record) => record.status === "failed" || record.status === "blocked" || record.status === "partial");
    elements.clear.disabled = !terminal && job.status !== "paused";
    updateExportControls();
    if (job.status === "running")
        setAppStatus(tr("app.scanning"), "working");
    else if (job.status === "failed" || job.status === "blocked")
        setAppStatus(tr("app.needsAttention"), "error");
    else if (job.status === "partial")
        setAppStatus(tr("app.partialScan"), "warning");
    else if (job.status === "completed")
        setAppStatus(tr("app.scanComplete"));
    else
        setAppStatus(jobStatusLabel(job.status));
}
function money(value) {
    return value === null ? "—" : localeNumberFormat({ style: "currency", currency: "USD" }).format(value);
}
function count(value) {
    return value === null ? "—" : localeNumberFormat().format(value);
}
function compactCount(value) {
    return value === null
        ? "—"
        : localeNumberFormat({ notation: "compact", maximumFractionDigits: 1 }).format(value);
}
function unitPriceText(unit) {
    const amount = `$${unit.amount.toFixed(2)}`;
    const basis = unit.basisQuantity !== null && unit.basisQuantity !== 1 ? `${unit.basisQuantity} ` : "";
    const label = unit.unitLabel || "unit";
    return `(${amount}/${basis}${label})`;
}
function visibleProducts() {
    const products = (0, services_1.selectProductsForResultView)({
        products: productsPayload.products,
        passedProductIds: productsPayload.passedProductIds,
        selectedProductIds: productsPayload.selectedProductIds,
        view: elements.resultView.value,
    });
    return (0, services_1.sortProductsForTable)(products, productTableSort);
}
function syncSortSelect() {
    elements.sortSelect.value = productTableSort
        ? `${productTableSort.key}:${productTableSort.direction}`
        : "default";
}
function updateProductSort(value) {
    if (value === "default") {
        productTableSort = null;
    }
    else {
        const [key, direction] = value.split(":");
        productTableSort = { key, direction };
    }
    renderProducts();
}
function renderProducts() {
    syncSortSelect();
    const visible = visibleProducts();
    const selected = new Set(productsPayload.selectedProductIds);
    const selectedVisible = visible.filter((product) => selected.has(product.productId)).length;
    const stored = productsPayload.products.length;
    const viewLabel = elements.resultView.selectedOptions[0]?.textContent ?? tr("stats.results");
    elements.visibleCount.textContent = `${visible.length} / ${stored}`;
    elements.resultsTabCount.textContent = String(stored);
    const summaryText = resultFiltersDirty
        ? tr("filters.dirty", { view: viewLabel })
        : stored === 0 ? tr("results.noResults") : "";
    elements.resultsSummary.textContent = summaryText;
    elements.resultsSummary.classList.toggle("hidden", !summaryText);
    elements.listSelectionCount.textContent = tr("selection.selectedVisible", { selected: selectedVisible, total: visible.length });
    elements.selectionSummary.textContent = tr("selection.selected", { count: selected.size });
    elements.selectAllPage.checked = visible.length > 0 && selectedVisible === visible.length;
    elements.selectAllPage.indeterminate = selectedVisible > 0 && selectedVisible < visible.length;
    elements.productList.replaceChildren();
    updateExportControls();
    updateFilterUi();
    if (!visible.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = activeJob
            ? tr("empty.noProductsInView")
            : tr("empty.noProducts");
        elements.productList.append(empty);
        return;
    }
    visible.forEach((product, index) => {
        const row = document.createElement("article");
        row.className = `product-row${selected.has(product.productId) ? " selected" : ""}`;
        row.setAttribute("role", "listitem");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "product-select";
        checkbox.checked = selected.has(product.productId);
        checkbox.setAttribute("aria-label", tr("product.selectAria", { name: product.title || product.asin }));
        checkbox.addEventListener("change", () => void updateSelection([product.productId], checkbox.checked));
        const indexLabel = document.createElement("span");
        indexLabel.className = "product-index";
        indexLabel.textContent = String(index + 1);
        const image = document.createElement("img");
        image.className = "product-image";
        image.loading = "lazy";
        image.alt = product.title || product.asin;
        if (product.imageUrl)
            image.src = product.imageUrl;
        const copy = document.createElement("div");
        copy.className = "product-copy";
        const title = document.createElement("a");
        title.className = "product-title";
        title.href = product.canonicalUrl;
        title.target = "_blank";
        title.rel = "noreferrer";
        title.textContent = product.title || tr("product.unknownTitle");
        title.title = product.title || product.asin;
        const meta = document.createElement("div");
        meta.className = "product-meta";
        const addMeta = (text, className = "") => {
            const item = document.createElement("span");
            item.textContent = text;
            if (className)
                item.className = className;
            meta.append(item);
        };
        addMeta(`ASIN ${product.asin}`);
        addMeta(product.rating === null ? "★ —" : `★ ${product.rating.toFixed(1)}`);
        addMeta(tr("product.reviews", { count: compactCount(product.reviewCount) }));
        if (product.primaryPlacement.bestSellerRank !== null) {
            addMeta(tr("product.rank", { rank: product.primaryPlacement.bestSellerRank }), "rank-value");
        }
        const position = product.primaryPlacement.bestSellerRank
            ?? product.primaryPlacement.organicPosition
            ?? product.primaryPlacement.visualPosition;
        addMeta(`P${product.primaryPlacement.pageNumber} · #${position}`);
        if (product.bought.text)
            addMeta(product.bought.text);
        copy.append(title, meta);
        const price = document.createElement("div");
        price.className = "product-price";
        const mainPrice = document.createElement("span");
        mainPrice.className = "price-main";
        mainPrice.textContent = money(product.pricing.current?.amount ?? null);
        price.append(mainPrice);
        if (product.pricing.unit) {
            const unitPrice = document.createElement("span");
            unitPrice.className = "unit-price";
            unitPrice.textContent = unitPriceText(product.pricing.unit);
            price.append(unitPrice);
        }
        row.append(checkbox, indexLabel, image, copy, price);
        elements.productList.append(row);
    });
}
async function refreshProducts(force = false) {
    if (!activeJob)
        return;
    const signature = `${activeJob.id}|${activeJob.counters.uniqueProducts}|${activeJob.counters.passedProducts}|${activeJob.counters.selectedProducts}|${activeJob.updatedAt}`;
    if (!force && signature === lastProductsSignature)
        return;
    productsPayload = await sendCommand("job/products/list", { jobId: activeJob.id });
    lastProductsSignature = signature;
    renderProducts();
    if (productsPayload.products.length > 0 && isTerminal(activeJob.status) && autoOpenedResultsJobId !== activeJob.id) {
        autoOpenedResultsJobId = activeJob.id;
        showView("results");
    }
}
async function refreshState(forceProducts = false) {
    try {
        const job = await sendCommand("job/get-active", {});
        renderJob(job);
        await refreshProducts(forceProducts);
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.readJobFailed"), "error");
    }
}
async function pollLoop() {
    if (polling)
        return;
    polling = true;
    while (polling) {
        await refreshState();
        await new Promise((resolve) => setTimeout(resolve, activeJob && !isTerminal(activeJob.status) ? 900 : 1800));
    }
}
async function startJob() {
    hideMessage();
    try {
        const tab = await requireCurrentAmazonTab();
        const config = buildJobConfig();
        validateFilterConfig(config.filters);
        const parsed = new URL(config.sourceUrl);
        if (!/(?:^|\.)amazon\.com$/i.test(parsed.hostname))
            throw new Error(tr("message.invalidAmazonUrl"));
        if ((0, parsing_1.detectAmazonSourcePageType)(config.sourceUrl) === "unsupported")
            throw new Error(tr("message.unsupportedAmazonUrl"));
        elements.start.disabled = true;
        const job = await sendCommand("job/create", { config, sourceTabId: tab.id });
        productsPayload = { products: [], passedProductIds: [], selectedProductIds: [] };
        lastProductsSignature = "";
        autoOpenedResultsJobId = null;
        scanConfigDirty = false;
        syncResultFilterConstraints(config.filters);
        syncResultFilterInputs(job.resultFilters);
        elements.resultView.value = "passed";
        renderJob(job);
        showMessage(job.config.sourcePageType === "search"
            ? tr("message.searchJobCreated")
            : tr("message.bestSellersJobCreated"), "success");
        await refreshState(true);
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.createJobFailed"), "error");
    }
    finally {
        elements.start.disabled = activeJob ? !isTerminal(activeJob.status) : false;
    }
}
async function jobAction(type) {
    if (!activeJob)
        return;
    try {
        const job = await sendCommand(type, { jobId: activeJob.id });
        renderJob(job);
        const action = type.split("/")[1];
        showMessage(tr("message.jobActionSent", { action: tr(`job.action.${action}`) }), "info");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.updateJobFailed"), "error");
    }
}
async function clearJob() {
    if (!activeJob)
        return;
    if (!confirm(tr("message.clearConfirm")))
        return;
    try {
        await sendCommand("job/clear-results", { jobId: activeJob.id });
        activeJob = null;
        productsPayload = { products: [], passedProductIds: [], selectedProductIds: [] };
        lastProductsSignature = "";
        hydratedJobId = null;
        scanConfigDirty = false;
        renderJob(null);
        renderProducts();
        showView("settings");
        showMessage(tr("message.jobCleared"), "success");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.clearJobFailed"), "error");
    }
}
async function applyFilters() {
    if (!activeJob)
        return;
    try {
        elements.applyFilters.disabled = true;
        const filters = buildResultFilterConfig();
        validateFilterConfig(filters);
        const scope = (0, services_1.validateResultFiltersWithinScanCriteria)(activeJob.config.filters, filters);
        if (!scope.valid)
            throw new Error(tr("filters.outsideScan"));
        const job = await sendCommand("result-filters/update", { jobId: activeJob.id, filters });
        activeJob = job;
        syncResultFilterInputs(job.resultFilters);
        elements.resultView.value = "passed";
        renderJob(job);
        await refreshProducts(true);
        renderProducts();
        showMessage(tr("message.filtersUpdated", { passed: job.counters.passedProducts, total: job.counters.uniqueProducts }), "success");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.applyFiltersFailed"), "error");
    }
    finally {
        elements.applyFilters.disabled = false;
    }
}
async function resetResultFilters() {
    if (!activeJob)
        return;
    try {
        elements.resetResultFilters.disabled = true;
        const job = await sendCommand("result-filters/update", {
            jobId: activeJob.id,
            filters: structuredClone(activeJob.config.filters),
        });
        activeJob = job;
        syncResultFilterInputs(job.resultFilters);
        elements.resultView.value = "passed";
        renderJob(job);
        await refreshProducts(true);
        showMessage(tr("message.filtersReset", { passed: job.counters.passedProducts, total: job.counters.uniqueProducts }), "success");
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.resetFiltersFailed"), "error");
    }
    finally {
        elements.resetResultFilters.disabled = false;
    }
}
async function updateSelection(ids, selected) {
    if (!activeJob || ids.length === 0)
        return;
    try {
        await sendCommand("selection/set", { jobId: activeJob.id, productIds: ids, selected });
        const set = new Set(productsPayload.selectedProductIds);
        ids.forEach((id) => selected ? set.add(id) : set.delete(id));
        productsPayload.selectedProductIds = [...set];
        renderProducts();
        await refreshState(true);
    }
    catch (error) {
        showMessage(error instanceof Error ? error.message : tr("message.selectionFailed"), "error");
    }
}
function productsForExportScope(scope) {
    const selectedIds = new Set(productsPayload.selectedProductIds);
    const passedIds = new Set(productsPayload.passedProductIds);
    let products = productsPayload.products;
    if (scope === "selected")
        products = products.filter((product) => selectedIds.has(product.productId));
    else if (scope === "passed")
        products = products.filter((product) => passedIds.has(product.productId));
    return (0, services_1.sortProductsForTable)(products, productTableSort);
}
function updateExportControls() {
    const scope = elements.exportScope.value;
    const productCount = productsForExportScope(scope).length;
    const disabled = !activeJob || productCount === 0;
    elements.exportExcel.disabled = disabled;
    elements.exportExcel.textContent = `${tr("export.button")} · ${productCount}`;
}
function fileSafe(value) {
    return value
        .normalize("NFKD")
        .replace(/[\\/:*?"<>|]+/g, "-")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70) || "amazon-products";
}
function localFileTimestamp(date = new Date()) {
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}
function exportExcelFile() {
    if (!activeJob)
        return;
    try {
        const scope = elements.exportScope.value;
        const products = productsForExportScope(scope);
        if (!products.length)
            throw new Error(tr("message.noExportProducts"));
        const rows = products.map((product) => (0, services_1.mapProductToExportRow)(product));
        const keyword = fileSafe(activeJob.config.keyword || "amazon-products");
        const fileName = `amazon-product-scanner_${keyword}_${localFileTimestamp()}.xlsx`;
        (0, excel_1.downloadExcel)(rows, fileName);
        elements.excelExportStatus.textContent = tr("message.exportCreated", { fileName, count: rows.length });
        showMessage(tr("message.exportSuccess", { count: rows.length }), "success");
    }
    catch (error) {
        const message = error instanceof Error ? error.message : tr("message.exportFailed");
        elements.excelExportStatus.textContent = message;
        showMessage(message, "error");
    }
}
if (elements.appVersion)
    elements.appVersion.textContent = `v${chrome.runtime.getManifest().version}`;
elements.viewResultsTab.addEventListener("click", () => showView("results"));
elements.viewSettingsTab.addEventListener("click", () => showView("settings"));
elements.languageSelect.addEventListener("change", () => void changeLocale(elements.languageSelect.value));
elements.toggleFilters.addEventListener("click", () => toggleFilterDrawer());
elements.refreshCurrentTab.addEventListener("click", () => void syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() }));
scanBuilderControls.forEach((control) => {
    control.addEventListener("input", markScanConfigDirty);
    control.addEventListener("change", markScanConfigDirty);
});
elements.priceMax.addEventListener("change", () => enforceRequiredPriceMaxInput(elements.priceMax));
elements.priceMax.addEventListener("blur", () => enforceRequiredPriceMaxInput(elements.priceMax));
[elements.filterPriceMin, elements.filterPriceMax, elements.filterRatingMin, elements.filterReviewsMin].forEach((input) => {
    input.addEventListener("change", enforceResultFilterBounds);
    input.addEventListener("blur", enforceResultFilterBounds);
});
elements.start.addEventListener("click", () => void startJob());
elements.pause.addEventListener("click", () => void jobAction("job/pause"));
elements.resume.addEventListener("click", () => void jobAction("job/resume"));
elements.stop.addEventListener("click", () => void jobAction("job/stop"));
elements.retry.addEventListener("click", () => void jobAction("job/retry-failed-pages"));
elements.clear.addEventListener("click", () => void clearJob());
elements.applyFilters.addEventListener("click", () => void applyFilters());
elements.resetResultFilters.addEventListener("click", () => void resetResultFilters());
elements.resultView.addEventListener("change", renderProducts);
elements.sortSelect.addEventListener("change", () => updateProductSort(elements.sortSelect.value));
const resultFilterControls = [
    elements.filterKeyword,
    elements.filterPriceMin,
    elements.filterPriceMax,
    elements.filterRatingMin,
    elements.filterReviewsMin,
];
resultFilterControls.forEach((control) => {
    control.addEventListener("input", markResultFiltersDirty);
    control.addEventListener("change", markResultFiltersDirty);
    control.addEventListener("keydown", (event) => {
        const keyboardEvent = event;
        if (keyboardEvent.key === "Enter") {
            keyboardEvent.preventDefault();
            void applyFilters();
        }
    });
});
elements.selectVisible.addEventListener("click", () => void updateSelection(visibleProducts().map((product) => product.productId), true));
elements.unselectVisible.addEventListener("click", () => void updateSelection(visibleProducts().map((product) => product.productId), false));
elements.selectAllPage.addEventListener("change", () => void updateSelection(visibleProducts().map((product) => product.productId), elements.selectAllPage.checked));
elements.exportScope.addEventListener("change", updateExportControls);
elements.exportExcel.addEventListener("click", exportExcelFile);
chrome.tabs.onActivated.addListener(() => {
    void syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() });
});
chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
    if (tab.active && (changeInfo.url || changeInfo.status === "complete")) {
        void syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() });
    }
});
void (async () => {
    currentLocale = await readStoredLocale();
    applyStaticTranslations();
    await chrome.action.setTitle({ title: tr("action.openExtension") });
    initializeView();
    updateSourceLink();
    updateStartButtonLabel();
    await refreshState(true);
    await syncCurrentTab({ updateBuilder: canSyncBuilderFromCurrentTab() });
    await pollLoop();
})();
