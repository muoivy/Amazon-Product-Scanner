"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getXlsxRuntime = getXlsxRuntime;
function getXlsxRuntime() {
    const runtime = globalThis.__AMAZON_SPY_XLSX__;
    if (!runtime) {
        throw new Error("SheetJS runtime is unavailable. Reload the Amazon Product Scanner Side Panel.");
    }
    return runtime;
}
