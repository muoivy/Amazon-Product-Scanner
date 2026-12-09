"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildAmazonProductId = buildAmazonProductId;
function buildAmazonProductId(asin) {
    return `amazon-us:${asin.toUpperCase()}`;
}
