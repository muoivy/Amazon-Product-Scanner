"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS = exports.SYSTEM_TITLE_EXCLUSION_KEYWORDS = void 0;
exports.mergeExclusionKeywords = mergeExclusionKeywords;
/**
 * Quy tắc loại bỏ cấp hệ thống. Thêm keyword tại đây khi một nhóm sản phẩm
 * phải luôn bị loại khỏi mọi scan job, bất kể cấu hình người dùng.
 */
exports.SYSTEM_TITLE_EXCLUSION_KEYWORDS = [
    "Amazon Grocery",
];
/**
 * Category được lấy best-effort từ search department hiện tại của Amazon.
 * Danh sách để trống mặc định; có thể thêm keyword mà không sửa filter engine.
 */
exports.SYSTEM_CATEGORY_EXCLUSION_KEYWORDS = [];
function mergeExclusionKeywords(systemKeywords, customKeywords) {
    const normalized = new Map();
    for (const keyword of [...systemKeywords, ...customKeywords]) {
        const clean = keyword.trim();
        if (!clean)
            continue;
        normalized.set(clean.toLocaleLowerCase("en-US"), clean);
    }
    return [...normalized.values()];
}
