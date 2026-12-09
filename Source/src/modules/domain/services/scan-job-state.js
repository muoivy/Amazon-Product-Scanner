"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasActivePage = hasActivePage;
exports.deriveTerminalJobStatus = deriveTerminalJobStatus;
exports.recoverInterruptedPages = recoverInterruptedPages;
exports.preparePagesForManualRetry = preparePagesForManualRetry;
const ACTIVE_PAGE_STATUSES = new Set([
    "pending",
    "loading",
    "parsing",
]);
function hasActivePage(records) {
    return records.some((record) => ACTIVE_PAGE_STATUSES.has(record.status));
}
/**
 * Derive a terminal job state from page states. Returns null while any page is
 * still runnable/in progress. A job can never be completed while a page is
 * pending, loading, parsing, partial, failed or blocked.
 */
function deriveTerminalJobStatus(records) {
    if (!records.length || hasActivePage(records))
        return null;
    if (records.some((record) => record.status === "blocked"))
        return "blocked";
    if (records.some((record) => record.status === "failed"))
        return "failed";
    if (records.some((record) => record.status === "partial"))
        return "partial";
    if (records.every((record) => record.status === "completed" || record.status === "skipped")) {
        return "completed";
    }
    return null;
}
function recoverInterruptedPages(records) {
    return records.map((record) => record.status === "loading" || record.status === "parsing"
        ? { ...record, status: "pending", completedAt: null }
        : record);
}
/** Manual retry creates a new generation with a fresh automatic-attempt budget. */
function preparePagesForManualRetry(records) {
    return records.map((record) => record.status === "failed" || record.status === "blocked" || record.status === "partial"
        ? {
            ...record,
            status: "pending",
            retryCycle: record.retryCycle + 1,
            completedAt: null,
        }
        : record);
}
