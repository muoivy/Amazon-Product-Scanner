"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FINAL_EXPORT_HEADERS = void 0;
exports.excelImageFormula = excelImageFormula;
exports.buildExcelWorkbook = buildExcelWorkbook;
exports.downloadExcel = downloadExcel;
const xlsx_runtime_1 = require("infrastructure/excel/xlsx-runtime.js");
exports.FINAL_EXPORT_HEADERS = [
    "Product Link",
    "Product Name",
    "Product Image URL",
    "Product Image",
    "Current Price",
];
function excelColumnName(indexZeroBased) {
    let value = indexZeroBased + 1;
    let output = "";
    while (value > 0) {
        value -= 1;
        output = String.fromCharCode(65 + (value % 26)) + output;
        value = Math.floor(value / 26);
    }
    return output;
}
function excelImageFormula(imageUrlCellRef) {
    // IMAGE is a newer Excel function. OOXML stores future functions with the
    // _xlfn. prefix. Writing plain IMAGE(...) makes some Excel versions inject
    // an implicit-intersection @ operator (=@IMAGE(...)), which can fail with
    // #NAME?. Excel hides _xlfn. automatically when the function is supported.
    return `_xlfn.IMAGE(${imageUrlCellRef})`;
}
function rowValues(row, index) {
    const sheetRow = index + 2;
    const imageUrlColumn = excelColumnName(exports.FINAL_EXPORT_HEADERS.indexOf("Product Image URL"));
    return [
        row.productLink,
        row.productName ?? "",
        row.productImageUrl,
        `=${excelImageFormula(`${imageUrlColumn}${sheetRow}`)}`,
        row.currentPrice,
    ];
}
function applyCellFormats(sheet, rowCount) {
    const headerIndex = new Map(exports.FINAL_EXPORT_HEADERS.map((header, index) => [header, index]));
    const cell = (header, row) => sheet[`${excelColumnName(headerIndex.get(header))}${row}`];
    for (let rowIndex = 2; rowIndex <= rowCount + 1; rowIndex += 1) {
        const currentPrice = cell("Current Price", rowIndex);
        if (currentPrice)
            currentPrice.z = "$0.00";
        const productLink = cell("Product Link", rowIndex);
        if (productLink?.v)
            productLink.l = { Target: String(productLink.v), Tooltip: "Open Amazon product" };
        const productImageUrl = cell("Product Image URL", rowIndex);
        if (productImageUrl?.v)
            productImageUrl.l = { Target: String(productImageUrl.v), Tooltip: "Open product image" };
        const productImage = cell("Product Image", rowIndex);
        if (productImage?.v && typeof productImage.v === "string" && productImage.v.startsWith("=")) {
            productImage.f = productImage.v.slice(1);
            productImage.v = "";
            productImage.t = "s";
        }
    }
}
function buildExcelWorkbook(rows, sheetName = "AMAZON SPY PRODUCTS") {
    const matrix = [Array.from(exports.FINAL_EXPORT_HEADERS), ...rows.map(rowValues)];
    const { utils } = (0, xlsx_runtime_1.getXlsxRuntime)();
    const sheet = utils.aoa_to_sheet(matrix, { cellDates: true, dateNF: "yyyy-mm-dd hh:mm:ss" });
    const lastColumn = excelColumnName(exports.FINAL_EXPORT_HEADERS.length - 1);
    sheet["!autofilter"] = { ref: `A1:${lastColumn}${Math.max(1, rows.length + 1)}` };
    sheet["!cols"] = exports.FINAL_EXPORT_HEADERS.map((header) => ({
        wch: header === "Product Name" ? 60
            : header === "Product Link" || header === "Product Image URL" ? 48
            : header === "Product Image" ? 18
                : header === "Current Price" ? 14
                    : Math.max(10, Math.min(24, header.length + 2)),
    }));
    applyCellFormats(sheet, rows.length);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, sheet, sheetName.slice(0, 31));
    return workbook;
}
function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.style.display = "none";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2_000);
}
function downloadExcel(rows, fileName) {
    const workbook = buildExcelWorkbook(rows);
    const { write } = (0, xlsx_runtime_1.getXlsxRuntime)();
    const array = write(workbook, { bookType: "xlsx", type: "array", compression: true, cellDates: true });
    downloadBlob(new Blob([array], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), fileName);
}
