"use strict";
/**
 * Các kiểu dữ liệu nền tảng dùng chung giữa Side Panel, service worker,
 * content script, storage và export Excel.
 *
 * Quy tắc: chỉ dùng dữ liệu Structured Clone / JSON-safe tại các boundary.
 * Không truyền Date, Error, Map, Set hoặc DOM Node qua runtime messaging.
 */
Object.defineProperty(exports, "__esModule", { value: true });
