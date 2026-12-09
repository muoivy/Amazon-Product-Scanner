"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContractValidationError = void 0;
exports.success = success;
exports.failure = failure;
exports.unwrapValidation = unwrapValidation;
class ContractValidationError extends Error {
    issues;
    constructor(message, issues) {
        super(message);
        this.name = "ContractValidationError";
        this.issues = issues;
    }
}
exports.ContractValidationError = ContractValidationError;
function success(value) {
    return { ok: true, value };
}
function failure(issues) {
    return { ok: false, issues };
}
function unwrapValidation(result, label) {
    if (result.ok)
        return result.value;
    throw new ContractValidationError(`${label} is invalid`, result.issues);
}
