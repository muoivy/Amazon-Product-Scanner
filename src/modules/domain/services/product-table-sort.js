"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sortProductsForTable = sortProductsForTable;
function numericValue(product, key) {
    switch (key) {
        case "rank":
            return product.primaryPlacement.bestSellerRank;
        case "price":
            return product.pricing.current?.amount ?? null;
        case "rating":
            return product.rating;
        case "reviews":
            return product.reviewCount;
        case "bought":
            return product.bought.minimum;
    }
}
function compareNullableNumbers(left, right, direction) {
    if (left === null && right === null)
        return 0;
    if (left === null)
        return 1;
    if (right === null)
        return -1;
    return direction === "asc" ? left - right : right - left;
}
function comparePlacement(left, right) {
    const leftRank = left.primaryPlacement.bestSellerRank;
    const rightRank = right.primaryPlacement.bestSellerRank;
    if (leftRank !== null || rightRank !== null) {
        if (leftRank === null)
            return 1;
        if (rightRank === null)
            return -1;
        if (leftRank !== rightRank)
            return leftRank - rightRank;
    }
    const pageDifference = left.primaryPlacement.pageNumber - right.primaryPlacement.pageNumber;
    if (pageDifference !== 0)
        return pageDifference;
    const leftPosition = left.primaryPlacement.organicPosition ?? left.primaryPlacement.visualPosition;
    const rightPosition = right.primaryPlacement.organicPosition ?? right.primaryPlacement.visualPosition;
    const positionDifference = leftPosition - rightPosition;
    if (positionDifference !== 0)
        return positionDifference;
    return left.asin.localeCompare(right.asin);
}
/**
 * Sorts a copy of the product list for Side Panel display.
 * Missing numeric values always stay at the end, regardless of direction.
 */
function sortProductsForTable(products, sort) {
    if (!sort)
        return [...products];
    return products
        .map((product, originalIndex) => ({ product, originalIndex }))
        .sort((left, right) => {
        const valueDifference = compareNullableNumbers(numericValue(left.product, sort.key), numericValue(right.product, sort.key), sort.direction);
        if (valueDifference !== 0)
            return valueDifference;
        const placementDifference = comparePlacement(left.product, right.product);
        if (placementDifference !== 0)
            return placementDifference;
        return left.originalIndex - right.originalIndex;
    })
        .map(({ product }) => product);
}
