"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.queryFirst = queryFirst;
exports.queryAll = queryAll;
exports.firstText = firstText;
exports.textFromElement = textFromElement;
exports.absoluteUrl = absoluteUrl;
exports.getAttribute = getAttribute;
exports.closestAnchor = closestAnchor;
const parsing_1 = require("shared/parsing/index.js");
function queryFirst(root, selectors) {
    for (const selector of selectors) {
        try {
            const element = root.querySelector(selector);
            if (element)
                return element;
        }
        catch {
            // A single experimental selector must never stop the parser.
        }
    }
    return null;
}
function queryAll(root, selectors) {
    const seen = new Set();
    const elements = [];
    for (const selector of selectors) {
        try {
            for (const element of root.querySelectorAll(selector)) {
                if (!seen.has(element)) {
                    seen.add(element);
                    elements.push(element);
                }
            }
        }
        catch {
            // Ignore invalid/unsupported selector and continue with fallbacks.
        }
    }
    return elements;
}
function firstText(root, selectors) {
    for (const selector of selectors) {
        try {
            const elements = root.querySelectorAll(selector);
            for (const element of elements) {
                const text = (0, parsing_1.normalizeWhitespace)(element.textContent);
                if (text)
                    return text;
            }
        }
        catch {
            // Ignore selector and continue.
        }
    }
    return "";
}
function textFromElement(element) {
    return (0, parsing_1.normalizeWhitespace)(element?.textContent);
}
function absoluteUrl(value, baseUrl) {
    const text = (0, parsing_1.normalizeWhitespace)(value);
    if (!text)
        return null;
    try {
        const url = new URL(text, baseUrl);
        if (!/^https?:$/.test(url.protocol))
            return null;
        return url.toString();
    }
    catch {
        return null;
    }
}
function getAttribute(element, name) {
    return (0, parsing_1.normalizeWhitespace)(element?.getAttribute(name));
}
function closestAnchor(element) {
    if (!element)
        return null;
    if (element instanceof HTMLAnchorElement)
        return element;
    return element.closest("a[href]");
}
