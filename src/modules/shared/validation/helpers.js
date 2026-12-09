"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationCollector = void 0;
exports.isRecord = isRecord;
exports.isIsoDateTime = isIsoDateTime;
exports.isAmazonUrl = isAmazonUrl;
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
class ValidationCollector {
    issues = [];
    add(path, code, message) {
        this.issues.push({ path, code, message });
    }
    requireRecord(value, path) {
        if (!isRecord(value)) {
            this.add(path, "invalid_type", "Expected an object");
            return null;
        }
        return value;
    }
    requireString(value, path, allowEmpty = false) {
        if (typeof value !== "string") {
            this.add(path, "invalid_type", "Expected a string");
            return null;
        }
        if (!allowEmpty && value.trim().length === 0) {
            this.add(path, "too_small", "String must not be empty");
            return null;
        }
        return value;
    }
    requireBoolean(value, path) {
        if (typeof value !== "boolean") {
            this.add(path, "invalid_type", "Expected a boolean");
            return null;
        }
        return value;
    }
    requireFiniteNumber(value, path) {
        if (typeof value !== "number" || !Number.isFinite(value)) {
            this.add(path, "invalid_type", "Expected a finite number");
            return null;
        }
        return value;
    }
    requireInteger(value, path, options = {}) {
        const parsed = this.requireFiniteNumber(value, path);
        if (parsed === null)
            return null;
        if (!Number.isInteger(parsed)) {
            this.add(path, "invalid_integer", "Expected an integer");
            return null;
        }
        if (options.min !== undefined && parsed < options.min) {
            this.add(path, "too_small", `Must be at least ${options.min}`);
        }
        if (options.max !== undefined && parsed > options.max) {
            this.add(path, "too_big", `Must be at most ${options.max}`);
        }
        return parsed;
    }
    requireArray(value, path) {
        if (!Array.isArray(value)) {
            this.add(path, "invalid_type", "Expected an array");
            return null;
        }
        return value;
    }
    requireEnum(value, allowed, path) {
        if (typeof value !== "string" || !allowed.includes(value)) {
            this.add(path, "invalid_enum", `Expected one of: ${allowed.join(", ")}`);
            return null;
        }
        return value;
    }
    rejectUnknownKeys(record, allowed, path = "$") {
        const allowedSet = new Set(allowed);
        for (const key of Object.keys(record)) {
            if (!allowedSet.has(key)) {
                this.add(path === "$" ? key : `${path}.${key}`, "unknown_key", "Unknown field");
            }
        }
    }
}
exports.ValidationCollector = ValidationCollector;
function isIsoDateTime(value) {
    return /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value));
}
function isAmazonUrl(value) {
    try {
        return /(?:^|\.)amazon\.com$/i.test(new URL(value).hostname);
    }
    catch {
        return false;
    }
}
