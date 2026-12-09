"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectProductsForResultView = selectProductsForResultView;
/**
 * Selects the products that should be rendered in the Side Panel.
 * Filter criteria are evaluated by the background job and represented by
 * passedProductIds. The UI must not reimplement price/rating/review logic.
 */
function selectProductsForResultView(input) {
    const passed = new Set(input.passedProductIds);
    const selected = new Set(input.selectedProductIds);
    return input.products.filter((product) => {
        if (input.view === "passed")
            return passed.has(product.productId);
        if (input.view === "selected")
            return selected.has(product.productId);
        return true;
    });
}
