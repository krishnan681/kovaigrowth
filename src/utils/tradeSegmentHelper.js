/**
 * Classifies directory listings into B2B (Business-to-Business),
 * B2C (Business-to-Consumer), or both without requiring schema migration
 * for pre-imported 1,000+ company datasets.
 */

const B2B_STRONG_BUSINESS_TYPES = new Set([
  'manufacturer',
  'exporter / importer',
  'wholesaler / distributor',
  'supplier / wholesaler',
  'business / supplier'
]);

const B2C_STRONG_BUSINESS_TYPES = new Set([
  'retailer',
  'professional consultant'
]);

const B2B_CATEGORY_KEYWORDS = [
  'machiner',
  'garment process',
  'garments mfrs',
  'garment furnitures',
  'garments materials',
  'yarn',
  'textile',
  'building material',
  'construction',
  'office automation',
  'office & professional',
  'professional service',
  'trading',
  'distribution',
  'electrical',
  'electronics',
  'computers',
  'agriculture',
  'security',
  'business',
  'transport',
  'logistics',
  'media & printing',
  'advertisement',
  'association',
  'surgical equipment',
  'packaging',
  'foundry',
  'engineering',
  'industrial'
];

const B2C_CATEGORY_KEYWORDS = [
  'hospital',
  'doctor',
  'clinical lab',
  'medical',
  'healthcare',
  'emergency',
  'cloth store',
  'coaching',
  'college',
  'school',
  'education',
  'hobbies & training',
  'culture',
  'eatable',
  'edible',
  'food',
  'beverage',
  'home appliance',
  'lodging',
  'hotel',
  'hostel',
  'travel',
  'tourism',
  'event',
  'entertainment',
  'architecture',
  'interior',
  'cleaning',
  'water purification',
  'bank',
  'insurance',
  'loans & shares',
  'automobile',
  'automotive',
  'general',
  'service',
  'jewell',
  'restaurant',
  'bakery',
  'pharmacy'
];

const NON_SPECIFIC_B2C_CATS = new Set([
  'service',
  'general',
  'general business',
  'office & professional services',
  'computers & it',
  'security & investigation'
]);

function matchesB2CCategoryName(rawName) {
  const n = String(rawName || '').trim().toLowerCase();
  if (!n) return false;
  if (n.includes('office & professional')) return false;
  if (n.includes('furniture') && !n.includes('garment')) return true;
  return B2C_CATEGORY_KEYWORDS.some((kw) => n.includes(kw));
}

const B2B_TEXT_REGEX = /\b(b2b|wholesale|wholesaler|manufacturer|manufacturing|exporter|importer|industrial|bulk supply|oem|factory|mill|machinery|b2b\s*&\s*b2c)\b/i;
const B2C_TEXT_REGEX = /\b(b2c|retail|retailer|showroom|walk-in|consumer|family|patient|student|bakery|restaurant|hostel|clinic|hospital|coaching|b2b\s*&\s*b2c)\b/i;

export function normalizeTradeSegment(value) {
  const clean = String(value || '').trim().toLowerCase();
  if (clean === 'b2b' || clean === 'b2c') return clean;
  return '';
}

export function getCompanyTradeSegment(company = {}) {
  const explicitRaw = String(company.tradeSegment || company.trade_segment || '').trim().toLowerCase();
  if (explicitRaw === 'b2b') {
    return { isB2B: true, isB2C: false, code: 'b2b', badgeLabel: 'B2B' };
  }
  if (explicitRaw === 'b2c') {
    return { isB2B: false, isB2C: true, code: 'b2c', badgeLabel: 'B2C' };
  }
  if (explicitRaw === 'both' || explicitRaw === 'b2b_b2c' || explicitRaw === 'b2b & b2c') {
    return { isB2B: true, isB2C: true, code: 'both', badgeLabel: 'B2B & B2C' };
  }

  const businessTypeLow = String(company.businessType || company.business_type || '').trim().toLowerCase();
  const categories = Array.isArray(company.categories) ? company.categories : [];
  const catNameList = categories
    .map((c) => String(typeof c === 'string' ? c : c?.name || '').trim().toLowerCase())
    .filter(Boolean);
  const categoryText = catNameList.join(' ');

  const keywordList = [
    ...(Array.isArray(company.allKeywords) ? company.allKeywords : []),
    ...(Array.isArray(company.keywords?.primary) ? company.keywords.primary : []),
    ...(Array.isArray(company.keywords?.secondary) ? company.keywords.secondary : []),
    ...(Array.isArray(company.keywords?.third) ? company.keywords.third : [])
  ];
  const combinedText = [
    company.name || '',
    company.shortProfile || company.short_profile || '',
    company.description || '',
    businessTypeLow,
    categoryText,
    keywordList.join(' ')
  ].join(' ');

  const hasB2BCat = B2B_CATEGORY_KEYWORDS.some((kw) => categoryText.includes(kw));
  const hasB2CCat = catNameList.some((n) => matchesB2CCategoryName(n));
  const hasSpecificB2CCat = catNameList.some((n) => !NON_SPECIFIC_B2C_CATS.has(n) && matchesB2CCategoryName(n));
  const hasB2BText = B2B_TEXT_REGEX.test(combinedText);
  const hasB2CText = B2C_TEXT_REGEX.test(combinedText);

  let isB2B = false;
  let isB2C = false;

  if (B2B_STRONG_BUSINESS_TYPES.has(businessTypeLow)) {
    isB2B = true;
    isB2C = hasSpecificB2CCat || hasB2CText;
  } else if (B2C_STRONG_BUSINESS_TYPES.has(businessTypeLow)) {
    isB2C = true;
    isB2B = hasB2BCat || hasB2BText;
  } else {
    isB2B = hasB2BCat || hasB2BText || businessTypeLow === 'distributor / dealer' || businessTypeLow === 'company';
    isB2C = hasB2CCat || hasB2CText || businessTypeLow === 'distributor / dealer';
  }

  // Keep enterprise B2B service providers (Logistics, Office/IT, Engineering) in B2B only
  if (
    businessTypeLow === 'service provider' &&
    hasB2BCat &&
    !hasB2CText &&
    !hasSpecificB2CCat
  ) {
    isB2B = true;
    isB2C = false;
  }

  if (!isB2B && !isB2C) {
    isB2B = true;
    isB2C = true;
  }

  if (isB2B && isB2C) {
    return { isB2B: true, isB2C: true, code: 'both', badgeLabel: 'B2B & B2C' };
  }
  if (isB2B) {
    return { isB2B: true, isB2C: false, code: 'b2b', badgeLabel: 'B2B' };
  }
  return { isB2B: false, isB2C: true, code: 'b2c', badgeLabel: 'B2C' };
}

export function matchesTradeSegment(company, segment) {
  const normalized = normalizeTradeSegment(segment);
  if (!normalized) return true;
  const info = getCompanyTradeSegment(company);
  return normalized === 'b2b' ? info.isB2B : info.isB2C;
}

const CATCHALL_SECTOR_NAMES = new Set([
  'general business',
  'general',
  'business',
  'other',
  'others',
  'uncategorized'
]);

/**
 * Dynamically segregates common categories/sectors from existing approved
 * companies into B2B and B2C groups so every button displayed has >= 1 listing.
 */
export function segregateMarketSectors({ categories = [], companies = [], limit = 6 } = {}) {
  const maxItems = Math.max(1, Math.min(12, Number(limit) || 6));
  const statsByCatId = new Map();
  const btypeFallback = { b2b: new Map(), b2c: new Map() };

  // Pre-seed parent categories (and handle RPCs that already computed b2bCount / b2cCount)
  for (const cat of categories || []) {
    if (!cat?.id || cat.parentId) continue;
    const rawName = String(cat.name || '').trim();
    if (!rawName) continue;
    const hasRpcBreakdown =
      typeof cat.b2bCount === 'number' ||
      typeof cat.b2cCount === 'number';
    statsByCatId.set(cat.id, {
      id: cat.id,
      name: rawName,
      slug: cat.slug || '',
      iconName: cat.iconName || 'Building2',
      filterType: 'category',
      isCatchall: CATCHALL_SECTOR_NAMES.has(rawName.toLowerCase()),
      totalCount: Number(cat.businessCount || 0),
      b2bCount: hasRpcBreakdown ? Number(cat.b2bCount || 0) : 0,
      pureB2BCount: hasRpcBreakdown ? Number(cat.pureB2BCount || 0) : 0,
      b2cCount: hasRpcBreakdown ? Number(cat.b2cCount || 0) : 0,
      pureB2CCount: hasRpcBreakdown ? Number(cat.pureB2CCount || 0) : 0,
      _hasRpcBreakdown: hasRpcBreakdown,
      _seenCompanyIds: new Set()
    });
  }

  // Index child category IDs back to parent category ID for accurate rollups
  const parentLookup = new Map();
  for (const cat of categories || []) {
    if (!cat?.id) continue;
    parentLookup.set(cat.id, cat.id);
    for (const sub of cat.subcategories || []) {
      if (sub?.id) parentLookup.set(sub.id, cat.id);
    }
  }

  // Tally from hydrated companies when RPC breakdown isn't already attached
  for (const comp of companies || []) {
    if (!comp?.id) continue;
    if (comp.status && comp.status !== 'approved') continue;

    const seg = getCompanyTradeSegment(comp);
    const bt = String(comp.businessType || comp.business_type || '').trim();
    if (bt) {
      if (seg.isB2B) btypeFallback.b2b.set(bt, (btypeFallback.b2b.get(bt) || 0) + 1);
      if (seg.isB2C) btypeFallback.b2c.set(bt, (btypeFallback.b2c.get(bt) || 0) + 1);
    }

    const compCats = Array.isArray(comp.categories) ? comp.categories : [];
    for (const cc of compCats) {
      const ccId = typeof cc === 'string' ? cc : cc?.id;
      const targetId = parentLookup.get(ccId) || ccId;
      let entry = targetId ? statsByCatId.get(targetId) : null;
      if (!entry && ccId && typeof cc === 'object' && cc.name) {
        entry = {
          id: ccId,
          name: String(cc.name).trim(),
          slug: cc.slug || '',
          iconName: cc.iconName || 'Building2',
          filterType: 'category',
          isCatchall: CATCHALL_SECTOR_NAMES.has(String(cc.name).trim().toLowerCase()),
          totalCount: 0,
          b2bCount: 0,
          pureB2BCount: 0,
          b2cCount: 0,
          pureB2CCount: 0,
          _hasRpcBreakdown: false,
          _seenCompanyIds: new Set()
        };
        statsByCatId.set(ccId, entry);
      }
      if (!entry || entry._hasRpcBreakdown || entry._seenCompanyIds.has(comp.id)) continue;
      entry._seenCompanyIds.add(comp.id);
      entry.totalCount += 1;
      if (seg.isB2B) entry.b2bCount += 1;
      if (seg.code === 'b2b') entry.pureB2BCount += 1;
      if (seg.isB2C) entry.b2cCount += 1;
      if (seg.code === 'b2c') entry.pureB2CCount += 1;
    }
  }

  // Last-resort safeguard: if DB categories exist with businessCount > 0 (e.g. partial sample)
  // but a specific populated category got 0 sampled rows, infer segment by category name alone
  for (const entry of statsByCatId.values()) {
    if (!entry._hasRpcBreakdown && entry.b2bCount === 0 && entry.b2cCount === 0 && entry.totalCount > 0) {
      const nameSeg = getCompanyTradeSegment({ categories: [{ name: entry.name }] });
      if (nameSeg.isB2B) entry.b2bCount = entry.totalCount;
      if (nameSeg.code === 'b2b') entry.pureB2BCount = entry.totalCount;
      if (nameSeg.isB2C) entry.b2cCount = entry.totalCount;
      if (nameSeg.code === 'b2c') entry.pureB2CCount = entry.totalCount;
    }
  }

  const allEntries = Array.from(statsByCatId.values());

  const b2bList = allEntries
    .filter((e) => e.b2bCount > 0)
    .sort((a, b) => {
      if (a.isCatchall !== b.isCatchall) return a.isCatchall ? 1 : -1;
      const aB2BDom = a.pureB2BCount >= a.pureB2CCount && a.b2bCount >= a.b2cCount;
      const bB2BDom = b.pureB2BCount >= b.pureB2CCount && b.b2bCount >= b.b2cCount;
      if (aB2BDom !== bB2BDom) return aB2BDom ? -1 : 1;
      const aHasPure = a.pureB2BCount > 0;
      const bHasPure = b.pureB2BCount > 0;
      if (aHasPure !== bHasPure) return aHasPure ? -1 : 1;
      if (b.pureB2BCount !== a.pureB2BCount) return b.pureB2BCount - a.pureB2BCount;
      if (b.b2bCount !== a.b2bCount) return b.b2bCount - a.b2bCount;
      return a.name.localeCompare(b.name);
    })
    .slice(0, maxItems)
    .map((e) => ({
      id: e.id,
      name: e.name,
      slug: e.slug,
      iconName: e.iconName,
      count: e.b2bCount,
      filterType: 'category'
    }));

  const pickedB2BIds = new Set(b2bList.map((e) => e.id));

  const b2cList = allEntries
    .filter((e) => e.b2cCount > 0)
    .sort((a, b) => {
      if (a.isCatchall !== b.isCatchall) return a.isCatchall ? 1 : -1;
      const aUnique = !pickedB2BIds.has(a.id) || a.pureB2CCount > a.pureB2BCount;
      const bUnique = !pickedB2BIds.has(b.id) || b.pureB2CCount > b.pureB2BCount;
      if (aUnique !== bUnique) return aUnique ? -1 : 1;
      const aB2CDom = a.pureB2CCount >= a.pureB2BCount;
      const bB2CDom = b.pureB2CCount >= b.pureB2BCount;
      if (aB2CDom !== bB2CDom) return aB2CDom ? -1 : 1;
      const aHasPure = a.pureB2CCount > 0;
      const bHasPure = b.pureB2CCount > 0;
      if (aHasPure !== bHasPure) return aHasPure ? -1 : 1;
      if (b.pureB2CCount !== a.pureB2CCount) return b.pureB2CCount - a.pureB2CCount;
      if (b.b2cCount !== a.b2cCount) return b.b2cCount - a.b2cCount;
      return a.name.localeCompare(b.name);
    })
    .slice(0, maxItems)
    .map((e) => ({
      id: e.id,
      name: e.name,
      slug: e.slug,
      iconName: e.iconName,
      count: e.b2cCount,
      filterType: 'category'
    }));

  const fallbackFromBusinessType = (segKey) =>
    Array.from(btypeFallback[segKey].entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, maxItems)
      .map(([name, count]) => ({
        id: null,
        name,
        slug: '',
        iconName: segKey === 'b2b' ? 'Building2' : 'Store',
        count,
        filterType: 'business_type'
      }));

  return {
    b2b: b2bList.length > 0 ? b2bList : fallbackFromBusinessType('b2b'),
    b2c: b2cList.length > 0 ? b2cList : fallbackFromBusinessType('b2c')
  };
}
