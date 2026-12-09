"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRuntimeSuccess = createRuntimeSuccess;
exports.createRuntimeFailure = createRuntimeFailure;
const contracts_1 = require("domain/contracts/index.js");
const utils_1 = require("shared/utils/index.js");
function createRuntimeSuccess(type, requestId, data) {
    return {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId,
        type,
        result: { ok: true, data },
        sentAt: (0, utils_1.nowIso)()
    };
}
function createRuntimeFailure(type, requestId, error) {
    return {
        protocolVersion: contracts_1.RUNTIME_PROTOCOL_VERSION,
        requestId,
        type,
        result: { ok: false, error },
        sentAt: (0, utils_1.nowIso)()
    };
}
