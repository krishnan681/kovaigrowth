import { PAYMENT_PLANS } from './constants';
import { createBannerSvg, createLogoSvg } from './imageHelper';

export const TIER_LIMITS = {
  gold: {
    tier: 'gold',
    label: PAYMENT_PLANS.gold.label,
    rank: 1,
    showCustomCover: true,
    showCustomLogo: true,
    maxGalleryPhotos: 100,
    maxProducts: 100,
    allowProductImages: true,
    maxCertifications: 50,
    maxBranches: 50,
    showBranchMap: true,
    showMultiBranchSwitcher: true,
    showWebsite: true,
    showEmail: true,
    showWebsiteAndEmail: true,
    showWhatsApp: true,
    showFullDescription: true,
    maxKeywordTiers: 3,
    showFullClickAnalytics: true,
    summary: 'Complete showcase: custom banner & logo, full gallery, full products catalog with photos, certifications, multi-branch interactive map, website/email/WhatsApp, all keyword tiers, and #1 ranking.'
  },
  platinum: {
    tier: 'platinum',
    label: PAYMENT_PLANS.platinum.label,
    rank: 2,
    showCustomCover: true,
    showCustomLogo: true,
    maxGalleryPhotos: 4,
    maxProducts: 6,
    allowProductImages: true,
    maxCertifications: 0,
    maxBranches: 1,
    showBranchMap: true,
    showMultiBranchSwitcher: false,
    showWebsite: true,
    showEmail: false,
    showWebsiteAndEmail: false,
    showWhatsApp: true,
    showFullDescription: true,
    maxKeywordTiers: 2,
    showFullClickAnalytics: true,
    summary: 'Enhanced showcase: custom banner & logo, up to 4 gallery photos, 6 products with photos, primary branch map, website & WhatsApp, 2 keyword tiers, and #2 ranking.'
  },
  silver: {
    tier: 'silver',
    label: PAYMENT_PLANS.silver.label,
    rank: 3,
    showCustomCover: true,
    showCustomLogo: true,
    maxGalleryPhotos: 2,
    maxProducts: 3,
    allowProductImages: true,
    maxCertifications: 0,
    maxBranches: 1,
    showBranchMap: false,
    showMultiBranchSwitcher: false,
    showWebsite: false,
    showEmail: false,
    showWebsiteAndEmail: false,
    showWhatsApp: true,
    showFullDescription: true,
    maxKeywordTiers: 1,
    showFullClickAnalytics: false,
    summary: 'Growth profile: custom cover & logo, up to 2 gallery photos, 3 products with photos, primary branch address, WhatsApp, primary keywords, and #3 ranking.'
  },
  free: {
    tier: 'free',
    label: PAYMENT_PLANS.free.label,
    rank: 4,
    showCustomCover: false,
    showCustomLogo: false,
    maxGalleryPhotos: 0,
    maxProducts: 0,
    allowProductImages: false,
    maxCertifications: 0,
    maxBranches: 1,
    showBranchMap: false,
    showMultiBranchSwitcher: false,
    showWebsite: false,
    showEmail: false,
    showWebsiteAndEmail: false,
    showWhatsApp: false,
    showFullDescription: false,
    maxKeywordTiers: 1,
    showFullClickAnalytics: false,
    summary: 'Standard directory listing: phone calling, overview summary, primary address, and direct enquiry form.'
  }
};

export function getTodayIstIsoDate() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function resolveEffectiveTier(company) {
  const raw = String(company?.paymentPlan || 'free').toLowerCase();
  if (!raw || raw === 'free' || !TIER_LIMITS[raw]) return 'free';
  if (company?.paidUntil) {
    const expiryIso = String(company.paidUntil).slice(0, 10);
    if (expiryIso && expiryIso < getTodayIstIsoDate()) {
      return 'free';
    }
  }
  return raw;
}

export function getTierLimits(company) {
  const tier = resolveEffectiveTier(company);
  return TIER_LIMITS[tier] || TIER_LIMITS.free;
}

export function isRealImageUrl(url) {
  const clean = String(url || '').trim().toLowerCase();
  return Boolean(clean) && !clean.startsWith('data:image/svg+xml');
}

/**
 * Computes profile completeness percentage and missing items from real saved fields
 * (excluding auto-generated SVG placeholders so empty profiles accurately report missing media).
 */
export function getCompanyProfileProgress(company) {
  if (!company) {
    return {
      percent: 0,
      completedCount: 0,
      totalCount: 10,
      isSparse: true,
      items: [],
      missingItems: [
        { key: 'overview', label: 'Company Overview & Description', tab: 'profile' },
        { key: 'logo', label: 'Company Logo', tab: 'gallery' },
        { key: 'cover', label: 'Cover Banner', tab: 'gallery' },
        { key: 'products', label: 'Products & Services', tab: 'products' },
        { key: 'gallery', label: 'Gallery Photos', tab: 'gallery' },
        { key: 'certifications', label: 'Certifications', tab: 'certifications' },
        { key: 'branches', label: 'Branch Address', tab: 'branches' },
        { key: 'contacts', label: 'Contact Person', tab: 'contacts' }
      ]
    };
  }

  const realGalleryCount =
    (company.officeImages || []).filter((u) => isRealImageUrl(u)).length +
    (company.galleryImages || []).filter((u) => isRealImageUrl(u)).length +
    (company.products || []).filter((p) => isRealImageUrl(p.imageUrl)).length;

  const checks = [
    {
      key: 'overview',
      label: 'Company Overview & Description',
      tab: 'profile',
      done: Boolean(company.shortProfile?.trim() && company.description?.trim())
    },
    {
      key: 'phone',
      label: 'Primary Phone Number',
      tab: 'profile',
      done: Boolean(company.phone?.trim() || company.contactRestricted)
    },
    {
      key: 'website',
      label: 'Website URL',
      tab: 'profile',
      done: Boolean(company.website?.trim())
    },
    {
      key: 'logo',
      label: 'Company Logo',
      tab: 'gallery',
      done: isRealImageUrl(company.logoUrl)
    },
    {
      key: 'cover',
      label: 'Cover Banner',
      tab: 'gallery',
      done: isRealImageUrl(company.coverUrl)
    },
    {
      key: 'products',
      label: 'Products & Services',
      tab: 'products',
      done: (company.products || []).length > 0
    },
    {
      key: 'gallery',
      label: 'Gallery Photos',
      tab: 'gallery',
      done: realGalleryCount > 0
    },
    {
      key: 'certifications',
      label: 'Certifications',
      tab: 'certifications',
      done: (company.certifications || []).length > 0
    },
    {
      key: 'branches',
      label: 'Branch Address',
      tab: 'branches',
      done: (company.branches || []).some((b) => b.addressLine?.trim() || b.area?.trim() || b.city?.trim())
    },
    {
      key: 'contacts',
      label: 'Contact Person',
      tab: 'contacts',
      done: (company.contacts || []).some((c) => c.name?.trim())
    }
  ];

  const completedCount = checks.filter((c) => c.done).length;
  const totalCount = checks.length;
  const percent = Math.round((completedCount / totalCount) * 100);
  const missingItems = checks.filter((c) => !c.done);

  return {
    percent,
    completedCount,
    totalCount,
    isSparse: percent <= 50,
    items: checks,
    missingItems
  };
}

/**
 * Computes completion percentage for a logged-in user's account profile page (/dashboard).
 */
export function getUserProfileProgress(user) {
  const checks = [
    {
      key: 'fullName',
      label: 'Full Name',
      tab: 'settings',
      done: Boolean(user?.fullName?.trim())
    },
    {
      key: 'mobile',
      label: 'Contact Mobile',
      tab: 'settings',
      done: Boolean(user?.mobile?.trim())
    },
    {
      key: 'email',
      label: 'Email Address',
      tab: 'settings',
      done: Boolean(user?.email?.trim())
    },
    {
      key: 'city',
      label: 'Preferred City',
      tab: 'settings',
      done: Boolean(user?.city?.trim())
    },
    {
      key: 'preferences',
      label: 'Discovery Preferences',
      tab: 'preferences',
      done: Boolean(user?.onboardingCompleted || (user?.customerInterests || []).length > 0 || user?.profession || user?.intentBusinessType)
    },
    {
      key: 'referral',
      label: 'How You Found Us',
      tab: 'preferences',
      done: Boolean(user?.referralSource?.trim())
    }
  ];

  const completedCount = checks.filter((c) => c.done).length;
  const totalCount = checks.length;
  const percent = Math.round((completedCount / totalCount) * 100);
  const missingItems = checks.filter((c) => !c.done);

  return {
    percent,
    completedCount,
    totalCount,
    isSparse: percent <= 50,
    items: checks,
    missingItems
  };
}

/**
 * Computes non-destructive public visibility slices for a company profile based on its active tier.
 * Underlying DB rows remain preserved so upgrades immediately unlock hidden media/products.
 */
export function getPublicCompanyTierView(company) {
  if (!company) return null;
  const limits = getTierLimits(company);
  const hasRealCover = Boolean(limits.showCustomCover && isRealImageUrl(company.coverUrl));
  const hasRealLogo = Boolean(limits.showCustomLogo && isRealImageUrl(company.logoUrl));

  const coverUrl = limits.showCustomCover
    ? company.coverUrl || createBannerSvg(company.name, company.businessType, company.id)
    : createBannerSvg(company.name, company.businessType, company.id);

  const logoUrl = limits.showCustomLogo
    ? company.logoUrl || createLogoSvg(company.name)
    : createLogoSvg(company.name);

  const visibleBranches = (company.branches || []).slice(0, Math.max(1, limits.maxBranches));
  const visibleProducts = limits.maxProducts > 0
    ? (company.products || []).slice(0, limits.maxProducts)
    : [];
  const visibleCertifications = limits.maxCertifications > 0
    ? (company.certifications || []).slice(0, limits.maxCertifications)
    : [];

  const rawGallery = [
    ...(hasRealCover ? [{ url: company.coverUrl, caption: `${company.name} — Overview` }] : []),
    ...(company.officeImages || [])
      .filter((url) => isRealImageUrl(url))
      .map((url, idx) => ({
        url,
        caption: `${company.name} — Office / Facility ${idx + 1}`
      })),
    ...(company.galleryImages || [])
      .filter((url) => isRealImageUrl(url))
      .map((url, idx) => ({
        url,
        caption: `${company.name} — Showcase ${idx + 1}`
      })),
    ...(limits.allowProductImages
      ? visibleProducts
          .filter((p) => isRealImageUrl(p.imageUrl))
          .map((p) => ({ url: p.imageUrl, caption: p.name }))
      : [])
  ];
  const visibleGallery = limits.maxGalleryPhotos > 0
    ? rawGallery.slice(0, limits.maxGalleryPhotos)
    : [];

  const visibleKeywords = {
    primary: company.keywords?.primary || [],
    secondary: limits.maxKeywordTiers >= 2 ? company.keywords?.secondary || [] : [],
    third: limits.maxKeywordTiers >= 3 ? company.keywords?.third || [] : []
  };

  return {
    limits,
    hasRealCover,
    hasRealLogo,
    coverUrl,
    logoUrl,
    visibleBranches,
    visibleProducts,
    visibleCertifications,
    visibleGallery,
    visibleKeywords
  };
}
