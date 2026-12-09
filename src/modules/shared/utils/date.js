"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nowIso = nowIso;
exports.isIsoDateTime = isIsoDateTime;
function nowIso() {
    return new Date().toISOString();
}
function isIsoDateTime(value) {
    return value.length >= 20 && Number.isFinite(Date.parse(value));
}
