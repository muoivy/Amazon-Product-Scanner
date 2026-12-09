"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upsertProductSnapshots = upsertProductSnapshots;
exports.replaceProductSnapshotsForPage = replaceProductSnapshotsForPage;
exports.listProductsByJob = listProductsByJob;
exports.getProduct = getProduct;
exports.putPageScan = putPageScan;
exports.putFilterEvaluations = putFilterEvaluations;
exports.listPassedProductIds = listPassedProductIds;
exports.setSelections = setSelections;
exports.listSelectedProductIds = listSelectedProductIds;
exports.deleteProductsByIds = deleteProductsByIds;
exports.deleteJobData = deleteJobData;
const contracts_1 = require("domain/contracts/index.js");
const services_1 = require("domain/services/index.js");
const STORE_PRODUCTS = "products";
const STORE_SNAPSHOTS = "snapshots";
const STORE_OCCURRENCES = "occurrences";
const STORE_PAGE_SCANS = "pageScans";
const STORE_FILTERS = "filterEvaluations";
const STORE_SELECTIONS = "selections";
const LEGACY_STORE_EXPORTS = "exportRuns";
let dbPromise = null;
function requestResult(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
    });
}
function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed"));
        transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
    });
}
function openDatabase() {
    if (dbPromise)
        return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(contracts_1.INDEXED_DB_NAME, contracts_1.INDEXED_DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
                const store = db.createObjectStore(STORE_SNAPSHOTS, { keyPath: "snapshotId" });
                store.createIndex("jobId", "jobId", { unique: false });
                store.createIndex("pageKey", "pageKey", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_PRODUCTS)) {
                const store = db.createObjectStore(STORE_PRODUCTS, { keyPath: "recordKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_OCCURRENCES)) {
                const store = db.createObjectStore(STORE_OCCURRENCES, { keyPath: "occurrenceId" });
                store.createIndex("jobId", "jobId", { unique: false });
                store.createIndex("productId", "productId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_PAGE_SCANS)) {
                const store = db.createObjectStore(STORE_PAGE_SCANS, { keyPath: "pageKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_FILTERS)) {
                const store = db.createObjectStore(STORE_FILTERS, { keyPath: "evaluationKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_SELECTIONS)) {
                const store = db.createObjectStore(STORE_SELECTIONS, { keyPath: "selectionKey" });
                store.createIndex("jobId", "jobId", { unique: false });
            }
            if (db.objectStoreNames.contains(LEGACY_STORE_EXPORTS)) {
                db.deleteObjectStore(LEGACY_STORE_EXPORTS);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("Cannot open IndexedDB"));
    });
    return dbPromise;
}
async function getAllByIndex(storeName, indexName, value) {
    const db = await openDatabase();
    const tx = db.transaction(storeName, "readonly");
    const done = transactionDone(tx);
    const request = tx.objectStore(storeName).index(indexName).getAll(value);
    const result = await requestResult(request);
    await done;
    return result;
}
async function deleteByJob(storeName, jobId) {
    const db = await openDatabase();
    const readTx = db.transaction(storeName, "readonly");
    const readDone = transactionDone(readTx);
    const keys = await requestResult(readTx.objectStore(storeName).index("jobId").getAllKeys(jobId));
    await readDone;
    if (!keys.length)
        return;
    const writeTx = db.transaction(storeName, "readwrite");
    const writeDone = transactionDone(writeTx);
    const store = writeTx.objectStore(storeName);
    keys.forEach((key) => store.delete(key));
    await writeDone;
}
async function upsertProductSnapshots(jobId, snapshots) {
    const existing = await listProductsByJob(jobId);
    const existingOccurrences = await getAllByIndex(STORE_OCCURRENCES, "jobId", jobId);
    const occurrenceIds = new Set(existingOccurrences.map((occurrence) => occurrence.occurrenceId));
    const byKey = new Map(existing.map((record) => [record.recordKey, record]));
    const output = [];
    for (const snapshot of snapshots) {
        const recordKey = `${jobId}|${snapshot.productId}`;
        const current = byKey.get(recordKey) ?? null;
        const duplicateOccurrence = occurrenceIds.has(snapshot.occurrence.occurrenceId);
        let merged = (0, services_1.mergeProductSnapshot)(current, snapshot);
        if (duplicateOccurrence && current)
            merged = { ...merged, occurrenceCount: current.occurrenceCount };
        occurrenceIds.add(snapshot.occurrence.occurrenceId);
        byKey.set(recordKey, merged);
        output.push(merged);
    }
    const db = await openDatabase();
    const tx = db.transaction([STORE_PRODUCTS, STORE_OCCURRENCES, STORE_SNAPSHOTS], "readwrite");
    const done = transactionDone(tx);
    const productStore = tx.objectStore(STORE_PRODUCTS);
    const occurrenceStore = tx.objectStore(STORE_OCCURRENCES);
    const snapshotStore = tx.objectStore(STORE_SNAPSHOTS);
    output.forEach((record) => productStore.put(record));
    snapshots.forEach((snapshot) => {
        occurrenceStore.put(snapshot.occurrence);
        snapshotStore.put({ ...snapshot, pageKey: `${jobId}|${snapshot.occurrence.pageNumber}` });
    });
    await done;
    return output;
}
/**
 * Replace the accepted snapshot set for one Best Sellers page. Product ranks
 * are unique per ranking page, so stale products whose primary placement is
 * this page are removed before the fresh page generation is inserted. Other
 * pages remain untouched, including jobs created before the snapshot store was
 * introduced in v1.1.3.
 */
async function replaceProductSnapshotsForPage(jobId, pageNumber, snapshots) {
    const products = await listProductsByJob(jobId);
    const staleProductIds = products
        .filter((product) => product.primaryPlacement.pageNumber === pageNumber)
        .map((product) => product.productId);
    if (staleProductIds.length)
        await deleteProductsByIds(jobId, staleProductIds);
    const [occurrences, storedSnapshots] = await Promise.all([
        getAllByIndex(STORE_OCCURRENCES, "jobId", jobId),
        getAllByIndex(STORE_SNAPSHOTS, "jobId", jobId),
    ]);
    const pageKey = `${jobId}|${pageNumber}`;
    const occurrenceKeys = occurrences
        .filter((occurrence) => occurrence.pageNumber === pageNumber)
        .map((occurrence) => occurrence.occurrenceId);
    const snapshotKeys = storedSnapshots
        .filter((snapshot) => snapshot.pageKey === pageKey)
        .map((snapshot) => snapshot.snapshotId);
    if (occurrenceKeys.length || snapshotKeys.length) {
        const db = await openDatabase();
        const tx = db.transaction([STORE_OCCURRENCES, STORE_SNAPSHOTS], "readwrite");
        const done = transactionDone(tx);
        const occurrenceStore = tx.objectStore(STORE_OCCURRENCES);
        const snapshotStore = tx.objectStore(STORE_SNAPSHOTS);
        occurrenceKeys.forEach((key) => occurrenceStore.delete(key));
        snapshotKeys.forEach((key) => snapshotStore.delete(key));
        await done;
    }
    return upsertProductSnapshots(jobId, snapshots);
}
async function listProductsByJob(jobId) {
    const products = await getAllByIndex(STORE_PRODUCTS, "jobId", jobId);
    return products.sort((a, b) => {
        const aRank = a.primaryPlacement?.bestSellerRank;
        const bRank = b.primaryPlacement?.bestSellerRank;
        if (typeof aRank === "number" || typeof bRank === "number") {
            if (typeof aRank !== "number")
                return 1;
            if (typeof bRank !== "number")
                return -1;
            if (aRank !== bRank)
                return aRank - bRank;
        }
        const pageDelta = (a.primaryPlacement?.pageNumber ?? 1) - (b.primaryPlacement?.pageNumber ?? 1);
        if (pageDelta !== 0)
            return pageDelta;
        return (a.primaryPlacement?.visualPosition ?? 0) - (b.primaryPlacement?.visualPosition ?? 0);
    });
}
async function getProduct(jobId, productId) {
    const db = await openDatabase();
    const tx = db.transaction(STORE_PRODUCTS, "readonly");
    const done = transactionDone(tx);
    const value = await requestResult(tx.objectStore(STORE_PRODUCTS).get(`${jobId}|${productId}`));
    await done;
    return value ?? null;
}
async function putPageScan(record) {
    const db = await openDatabase();
    const tx = db.transaction(STORE_PAGE_SCANS, "readwrite");
    const done = transactionDone(tx);
    tx.objectStore(STORE_PAGE_SCANS).put({ ...record, pageKey: `${record.jobId}|${record.pageNumber}` });
    await done;
}
async function putFilterEvaluations(jobId, records) {
    await deleteByJob(STORE_FILTERS, jobId);
    const db = await openDatabase();
    const tx = db.transaction(STORE_FILTERS, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE_FILTERS);
    records.forEach((record) => store.put({ ...record, jobId, evaluationKey: `${jobId}|${record.productId}|${record.filterVersion}` }));
    await done;
}
async function listPassedProductIds(jobId) {
    const records = await getAllByIndex(STORE_FILTERS, "jobId", jobId);
    return records.filter((record) => record.passed).map((record) => record.productId);
}
async function setSelections(jobId, productIds, selected, updatedAt) {
    const db = await openDatabase();
    const tx = db.transaction(STORE_SELECTIONS, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE_SELECTIONS);
    productIds.forEach((productId) => {
        const record = {
            selectionKey: `${jobId}|${productId}`,
            jobId,
            productId,
            selected,
            updatedAt,
        };
        store.put(record);
    });
    await done;
    return productIds.length;
}
async function listSelectedProductIds(jobId) {
    const records = await getAllByIndex(STORE_SELECTIONS, "jobId", jobId);
    return records.filter((record) => record.selected).map((record) => record.productId);
}
async function deleteProductsByIds(jobId, productIds) {
    if (!productIds.length)
        return 0;
    const ids = new Set(productIds);
    const [occurrences, snapshots, filters, selections] = await Promise.all([
        getAllByIndex(STORE_OCCURRENCES, "jobId", jobId),
        getAllByIndex(STORE_SNAPSHOTS, "jobId", jobId),
        getAllByIndex(STORE_FILTERS, "jobId", jobId),
        getAllByIndex(STORE_SELECTIONS, "jobId", jobId),
    ]);
    const db = await openDatabase();
    const tx = db.transaction([STORE_PRODUCTS, STORE_SNAPSHOTS, STORE_OCCURRENCES, STORE_FILTERS, STORE_SELECTIONS], "readwrite");
    const done = transactionDone(tx);
    const productsStore = tx.objectStore(STORE_PRODUCTS);
    const snapshotsStore = tx.objectStore(STORE_SNAPSHOTS);
    const occurrencesStore = tx.objectStore(STORE_OCCURRENCES);
    const filtersStore = tx.objectStore(STORE_FILTERS);
    const selectionsStore = tx.objectStore(STORE_SELECTIONS);
    productIds.forEach((productId) => productsStore.delete(`${jobId}|${productId}`));
    snapshots
        .filter((record) => ids.has(record.productId))
        .forEach((record) => snapshotsStore.delete(record.snapshotId));
    occurrences
        .filter((record) => ids.has(record.productId))
        .forEach((record) => occurrencesStore.delete(record.occurrenceId));
    filters
        .filter((record) => ids.has(record.productId))
        .forEach((record) => filtersStore.delete(record.evaluationKey));
    selections
        .filter((record) => ids.has(record.productId))
        .forEach((record) => selectionsStore.delete(record.selectionKey));
    await done;
    return productIds.length;
}
async function deleteJobData(jobId) {
    await Promise.all([
        deleteByJob(STORE_PRODUCTS, jobId),
        deleteByJob(STORE_SNAPSHOTS, jobId),
        deleteByJob(STORE_OCCURRENCES, jobId),
        deleteByJob(STORE_PAGE_SCANS, jobId),
        deleteByJob(STORE_FILTERS, jobId),
        deleteByJob(STORE_SELECTIONS, jobId),
    ]);
}
