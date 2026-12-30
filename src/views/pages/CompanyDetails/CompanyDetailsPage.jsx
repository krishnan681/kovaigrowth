import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Heart,
  Image as ImageIcon,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  ShieldCheck,
  UserCheck,
  Users
} from 'lucide-react';
import { CompanyController } from '../../../controllers/CompanyController';
import { useAuth } from '../../../hooks/useAuth';
import { useSEO } from '../../../hooks/useSEO';
import { useToast } from '../../../hooks/useToast';
import { formatDate } from '../../../utils/formatHelper';
import { buildCompanyAddressMap } from '../../../utils/mapHelper';
import { getPublicCompanyTierView } from '../../../utils/tierLimitsHelper';
import { formatTime12h } from '../../../utils/timeHelper';
import { formatWhatsAppDigits } from '../../../utils/validationHelper';
import {
  FeaturedBadge,
  PaidPlanBadge,
  StatusBadge,
  VerifiedBadge
} from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ListSkeleton } from '../../components/common/LoadingSkeleton';
import { LockedFeatureSection, LockedInlineValue } from '../../components/common/LockedFeatureSection';
import { CompanyCard } from '../../components/company/CompanyCard';
import { ProductCard } from '../../components/company/ProductCard';
import { EnquiryForm } from '../../components/forms/EnquiryForm';
import { CallModal } from '../../components/modals/CallModal';
import { EnquiryModal } from '../../components/modals/EnquiryModal';
import { ImageLightboxModal } from '../../components/modals/ImageLightboxModal';
import { UpgradePlanModal } from '../../components/modals/UpgradePlanModal';
import './CompanyDetailsPage.css';

export function CompanyDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isLiveBackend, isFavourite, toggleFavourite } = useAuth();
  const { showToast } = useToast();

  const [company, setCompany] = useState(null);
  const [similarCompanies, setSimilarCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [enquiryModalData, setEnquiryModalData] = useState(null);
  const [callModalState, setCallModalState] = useState({ company: null, channel: 'call' });
  const [upgradeModalState, setUpgradeModalState] = useState(null);

  const openUpgradeModal = (featureName, requiredTier = 'Silver, Platinum or Gold') => {
    setUpgradeModalState({ featureName, requiredTier });
  };

  useSEO(
    company ? `${company.name} — ${company.primaryBranch.city || 'Tamil Nadu'}` : 'Company Profile',
    company?.shortProfile || 'View verified company profile, products, certifications, office timings, and send direct enquiry.'
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await CompanyController.loadCompanyProfile(slug);
        if (!active) return;
        if (res) {
          setCompany(res.company);
          setSimilarCompanies(res.similarCompanies);
        } else {
          setCompany(null);
        }
      } catch (err) {
        if (active) {
          setCompany(null);
          showToast({ type: 'error', message: err?.message || 'Unable to load company profile.' });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    window.scrollTo({ top: 0 });
    return () => {
      active = false;
    };
  }, [slug, showToast]);

  if (loading) {
    return (
      <div className="section">
        <div className="container">
          <ListSkeleton count={3} />
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="section">
        <div className="container">
          <EmptyState
            title="Business Profile Not Found"
            description="We could not locate this business listing. It may have been removed or the URL may be incorrect."
            actionLabel="Explore Businesses"
            onAction={() => navigate('/search')}
          />
        </div>
      </div>
    );
  }

  const tierView = getPublicCompanyTierView(company);
  const tierLimits = tierView.limits;
  const activeTier = tierLimits.tier;
  const visibleBranches = tierView.visibleBranches;
  const visibleProducts = tierView.visibleProducts;
  const visibleCertifications = tierView.visibleCertifications;
  const allGallery = tierView.visibleGallery;
  const visibleKeywords = tierView.visibleKeywords;
  const hasMoreProductsBeyondCap = (company.products || []).length > visibleProducts.length;
  const hasMoreCertsBeyondCap = (company.certifications || []).length > visibleCertifications.length;
  const hasMoreBranchesBeyondCap = (company.branches || []).length > visibleBranches.length;

  const branch = visibleBranches[0] || company.primaryBranch;
  const activeBranch =
    visibleBranches.find((b) => b.id === selectedBranchId) ||
    branch ||
    visibleBranches[0];
  const activeMap = buildCompanyAddressMap(company, activeBranch);
  const fav = isFavourite(company.id);
  const todayDayName = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'Asia/Kolkata'
  });

  const handleToggleFav = () => {
    if (isLiveBackend && !user) {
      showToast({
        type: 'info',
        message: 'Sign in to save businesses to your favourites.'
      });
      return;
    }
    const added = toggleFavourite(company.id);
    showToast({
      type: 'info',
      message: added
        ? `Saved ${company.name} to favourites.`
        : `Removed ${company.name} from favourites.`
    });
  };

  const handleCopyText = (text, label) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    showToast({ type: 'success', message: `${label} copied: ${text}` });
  };

  return (
    <div style={{ backgroundColor: 'var(--color-bg-light)', paddingBottom: '4.5rem' }}>
      {/* A. Company Header */}
      <section className="company-hero-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <Link to="/search">Businesses</Link>
            {company.categories?.[0] && (
              <>
                <ChevronRight size={14} />
                <Link to={`/categories/${company.categories[0].slug}`}>
                  {company.categories[0].name}
                </Link>
              </>
            )}
            <ChevronRight size={14} />
            <span>{company.name}</span>
          </nav>

          {tierView.hasRealCover && (
            <button
              type="button"
              className="company-cover-strip"
              onClick={() =>
                setLightbox({
                  url: tierView.coverUrl,
                  caption: `${company.name} — Cover Image`
                })
              }
              title="Click to enlarge cover image"
            >
              <img
                src={tierView.coverUrl}
                alt={`${company.name} showcase banner`}
                decoding="async"
              />
            </button>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', flex: 1, minWidth: 280 }}>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  backgroundColor: '#FFFFFF',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <img
                  src={tierView.logoUrl}
                  alt={`${company.name} logo`}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <h1 style={{ fontSize: '1.7rem', margin: 0 }}>{company.name}</h1>
                  {company.isPaid && company.paymentPlan && company.paymentPlan !== 'free' && (
                    <PaidPlanBadge paymentPlan={company.paymentPlan} />
                  )}
                  {company.isVerified && <VerifiedBadge size="md" />}
                  {company.isFeatured && <FeaturedBadge />}
                  {company.status !== 'approved' && <StatusBadge status={company.status} />}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem', marginBottom: '0.65rem' }}>
                  {company.categories.map((cat) => (
                    <Link key={cat.id} to={`/categories/${cat.slug}`} className="badge badge-primary">
                      {cat.name}
                    </Link>
                  ))}
                </div>

                <p className="text-sm mb-0" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MapPin size={15} className="text-primary" />
                  <span>
                    {[branch.addressLine, branch.area, branch.city, branch.district, branch.state]
                      .filter(Boolean)
                      .join(', ')}
                    {branch.pincode ? ` - ${branch.pincode}` : ''}
                  </span>
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {(company.phone || company.contactRestricted) && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    CompanyController.recordClick(company.id, 'call');
                    setCallModalState({ company, channel: 'call' });
                  }}
                >
                  <Phone size={16} />
                  Call Now
                </button>
              )}
              {tierLimits.showWhatsApp ? (() => {
                const directWaDigits = !company.contactRestricted
                  ? formatWhatsAppDigits(company.whatsapp || company.phone)
                  : '';
                if (directWaDigits) {
                  return (
                    <a
                      href={`https://wa.me/${directWaDigits}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-whatsapp"
                      onClick={() => CompanyController.recordClick(company.id, 'whatsapp')}
                    >
                      <MessageSquare size={16} />
                      WhatsApp
                    </a>
                  );
                }
                if (company.contactRestricted) {
                  return (
                    <button
                      type="button"
                      className="btn btn-whatsapp"
                      onClick={() => {
                        CompanyController.recordClick(company.id, 'whatsapp');
                        setCallModalState({ company, channel: 'whatsapp' });
                      }}
                    >
                      <MessageSquare size={16} />
                      WhatsApp
                    </button>
                  );
                }
                return null;
              })() : (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => openUpgradeModal('WhatsApp Direct Chat', 'Silver, Platinum or Gold')}
                  title="Upgrade to unlock WhatsApp chat"
                >
                  <Lock size={14} aria-hidden="true" />
                  WhatsApp
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleToggleFav}
              >
                <Heart size={16} fill={fav ? '#FF5A4F' : 'none'} color={fav ? '#FF5A4F' : 'currentColor'} />
                {fav ? 'Saved' : 'Save'}
              </button>
              <a href="#enquiry-section" className="btn btn-primary">
                Send Enquiry
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '1.75rem' }}>
        {company.status === 'approved' && (
          <div
            className="card card-body mb-4"
            style={{
              backgroundColor: company.isClaimed ? 'var(--color-bg-light)' : 'var(--color-primary-tint)',
              borderColor: company.isClaimed ? 'var(--color-border)' : 'rgba(22, 132, 93, 0.25)',
              padding: '0.95rem 1.2rem'
            }}
          >
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              {user && company.ownerId === user.id ? (
                <>
                  <div className="text-sm fw-600 text-success">
                    You are the verified owner of this business listing.
                  </div>
                  <Link to="/business-dashboard" className="btn btn-outline-primary btn-sm">
                    Manage in Owner Dashboard
                  </Link>
                </>
              ) : company.isClaimed ? (
                <>
                  <div className="text-sm text-muted">
                    This business profile is already linked to a verified owner account.
                  </div>
                  <Link to="/register-business" className="btn btn-outline btn-sm">
                    List Another Business
                  </Link>
                </>
              ) : (
                <>
                  <div className="text-sm text-muted">
                    <ShieldCheck size={15} className="text-primary me-1" />
                    <strong>Pre-listed directory business:</strong> Ownership verification &amp; claiming are handled via administrator review. Existing listings remain separate from Google accounts.
                  </div>
                  <Link to="/register-business" className="btn btn-outline-primary btn-sm">
                    Add New Business
                  </Link>
                </>
              )}
            </div>
          </div>
        )}

        {activeTier === 'free' ? (
          <>
            <LockedFeatureSection
              title="Full Business Details Locked"
              subtitle="Call Now and Send Business Enquiry remain available. Upgrade to Silver, Platinum or Gold to unlock Company Overview, Contact Person, Office Timings, Products &amp; Services, Photo Gallery, Certifications &amp; Branch Map."
              requiredTier="Silver, Platinum or Gold"
              minHeight={420}
              onUpgradeClick={openUpgradeModal}
            >
              <div className="row g-4 align-items-start">
                <div className="col-12 col-lg-8">
                  <section className="company-section-card">
                    <h2 className="company-section-title">
                      <Building2 size={19} className="text-primary" />
                      Company Overview
                    </h2>
                    <p style={{ lineHeight: 1.7 }}>
                      Verified Coimbatore supplier providing standardized catalog items, custom specifications, quality inspection, and dispatch support across Tamil Nadu.
                    </p>
                    <div className="grid-3" style={{ gap: '0.85rem', marginTop: '1rem' }}>
                      <div>
                        <div className="text-xs text-muted">Business Type</div>
                        <div className="fw-600 text-sm">{company.businessType || 'Business'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted">Year Established</div>
                        <div className="fw-600 text-sm">2012</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted">Team Size</div>
                        <div className="fw-600 text-sm">25 - 50 Employees</div>
                      </div>
                    </div>
                  </section>

                  <section className="company-section-card">
                    <h2 className="company-section-title">Products &amp; Services</h2>
                    <div className="grid-2" style={{ gap: '1rem' }}>
                      <div className="card card-body p-3">
                        <div className="fw-700 text-sm mb-1">Commercial Product Showcase Series</div>
                        <div className="text-xs text-muted mb-2">MOQ: 10 Units | Coimbatore Dispatch</div>
                        <div className="fw-600 text-sm text-primary">₹4,500 - ₹18,000</div>
                      </div>
                      <div className="card card-body p-3">
                        <div className="fw-700 text-sm mb-1">Custom Specification Service &amp; Spares</div>
                        <div className="text-xs text-muted mb-2">MOQ: 1 Contract | Tamil Nadu</div>
                        <div className="fw-600 text-sm text-primary">Custom Quote</div>
                      </div>
                    </div>
                  </section>

                  <section className="company-section-card">
                    <h2 className="company-section-title">
                      <ImageIcon size={19} className="text-primary" />
                      Company &amp; Product Gallery
                    </h2>
                    <div className="gallery-grid">
                      <div style={{ height: 100, backgroundColor: '#CBD5E1', borderRadius: 8 }} />
                      <div style={{ height: 100, backgroundColor: '#94A3B8', borderRadius: 8 }} />
                      <div style={{ height: 100, backgroundColor: '#CBD5E1', borderRadius: 8 }} />
                    </div>
                  </section>

                  <section className="company-section-card">
                    <h2 className="company-section-title">
                      <Award size={19} className="text-primary" />
                      Certifications &amp; Accreditations
                    </h2>
                    <div className="grid-2" style={{ gap: '1rem' }}>
                      <div className="card card-body p-3">ISO 9001:2015 Quality System</div>
                      <div className="card card-body p-3">MSME Udyam Registered Enterprise</div>
                    </div>
                  </section>

                  <section className="company-section-card mb-0">
                    <h2 className="company-section-title">
                      <MapPin size={19} className="text-primary" />
                      Addresses &amp; Branch Locations
                    </h2>
                    <div className="p-3 border rounded bg-light">
                      <div className="fw-600 text-sm">Head Office &amp; Main Facility</div>
                      <div className="text-xs text-muted mt-1">{activeMap.formattedAddress}</div>
                    </div>
                  </section>
                </div>

                <div className="col-12 col-lg-4">
                  <section className="company-section-card">
                    <h2 className="company-section-title">
                      <UserCheck size={19} className="text-primary" />
                      Contact Person
                    </h2>
                    <div className="fw-600 text-sm">Authorized Representative</div>
                    <div className="text-xs text-muted mb-2">Proprietor / Sales Manager</div>
                    <div className="text-sm text-primary fw-600">+91 98422 XXXXX</div>
                    <div className="text-xs text-muted mt-1">enquiry@company-profile.in</div>
                  </section>

                  <section className="company-section-card mb-0">
                    <h2 className="company-section-title">
                      <Clock size={19} className="text-primary" />
                      Office Timings
                    </h2>
                    <div className="text-xs text-secondary d-flex flex-column gap-2">
                      <div className="d-flex justify-content-between"><span>Monday</span><span>09:00 AM – 06:30 PM</span></div>
                      <div className="d-flex justify-content-between"><span>Tuesday</span><span>09:00 AM – 06:30 PM</span></div>
                      <div className="d-flex justify-content-between"><span>Wednesday</span><span>09:00 AM – 06:30 PM</span></div>
                      <div className="d-flex justify-content-between"><span>Saturday</span><span>09:00 AM – 05:30 PM</span></div>
                    </div>
                  </section>
                </div>
              </div>
            </LockedFeatureSection>

            <section className="company-section-card mt-4" id="enquiry-section">
              <h2 className="company-section-title">
                <ShieldCheck size={19} className="text-primary" />
                Send Business Enquiry
              </h2>
              <EnquiryForm company={company} />
            </section>
          </>
        ) : (
        <div className="row g-4 align-items-start">
          <div className="col-12 col-lg-8">
            {/* B. Company Overview */}
            <section className="company-section-card">
              <h2 className="company-section-title">
                <Building2 size={19} className="text-primary" />
                Company Overview
              </h2>
              {company.shortProfile && (
                <p style={{ fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '0.75rem' }}>
                  {company.shortProfile}
                </p>
              )}
              {tierLimits.showFullDescription ? (
                company.description ? (
                  <p style={{ lineHeight: 1.7 }}>{company.description}</p>
                ) : (
                  !company.shortProfile && <p className="text-sm text-muted">No description provided.</p>
                )
              ) : (
                <div className="mb-3">
                  <LockedFeatureSection
                    title="Full Company Description &amp; Team Profile Locked"
                    subtitle="Standard listings show Company Overview summary only. Upgrade to Silver, Platinum or Gold to unlock full profile details."
                    requiredTier="Silver, Platinum or Gold"
                    minHeight={105}
                    onUpgradeClick={openUpgradeModal}
                  >
                    <p style={{ lineHeight: 1.65, margin: 0 }}>
                      Comprehensive manufacturing capabilities, quality inspection standards, machinery inventory, and regional client support across Tamil Nadu and India.
                    </p>
                  </LockedFeatureSection>
                </div>
              )}

              <div className="grid-3" style={{ gap: '0.85rem', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                <div>
                  <div className="text-xs text-muted">Business Type</div>
                  <div className="fw-600 text-sm">{company.businessType}</div>
                </div>
                <div>
                  <div className="text-xs text-muted flex-center">
                    <Calendar size={13} /> Year Established
                  </div>
                  <div className="fw-600 text-sm">{company.yearEstablished || '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted flex-center">
                    <Users size={13} /> Team Size
                  </div>
                  {tierLimits.showFullDescription ? (
                    <div className="fw-600 text-sm">{company.employeeCount || '—'}</div>
                  ) : (
                    <div className="mt-1">
                      <LockedInlineValue
                        label="Team Size"
                        placeholder="25 - 50 Employees"
                        requiredTier="Silver, Platinum or Gold"
                        onUpgradeClick={openUpgradeModal}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem 1.25rem', alignItems: 'center', fontSize: '0.88rem' }}>
                {tierLimits.showEmail ? (
                  company.email ? (
                    <div className="flex-center">
                      <Mail size={15} className="text-primary" />
                      <span>Email:</span>
                      <a href={`mailto:${company.email}`}>{company.email}</a>
                    </div>
                  ) : null
                ) : (
                  <LockedInlineValue
                    label="Direct Email"
                    placeholder="enquiry@business-domain.in"
                    requiredTier="Gold"
                    onUpgradeClick={openUpgradeModal}
                  />
                )}

                {tierLimits.showWebsite ? (
                  company.website ? (
                    <div className="flex-center">
                      <Globe size={15} className="text-primary" />
                      <span>Website:</span>
                      <a
                        href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-center"
                      >
                        {company.website}
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  ) : null
                ) : (
                  <LockedInlineValue
                    label="Business Website"
                    placeholder="https://www.business-domain.in"
                    requiredTier="Platinum or Gold"
                    onUpgradeClick={openUpgradeModal}
                  />
                )}
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--color-border)' }}>
                <div className="text-xs text-muted fw-600 mb-2">Search Keywords by Priority Tier</div>
                <div className="d-flex flex-column gap-2">
                  {visibleKeywords.primary.length > 0 && (
                    <div className="d-flex align-items-center flex-wrap gap-1">
                      <span className="text-xs fw-600 me-1" style={{ color: 'var(--color-green)', minWidth: 78 }}>
                        Primary:
                      </span>
                      {visibleKeywords.primary.map((kw) => (
                        <span key={`p-${kw}`} className="badge badge-verified">{kw}</span>
                      ))}
                    </div>
                  )}
                  {tierLimits.maxKeywordTiers >= 2 ? (
                    visibleKeywords.secondary.length > 0 && (
                      <div className="d-flex align-items-center flex-wrap gap-1">
                        <span className="text-xs fw-600 me-1" style={{ color: 'var(--color-primary)', minWidth: 78 }}>
                          Secondary:
                        </span>
                        {visibleKeywords.secondary.map((kw) => (
                          <span key={`s-${kw}`} className="badge badge-primary">{kw}</span>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="d-flex align-items-center flex-wrap gap-2">
                      <span className="text-xs fw-600 text-muted" style={{ minWidth: 78 }}>Secondary:</span>
                      <LockedInlineValue
                        label="Secondary Keywords"
                        placeholder="Coimbatore Supplier, Wholesale"
                        requiredTier="Platinum or Gold"
                        onUpgradeClick={openUpgradeModal}
                      />
                    </div>
                  )}
                  {tierLimits.maxKeywordTiers >= 3 ? (
                    visibleKeywords.third.length > 0 && (
                      <div className="d-flex align-items-center flex-wrap gap-1">
                        <span className="text-xs fw-600 me-1 text-muted" style={{ minWidth: 78 }}>
                          Third:
                        </span>
                        {visibleKeywords.third.map((kw) => (
                          <span key={`t-${kw}`} className="badge badge-neutral">{kw}</span>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="d-flex align-items-center flex-wrap gap-2">
                      <span className="text-xs fw-600 text-muted" style={{ minWidth: 78 }}>Third:</span>
                      <LockedInlineValue
                        label="Extended Keywords"
                        placeholder="Bulk Orders, South India"
                        requiredTier="Gold"
                        onUpgradeClick={openUpgradeModal}
                      />
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* D. Products and Services */}
            <section className="company-section-card">
              <h2 className="company-section-title">
                Products &amp; Services {tierLimits.maxProducts > 0 ? `(${visibleProducts.length})` : ''}
              </h2>
              {tierLimits.maxProducts === 0 ? (
                <LockedFeatureSection
                  title="Products &amp; Services Catalog Locked"
                  subtitle="Standard listings display basic overview and contact info only. Upgrade to Silver, Platinum or Gold to unlock products, specifications &amp; pricing."
                  requiredTier="Silver, Platinum or Gold"
                  minHeight={210}
                  onUpgradeClick={openUpgradeModal}
                >
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="card card-body p-3">
                      <div className="fw-700 text-sm mb-1">Commercial Product Showcase Series</div>
                      <div className="text-xs text-muted mb-2">MOQ: 10 Units | Coimbatore Dispatch</div>
                      <div className="fw-600 text-sm text-primary">₹4,500 - ₹18,000</div>
                    </div>
                    <div className="card card-body p-3">
                      <div className="fw-700 text-sm mb-1">Custom Specification Service &amp; Spares</div>
                      <div className="text-xs text-muted mb-2">MOQ: 1 Contract | Tamil Nadu Support</div>
                      <div className="fw-600 text-sm text-primary">Custom Quote</div>
                    </div>
                  </div>
                </LockedFeatureSection>
              ) : (
                <>
                  {visibleProducts.length === 0 ? (
                    <p className="text-sm text-muted mb-0">No individual products or services listed yet.</p>
                  ) : (
                    <div className="grid-2" style={{ gap: '1rem' }}>
                      {visibleProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onEnquiry={(prod) => setEnquiryModalData({ company, product: prod })}
                        />
                      ))}
                    </div>
                  )}
                  {(hasMoreProductsBeyondCap || activeTier === 'silver' || activeTier === 'platinum') && (
                    <div className="mt-3">
                      <LockedFeatureSection
                        title={
                          activeTier === 'platinum'
                            ? `${(company.products || []).length - visibleProducts.length} More Products Available on Gold`
                            : 'Unlock Extended Product Catalog'
                        }
                        subtitle={
                          activeTier === 'platinum'
                            ? `Platinum shows up to ${tierLimits.maxProducts} items. Upgrade to Gold to display all products without limits.`
                            : `Silver shows up to ${tierLimits.maxProducts} items. Upgrade to Platinum or Gold to unlock full catalog visibility.`
                        }
                        requiredTier={activeTier === 'platinum' ? 'Gold' : 'Platinum or Gold'}
                        minHeight={125}
                        onUpgradeClick={openUpgradeModal}
                      >
                        <div className="grid-2" style={{ gap: '0.75rem' }}>
                          <div className="card card-body p-2">Additional Industrial Product</div>
                          <div className="card card-body p-2">Custom Bulk Series Item</div>
                        </div>
                      </LockedFeatureSection>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* E. Image Gallery */}
            <section className="company-section-card">
              <h2 className="company-section-title">
                <ImageIcon size={19} className="text-primary" />
                Company &amp; Product Gallery
              </h2>
              {tierLimits.maxGalleryPhotos === 0 ? (
                <LockedFeatureSection
                  title="Company &amp; Product Photo Gallery Locked"
                  subtitle="Upgrade to Silver (2 photos), Platinum (6 photos), or Gold (all photos) to unlock facility and showcase photos."
                  requiredTier="Silver, Platinum or Gold"
                  minHeight={185}
                  onUpgradeClick={openUpgradeModal}
                >
                  <div className="gallery-grid">
                    <div style={{ height: 110, backgroundColor: '#CBD5E1', borderRadius: 8 }} />
                    <div style={{ height: 110, backgroundColor: '#94A3B8', borderRadius: 8 }} />
                    <div style={{ height: 110, backgroundColor: '#CBD5E1', borderRadius: 8 }} />
                  </div>
                </LockedFeatureSection>
              ) : (
                <>
                  {allGallery.length === 0 ? (
                    <p className="text-sm text-muted mb-0">No gallery images uploaded.</p>
                  ) : (
                    <div className="gallery-grid">
                      {allGallery.map((item, idx) => (
                        <button
                          key={`${item.caption}-${idx}`}
                          type="button"
                          className="gallery-thumb"
                          onClick={() => setLightbox(item)}
                        >
                          <img src={item.url} alt={item.caption} loading="lazy" />
                          <div className="text-xs" style={{ padding: '0.45rem 0.6rem', color: 'var(--color-text-secondary)' }}>
                            {item.caption}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {activeTier !== 'gold' && allGallery.length >= tierLimits.maxGalleryPhotos && (
                    <div className="mt-3">
                      <LockedFeatureSection
                        title={`More Showcase Photos Available on ${activeTier === 'platinum' ? 'Gold' : 'Platinum & Gold'}`}
                        subtitle={`Current plan displays up to ${tierLimits.maxGalleryPhotos} gallery photos. Upgrade to unlock full photo showcase.`}
                        requiredTier={activeTier === 'platinum' ? 'Gold' : 'Platinum or Gold'}
                        minHeight={115}
                        onUpgradeClick={openUpgradeModal}
                      >
                        <div className="gallery-grid">
                          <div style={{ height: 75, backgroundColor: '#CBD5E1', borderRadius: 8 }} />
                          <div style={{ height: 75, backgroundColor: '#94A3B8', borderRadius: 8 }} />
                        </div>
                      </LockedFeatureSection>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* F. Certifications */}
            <section className="company-section-card">
              <h2 className="company-section-title">
                <Award size={19} className="text-primary" />
                Certifications &amp; Accreditations {tierLimits.maxCertifications > 0 ? `(${visibleCertifications.length})` : ''}
              </h2>
              {tierLimits.maxCertifications === 0 ? (
                <LockedFeatureSection
                  title="Certifications &amp; Accreditations Locked"
                  subtitle="Certifications showcase (ISO, MSME, GST, BIS, and quality documents) is unlocked exclusively on Gold listings."
                  requiredTier="Gold"
                  minHeight={165}
                  onUpgradeClick={openUpgradeModal}
                >
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="card card-body p-3">
                      <div className="fw-600 text-sm">ISO 9001:2015 Quality Certificate</div>
                      <div className="text-xs text-muted">Accredited Compliance Document</div>
                    </div>
                    <div className="card card-body p-3">
                      <div className="fw-600 text-sm">MSME Udyam Trade Registration</div>
                      <div className="text-xs text-muted">Government of India Registry</div>
                    </div>
                  </div>
                </LockedFeatureSection>
              ) : (
                <>
                  {visibleCertifications.length === 0 ? (
                    <p className="text-sm text-muted mb-0">No certifications added to this profile.</p>
                  ) : (
                    <div className="grid-2" style={{ gap: '1rem' }}>
                      {visibleCertifications.map((cert, certIdx) => {
                        const hasCustomDetails = Boolean(
                          (cert.name && cert.name !== 'Certificate') ||
                            cert.issuingAuthority ||
                            cert.certificateNumber ||
                            cert.issueDate ||
                            cert.expiryDate
                        );
                        const displayTitle =
                          cert.name && cert.name !== 'Certificate'
                            ? cert.name
                            : `Certificate #${certIdx + 1}`;
                        return (
                          <div key={cert.id} className="card card-body" style={{ padding: '1rem', display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                            {cert.imageUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setLightbox({
                                    url: cert.imageUrl,
                                    caption: cert.certificateNumber ? `${displayTitle} (${cert.certificateNumber})` : displayTitle
                                  })
                                }
                                style={{
                                  width: hasCustomDetails ? 92 : 120,
                                  height: hasCustomDetails ? 68 : 86,
                                  padding: 2,
                                  border: '1px solid var(--color-border)',
                                  borderRadius: 6,
                                  overflow: 'hidden',
                                  flexShrink: 0,
                                  background: '#fff'
                                }}
                                aria-label={`Preview ${displayTitle}`}
                              >
                                <img
                                  src={cert.imageUrl}
                                  alt={`${displayTitle} image`}
                                  loading="lazy"
                                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                              </button>
                            )}
                            <div>
                              <div className="fw-600 text-sm">{displayTitle}</div>
                              {cert.issuingAuthority && (
                                <div className="text-xs text-muted">Issuer: {cert.issuingAuthority}</div>
                              )}
                              {cert.certificateNumber && (
                                <div className="text-xs text-primary fw-600" style={{ marginTop: 2 }}>
                                  No: {cert.certificateNumber}
                                </div>
                              )}
                              {(cert.issueDate || cert.expiryDate) && (
                                <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                                  {cert.issueDate ? `Issued: ${formatDate(cert.issueDate)}` : ''}
                                  {cert.issueDate && cert.expiryDate ? ' | ' : ''}
                                  {cert.expiryDate ? `Valid till: ${formatDate(cert.expiryDate)}` : ''}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {(hasMoreCertsBeyondCap || activeTier === 'silver' || activeTier === 'platinum') && (
                    <div className="mt-3">
                      <LockedFeatureSection
                        title="Unlock Additional Certifications"
                        subtitle={
                          activeTier === 'platinum'
                            ? 'Upgrade to Gold to display unlimited company accreditations.'
                            : 'Silver shows 1 certificate. Upgrade to Platinum or Gold for full accreditations.'
                        }
                        requiredTier={activeTier === 'platinum' ? 'Gold' : 'Platinum or Gold'}
                        minHeight={110}
                        onUpgradeClick={openUpgradeModal}
                      >
                        <div className="card card-body p-2">Additional ISO / Trade Accreditation</div>
                      </LockedFeatureSection>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* G. Address and Location */}
            <section className="company-section-card">
              <h2 className="company-section-title">
                <MapPin size={19} className="text-primary" />
                Addresses &amp; Branch Locations ({visibleBranches.length})
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.25rem' }}>
                {visibleBranches.map((br) => {
                  const brMap = buildCompanyAddressMap(company, br);
                  const isMapSelected = activeBranch?.id === br.id;

                  return (
                    <div
                      key={br.id}
                      style={{
                        padding: '1rem',
                        border: isMapSelected ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: isMapSelected ? '#F5F9FF' : 'var(--color-bg-light)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '1rem'
                      }}
                    >
                      <div>
                        <div className="flex-center" style={{ marginBottom: '0.25rem' }}>
                          <span className="fw-600 text-sm">{br.branchLabel}</span>
                          {br.isPrimary && <span className="badge badge-primary">Primary</span>}
                        </div>
                        {(br.addressLine || br.area) && (
                          <div className="text-sm text-secondary">
                            {[br.addressLine, br.area].filter(Boolean).join(', ')}
                          </div>
                        )}
                        <div className="text-sm text-secondary">
                          {[br.city, br.district ? `${br.district} District` : '', br.state]
                            .filter(Boolean)
                            .join(', ')}
                          {br.pincode ? ` — ${br.pincode}` : ''}
                        </div>
                        {tierLimits.showBranchMap && brMap.hasCoords && (
                          <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                            Coordinates: {br.latitude}, {br.longitude}
                          </div>
                        )}
                      </div>

                      {tierLimits.showBranchMap && (
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          {visibleBranches.length > 1 && !isMapSelected && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setSelectedBranchId(br.id)}
                            >
                              Show on Map
                            </button>
                          )}
                          <a
                            href={brMap.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-outline-primary btn-sm"
                          >
                            <Navigation size={14} />
                            Open Directions
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {(hasMoreBranchesBeyondCap || activeTier === 'silver' || activeTier === 'platinum') && (
                <div className="mb-3">
                  <LockedFeatureSection
                    title="Additional Branch Locations Locked"
                    subtitle={
                      activeTier === 'platinum'
                        ? 'Platinum shows up to 2 branches. Upgrade to Gold for all branch locations.'
                        : 'Silver shows the primary branch. Upgrade to Platinum or Gold to display multiple branches.'
                    }
                    requiredTier={activeTier === 'platinum' ? 'Gold' : 'Platinum or Gold'}
                    minHeight={105}
                    onUpgradeClick={openUpgradeModal}
                  >
                    <div className="card card-body p-2">Branch Office &amp; Regional Dispatch Center — Coimbatore</div>
                  </LockedFeatureSection>
                </div>
              )}

              {tierLimits.showBranchMap ? (
                <div
                  style={{
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    backgroundColor: '#FFFFFF'
                  }}
                >
                  <iframe
                    key={`${company.id}-${activeBranch?.id || 'primary'}`}
                    title={`Map showing ${company.name} at ${activeMap.formattedAddress}`}
                    src={activeMap.embedUrl}
                    width="100%"
                    height="300"
                    style={{ border: 0, display: 'block' }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 px-3 py-2 bg-light border-top text-xs">
                    <span className="text-secondary fw-600">{activeMap.formattedAddress}</span>
                    <a
                      href={activeMap.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="fw-700"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                </div>
              ) : (
                <LockedFeatureSection
                  title="Interactive Branch Map &amp; Directions Locked"
                  subtitle="Upgrade to Silver, Platinum or Gold to unlock live Google Map embed, GPS coordinates, and multi-branch directions."
                  requiredTier="Silver, Platinum or Gold"
                  minHeight={190}
                  onUpgradeClick={openUpgradeModal}
                >
                  <div className="static-map-placeholder" style={{ minHeight: 150 }}>
                    <div className="fw-600 text-sm">Coimbatore Interactive Map Location Preview</div>
                    <div className="text-xs text-muted mt-1">{activeMap.formattedAddress}</div>
                  </div>
                </LockedFeatureSection>
              )}
            </section>
          </div>

          {/* Right Sidebar Column */}
          <div className="col-12 col-lg-4">
            {/* C. Contact Person */}
            <section className="company-section-card">
              <h2 className="company-section-title">
                <UserCheck size={19} className="text-primary" />
                Contact Person{company.contacts.length > 1 ? 's' : ''}
              </h2>
              {company.contacts.length === 0 ? (
                <p className="text-sm text-muted mb-0">No contact person listed.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {company.contacts.map((cp) => (
                    <div
                      key={cp.id}
                      style={{
                        paddingBottom: company.contacts.length > 1 ? '0.75rem' : 0,
                        borderBottom: company.contacts.length > 1 ? '1px solid var(--color-bg-muted)' : 'none'
                      }}
                    >
                      <div className="flex-between">
                        <span className="fw-600">{cp.name}</span>
                        {cp.isPrimary && <span className="badge badge-neutral">Primary</span>}
                      </div>
                      {cp.designation && (
                        <div className="text-xs text-muted" style={{ marginBottom: '0.45rem' }}>
                          {cp.designation}
                        </div>
                      )}
                      {cp.phone && (
                        <div className="text-sm flex-between" style={{ marginBottom: 4 }}>
                          <span className="flex-center">
                            <Phone size={14} className="text-primary" />
                            {String(cp.phone).includes('X') ? (
                              <span>{cp.phone}</span>
                            ) : (
                              <a href={`tel:${cp.phone}`}>{cp.phone}</a>
                            )}
                          </span>
                          {String(cp.phone).includes('X') ? (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '0.15rem 0.4rem' }}
                              onClick={() => {
                                CompanyController.recordClick(company.id, 'call');
                                setCallModalState({ company, channel: 'call' });
                              }}
                            >
                              Reveal
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '0.15rem 0.4rem' }}
                              onClick={() => handleCopyText(cp.phone, 'Phone')}
                              aria-label="Copy phone number"
                            >
                              <Copy size={13} />
                            </button>
                          )}
                        </div>
                      )}
                      {tierLimits.showEmail ? (
                        cp.email && (
                          <div className="text-sm flex-between">
                            <span className="flex-center" style={{ minWidth: 0 }}>
                              <Mail size={14} className="text-primary flex-shrink-0" />
                              <a href={`mailto:${cp.email}`} className="text-truncate">{cp.email}</a>
                            </span>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '0.15rem 0.4rem' }}
                              onClick={() => handleCopyText(cp.email, 'Email')}
                              aria-label="Copy email address"
                            >
                              <Copy size={13} />
                            </button>
                          </div>
                        )
                      ) : (
                        <div className="mt-1">
                          <LockedInlineValue
                            label="Contact Email"
                            placeholder="contact@business.in"
                            requiredTier="Gold"
                            onUpgradeClick={openUpgradeModal}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* H. Office Timings */}
            <section className="company-section-card">
              <div className="flex-between" style={{ marginBottom: '0.85rem', paddingBottom: '0.65rem', borderBottom: '1px solid var(--color-border)' }}>
                <h2 style={{ fontSize: '1.15rem', margin: 0 }} className="flex-center">
                  <Clock size={19} className="text-primary" />
                  Office Timings
                </h2>
              </div>

              <table className="timings-table">
                <tbody>
                  {company.timings.map((slot) => (
                    <tr key={slot.day} className={slot.day === todayDayName ? 'is-today' : ''}>
                      <td className="fw-600">{slot.day}</td>
                      <td style={{ textAlign: 'right', color: slot.isClosed ? 'var(--color-danger)' : 'inherit' }}>
                        {slot.isClosed
                          ? 'Closed'
                          : `${formatTime12h(slot.openTime)} – ${formatTime12h(slot.closeTime)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* I. Enquiry Form */}
            <section className="company-section-card" id="enquiry-section">
              <h2 className="company-section-title">
                <ShieldCheck size={19} className="text-primary" />
                Send Business Enquiry
              </h2>
              <EnquiryForm company={company} />
            </section>
          </div>
        </div>
        )}

        {/* J. Similar Businesses */}
        {similarCompanies.length > 0 && (
          <section className="mt-5">
            <h2 className="section-title mb-3">
              Similar Businesses in Tamil Nadu
            </h2>
            <div className="row g-4">
              {similarCompanies.map((sim) => (
                <div key={sim.id} className="col-12 col-md-6 col-lg-4">
                  <CompanyCard
                    company={sim}
                    variant="grid"
                    onCallClick={(c, ch) => setCallModalState({ company: c, channel: ch || 'call' })}
                    onEnquiryClick={(c) => setEnquiryModalData({ company: c, product: null })}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile-First Sticky Action Bar */}
      <div className="mobile-sticky-cta d-md-none">
        {(company.phone || company.contactRestricted) && (
          <button
            type="button"
            className="btn btn-outline flex-fill"
            onClick={() => {
              CompanyController.recordClick(company.id, 'call');
              setCallModalState({ company, channel: 'call' });
            }}
          >
            <Phone size={16} /> Call Now
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary flex-fill"
          onClick={() => setEnquiryModalData({ company, product: null })}
        >
          <MessageSquare size={16} /> Send Enquiry
        </button>
      </div>

      <ImageLightboxModal
        isOpen={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        imageUrl={lightbox?.url}
        caption={lightbox?.caption}
      />

      <CallModal
        isOpen={Boolean(callModalState.company)}
        onClose={() => setCallModalState({ company: null, channel: 'call' })}
        company={callModalState.company}
        initialChannel={callModalState.channel}
      />

      <EnquiryModal
        isOpen={Boolean(enquiryModalData)}
        onClose={() => setEnquiryModalData(null)}
        company={enquiryModalData?.company}
        product={enquiryModalData?.product}
      />

      <UpgradePlanModal
        isOpen={Boolean(upgradeModalState)}
        onClose={() => setUpgradeModalState(null)}
        company={company}
        featureName={upgradeModalState?.featureName}
        requiredTier={upgradeModalState?.requiredTier}
        user={user}
      />
    </div>
  );
}
