"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProductRecord = createProductRecord;
exports.mergeProductSnapshot = mergeProductSnapshot;
function uniqueBy(values, key) {
    const seen = new Set();
    return values.filter((value) => {
        const token = key(value);
        if (seen.has(token))
            return false;
        seen.add(token);
        return true;
    });
}
function placementFromSnapshot(snapshot) {
    const occurrence = snapshot.occurrence;
    return {
        occurrenceId: occurrence.occurrenceId,
        sourceUrl: occurrence.sourceUrl,
        sourcePageType: occurrence.sourcePageType,
        keyword: occurrence.keyword,
        sortCode: occurrence.sortCode,
        sortLabel: occurrence.sortLabel,
        pageNumber: occurrence.pageNumber,
        visualPosition: occurrence.visualPosition,
        organicPosition: occurrence.organicPosition,
        isSponsored: occurrence.isSponsored,
        bestSellerRank: occurrence.bestSellerRank,
        bestSellerCategory: occurrence.bestSellerCategory,
        categoryPath: occurrence.categoryPath,
        categoryNodeId: occurrence.categoryNodeId,
        departmentName: occurrence.departmentName,
        departmentSlug: occurrence.departmentSlug,
    };
}
function shouldPreferPlacement(current, candidate) {
    if (current.bestSellerRank !== null || candidate.bestSellerRank !== null) {
        if (current.bestSellerRank === null)
            return true;
        if (candidate.bestSellerRank === null)
            return false;
        if (current.bestSellerRank !== candidate.bestSellerRank)
            return candidate.bestSellerRank < current.bestSellerRank;
    }
    if (current.isSponsored !== candidate.isSponsored)
        return current.isSponsored && !candidate.isSponsored;
    if (candidate.pageNumber !== current.pageNumber)
        return candidate.pageNumber < current.pageNumber;
    const currentPosition = current.organicPosition ?? current.visualPosition;
    const candidatePosition = candidate.organicPosition ?? candidate.visualPosition;
    return candidatePosition < currentPosition;
}
function mergeBadges(left, right) {
    return uniqueBy([...left, ...right], (badge) => `${badge.code}|${badge.label}`);
}
function mergeWarnings(left, right) {
    return uniqueBy([...left, ...right], (warning) => `${warning.code}|${warning.selector ?? ""}`);
}
function createProductRecord(snapshot) {
    const placement = placementFromSnapshot(snapshot);
    return {
        recordKey: `${snapshot.jobId}|${snapshot.productId}`,
        jobId: snapshot.jobId,
        marketplace: snapshot.marketplace,
        source: snapshot.source,
        productId: snapshot.productId,
        asin: snapshot.asin,
        sku: snapshot.sku,
        title: snapshot.title,
        category: snapshot.category,
        canonicalUrl: snapshot.canonicalUrl,
        imageUrl: snapshot.imageUrl,
        pricing: snapshot.pricing,
        rating: snapshot.rating,
        reviewCount: snapshot.reviewCount,
        bought: snapshot.bought,
        badges: snapshot.badges,
        hasSponsoredOccurrence: snapshot.occurrence.isSponsored,
        hasOrganicOccurrence: !snapshot.occurrence.isSponsored,
        isBestSeller: snapshot.occurrence.bestSellerRank !== null || snapshot.badges.some((badge) => badge.code === "best-seller"),
        isAmazonChoice: snapshot.badges.some((badge) => badge.code === "amazon-choice"),
        isOverallPick: snapshot.badges.some((badge) => badge.code === "overall-pick"),
        primaryPlacement: placement,
        occurrenceCount: 1,
        firstSeenAt: snapshot.occurrence.scannedAt,
        lastSeenAt: snapshot.occurrence.scannedAt,
        selectorVersions: [snapshot.selectorVersion],
        warnings: snapshot.warnings,
    };
}
function mergeProductSnapshot(current, snapshot) {
    if (!current)
        return createProductRecord(snapshot);
    const candidatePlacement = placementFromSnapshot(snapshot);
    const preferCandidate = shouldPreferPlacement(current.primaryPlacement, candidatePlacement);
    const currentPrice = snapshot.pricing.current ?? current.pricing.current;
    const currentList = snapshot.pricing.list ?? current.pricing.list;
    const currentUnit = snapshot.pricing.unit ?? current.pricing.unit;
    const badges = mergeBadges(current.badges, snapshot.badges);
    return {
        ...current,
        title: snapshot.title || current.title,
        category: snapshot.category || current.category || "",
        canonicalUrl: snapshot.canonicalUrl || current.canonicalUrl,
        imageUrl: snapshot.imageUrl || current.imageUrl,
        pricing: { current: currentPrice, list: currentList, unit: currentUnit },
        rating: snapshot.rating ?? current.rating,
        reviewCount: snapshot.reviewCount ?? current.reviewCount,
        bought: snapshot.bought.minimum !== null || snapshot.bought.text ? snapshot.bought : current.bought,
        badges,
        hasSponsoredOccurrence: current.hasSponsoredOccurrence || snapshot.occurrence.isSponsored,
        hasOrganicOccurrence: current.hasOrganicOccurrence || !snapshot.occurrence.isSponsored,
        isBestSeller: current.isBestSeller || snapshot.occurrence.bestSellerRank !== null || badges.some((badge) => badge.code === "best-seller"),
        isAmazonChoice: badges.some((badge) => badge.code === "amazon-choice"),
        isOverallPick: badges.some((badge) => badge.code === "overall-pick"),
        primaryPlacement: preferCandidate ? candidatePlacement : current.primaryPlacement,
        occurrenceCount: current.occurrenceCount + 1,
        lastSeenAt: snapshot.occurrence.scannedAt,
        selectorVersions: uniqueBy([...current.selectorVersions, snapshot.selectorVersion], (value) => value),
        warnings: mergeWarnings(current.warnings, snapshot.warnings),
    };
}
