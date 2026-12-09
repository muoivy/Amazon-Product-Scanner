"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapProductToExportRow = mapProductToExportRow;
function mapProductToExportRow(product) {
    const productImageUrl = product.imageUrl || "";
    return {
        productLink: product.canonicalUrl,
        productName: product.title ?? "",
        productImageUrl,
        // Excel-specific rendering belongs to the Excel exporter.
        // Keep this field as raw export data instead of a spreadsheet formula.
        productImage: null,
        currentPrice: product.pricing.current?.amount ?? null,
    };
}
