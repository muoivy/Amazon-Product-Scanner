"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.partitionSnapshotsByScanCriteria = partitionSnapshotsByScanCriteria;
exports.applyUniqueProductLimit = applyUniqueProductLimit;
exports.validateResultFiltersWithinScanCriteria = validateResultFiltersWithinScanCriteria;
const filter_engine_1 = require("domain/services/filter-engine.js");
/**
 * Áp dụng toàn bộ tiêu chí scan trước khi persist. Price Max là tiêu chí do
 * người dùng cấu hình cho từng job, không có hard cap toàn cục.
 */
function partitionSnapshotsByScanCriteria(snapshots, scanCriteria) {
    const accepted = [];
    const rejected = [];
    for (const snapshot of snapshots) {
        const passes = (0, filter_engine_1.evaluateSnapshot)(snapshot, scanCriteria).passed;
        (passes ? accepted : rejected).push(snapshot);
    }
    return { accepted, rejected };
}
/**
 * maxProducts là giới hạn số ASIN đạt tiêu chí được lưu. Snapshot trùng ASIN
 * đã lưu vẫn được giữ để merge occurrence mà không làm tăng unique count.
 */
function applyUniqueProductLimit(snapshots, existingProductIds, maxProducts) {
    const known = new Set(existingProductIds);
    let uniqueCount = known.size;
    const accepted = [];
    const skipped = [];
    for (const snapshot of snapshots) {
        if (known.has(snapshot.productId)) {
            accepted.push(snapshot);
            continue;
        }
        if (uniqueCount >= maxProducts) {
            skipped.push(snapshot);
            continue;
        }
        known.add(snapshot.productId);
        uniqueCount += 1;
        accepted.push(snapshot);
    }
    return { accepted, skipped };
}
function lowerBoundIsNarrower(scan, result) {
    if (scan === null)
        return true;
    return result !== null && result >= scan;
}
function upperBoundIsNarrower(scan, result) {
    if (scan === null)
        return true;
    return result !== null && result <= scan;
}
function rangeIsWithin(scan, result) {
    return lowerBoundIsNarrower(scan.min, result.min) && upperBoundIsNarrower(scan.max, result.max);
}
function normalizedSet(values) {
    return new Set(values.map((value) => value.trim().toLocaleLowerCase("en-US")).filter(Boolean));
}
function containsAllTerms(required, candidate) {
    const available = normalizedSet(candidate);
    return [...normalizedSet(required)].every((term) => available.has(term));
}
function includeModeIsWithin(scan, result) {
    if (scan === "all")
        return true;
    return result === scan;
}
function missingBehaviorIsWithin(scan, result) {
    if (scan === "include")
        return true;
    return result === "exclude";
}
/**
 * Bộ lọc kết quả chỉ được thu hẹp tập dữ liệu đã lấy. Nếu cần mở rộng giá,
 * rating hoặc reviews, người dùng phải tạo scan job mới.
 */
function validateResultFiltersWithinScanCriteria(scan, result) {
    const violations = [];
    if (!containsAllTerms(scan.text.excludes, result.text.excludes)) {
        violations.push("Bộ lọc kết quả phải giữ toàn bộ keyword loại trừ title của scan.");
    }
    if (!containsAllTerms(scan.text.categoryExcludes, result.text.categoryExcludes)) {
        violations.push("Bộ lọc kết quả phải giữ toàn bộ keyword loại trừ category của scan.");
    }
    if (!rangeIsWithin(scan.currentPrice, result.currentPrice)) {
        violations.push("Giá kết quả phải nằm trong phạm vi giá đã quét.");
    }
    if (!rangeIsWithin(scan.rating, result.rating)) {
        violations.push("Rating kết quả không được thấp hơn phạm vi đã quét.");
    }
    if (!rangeIsWithin(scan.reviewCount, result.reviewCount)) {
        violations.push("Reviews kết quả không được thấp hơn phạm vi đã quét.");
    }
    if (!rangeIsWithin(scan.boughtMinimum, result.boughtMinimum)) {
        violations.push("Bought kết quả phải nằm trong phạm vi đã quét.");
    }
    if (!rangeIsWithin(scan.pageNumber, result.pageNumber)) {
        violations.push("Trang kết quả phải nằm trong phạm vi đã quét.");
    }
    if (!includeModeIsWithin(scan.sponsored, result.sponsored)) {
        violations.push("Bộ lọc Sponsored không được mở rộng tập dữ liệu đã quét.");
    }
    if (!includeModeIsWithin(scan.bestSeller, result.bestSeller)) {
        violations.push("Bộ lọc Best Seller không được mở rộng tập dữ liệu đã quét.");
    }
    if (!includeModeIsWithin(scan.amazonChoice, result.amazonChoice)) {
        violations.push("Bộ lọc Amazon's Choice không được mở rộng tập dữ liệu đã quét.");
    }
    const missingFields = ["currentPrice", "rating", "reviewCount", "boughtMinimum"];
    for (const field of missingFields) {
        if (!missingBehaviorIsWithin(scan.missing[field], result.missing[field])) {
            violations.push(`Chính sách dữ liệu thiếu của ${field} không được mở rộng tập đã quét.`);
        }
    }
    return { valid: violations.length === 0, violations };
}
