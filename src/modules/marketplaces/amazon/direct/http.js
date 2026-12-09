"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertAmazonUsUrl = assertAmazonUsUrl;
exports.fetchAmazonHtml = fetchAmazonHtml;

function assertAmazonUsUrl(value) {
    let url;
    try {
        url = new URL(value);
    }
    catch {
        throw new Error("Amazon URL không hợp lệ.");
    }
    if (url.protocol !== "https:" || url.hostname.toLowerCase() !== "www.amazon.com") {
        throw new Error("Direct acquisition chỉ hỗ trợ https://www.amazon.com/.");
    }
    return url;
}

async function fetchAmazonHtml(url, options = {}) {
    assertAmazonUsUrl(url);
    const timeoutMs = Number.isFinite(options.timeoutMs) ? Math.max(1_000, options.timeoutMs) : 45_000;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const started = globalThis.performance?.now?.() ?? Date.now();
    try {
        const response = await fetch(url, {
            method: options.method || "GET",
            credentials: "include",
            redirect: "follow",
            cache: "no-store",
            headers: options.headers || undefined,
            body: options.body ?? undefined,
            referrer: options.referrer || undefined,
            referrerPolicy: options.referrer ? "strict-origin-when-cross-origin" : undefined,
            signal: controller.signal,
        });
        const html = await response.text();
        const ended = globalThis.performance?.now?.() ?? Date.now();
        return {
            response,
            html,
            effectiveUrl: response.url || url,
            durationMs: Math.max(0, Math.round((ended - started) * 100) / 100),
        };
    }
    finally {
        clearTimeout(timeout);
    }
}
