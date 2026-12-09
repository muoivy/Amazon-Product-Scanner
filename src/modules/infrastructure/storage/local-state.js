"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getActiveJob = getActiveJob;
exports.saveActiveJob = saveActiveJob;
exports.clearActiveJob = clearActiveJob;
exports.listRecentJobs = listRecentJobs;
exports.cleanupLegacyLocalState = cleanupLegacyLocalState;
const services_1 = require("domain/services/index.js");
const ACTIVE_JOB_KEY = "aps.activeJob";
const RECENT_JOBS_KEY = "aps.recentJobs";
const LEGACY_SETTINGS_KEY = "aps.settings";
async function getActiveJob() {
    const result = await chrome.storage.local.get(ACTIVE_JOB_KEY);
    const raw = result[ACTIVE_JOB_KEY];
    const migrated = (0, services_1.migrateStoredScanJob)(raw);
    if (!migrated)
        return null;
    const rawJob = raw;
    if (rawJob?.schemaVersion !== migrated.schemaVersion
        || rawJob?.dataPolicyVersion !== migrated.dataPolicyVersion
        || !rawJob?.resultFilters) {
        await chrome.storage.local.set({ [ACTIVE_JOB_KEY]: migrated });
    }
    return migrated;
}
async function saveActiveJob(job) {
    const summaries = await listRecentJobs(20);
    const next = [(0, services_1.summarizeJob)(job), ...summaries.filter((item) => item.id !== job.id)].slice(0, 20);
    await chrome.storage.local.set({
        [ACTIVE_JOB_KEY]: job,
        [RECENT_JOBS_KEY]: next,
    });
}
async function clearActiveJob(jobId) {
    const active = await getActiveJob();
    if (active?.id === jobId)
        await chrome.storage.local.remove(ACTIVE_JOB_KEY);
}
async function listRecentJobs(limit) {
    const result = await chrome.storage.local.get(RECENT_JOBS_KEY);
    const jobs = result[RECENT_JOBS_KEY] ?? [];
    return jobs.slice(0, limit);
}
/** Remove settings persisted by versions that supported Google Sheets export. */
async function cleanupLegacyLocalState() {
    await chrome.storage.local.remove(LEGACY_SETTINGS_KEY);
}
