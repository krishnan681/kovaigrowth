import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Heart, MapPin, MessageSquare, Phone, Send, Star, Tag } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { CompanyController } from '../../../controllers/CompanyController';
import { PAYMENT_PLANS } from '../../../utils/constants';
import { maskPhoneLast5 } from '../../../utils/formatHelper';
import { getCompanyTradeSegment } from '../../../utils/tradeSegmentHelper';
import { PaidPlanBadge, VerifiedBadge } from '../common/Badge';
import { SignInPromptModal } from '../modals/SignInPromptModal';
import './CompanyCard.css';

function CompanyDetailTrigger({
  canOpen,
  to,
  className,
  onBlockedClick,
  asDiv = false,
  title,
  children
}) {
  if (canOpen) {
    return (
      <Link to={to} className={className} title={title}>
        {children}
      </Link>
    );
  }

  if (asDiv) {
    return (
      <div
        className={`${className} company-card-locked`}
        onClick={onBlockedClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onBlockedClick(e);
        }}
        role="button"
        tabIndex={0}
        title={title || 'Sign in to view business details'}
      >
        {children}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onBlockedClick}
      title={title || 'Sign in to view business details'}
    >
      {children}
    </button>
  );
}

export function CompanyCard({
  company,
  variant = 'grid',
  activeTradeFilter = '',
  requireAuthForDetails = false,
  onGuestDetailsClick,
  onEnquiryClick,
  onCallClick
}) {
  const { user, isLiveBackend, isFavourite, toggleFavourite } = useAuth();
  const { showToast } = useToast();
  const [guestAuthModalOpen, setGuestAuthModalOpen] = useState(false);

  if (!company) return null;

  const canOpenDetails = !requireAuthForDetails || Boolean(user);

  const handleGuestDetailsClick = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (onGuestDetailsClick) {
      onGuestDetailsClick(company);
    } else {
      setGuestAuthModalOpen(true);
    }
  };

  const fallbackAuthModal =
    !onGuestDetailsClick && guestAuthModalOpen ? (
      <SignInPromptModal
        isOpen={guestAuthModalOpen}
        onClose={() => setGuestAuthModalOpen(false)}
        company={company}
      />
    ) : null;

  const fav = isFavourite(company.id);
  const branch = company.primaryBranch || company.branches?.[0] || {};
  const primaryCat = company.categories?.[0]?.name || company.businessType;
  const maskedPhone = maskPhoneLast5(company.phone);
  const cleanField = (val) =>
    val && !['not provided', 'n/a', 'na', 'none', '-'].includes(String(val).trim().toLowerCase())
      ? String(val).trim()
      : '';
  const cityPart = cleanField(branch?.city) || 'Coimbatore';
  const areaPart = cleanField(branch?.area);
  const districtPart = cleanField(branch?.district);
  const locationText = [
    areaPart && areaPart.toLowerCase() !== cityPart.toLowerCase() ? areaPart : '',
    cityPart,
    districtPart && districtPart.toLowerCase() !== cityPart.toLowerCase() ? districtPart : ''
  ]
    .filter(Boolean)
    .join(', ');

  const isPlanActive = (() => {
    if (!company.paymentPlan || company.paymentPlan === 'free') return false;
    if (!company.paidUntil) return true;
    try {
      const todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
      return String(company.paidUntil).slice(0, 10) >= todayIso;
    } catch {
      return true;
    }
  })();

  const activeTier =
    isPlanActive && company.paymentPlan && company.paymentPlan !== 'free'
      ? String(company.paymentPlan).toLowerCase()
      : '';
  const tierLabel = activeTier ? PAYMENT_PLANS[activeTier]?.label || 'Featured' : '';
  const tierCardClass = activeTier ? `company-card-tier-${activeTier}` : '';
  const tradeInfo = getCompanyTradeSegment(company);
  const resolvedSegment =
    activeTradeFilter === 'b2b' && tradeInfo.isB2B
      ? 'b2b'
      : activeTradeFilter === 'b2c' && tradeInfo.isB2C
      ? 'b2c'
      : tradeInfo.code;
  const segmentCardClass =
    !activeTier && resolvedSegment ? `company-card-segment-${resolvedSegment}` : '';
  const cardSurfaceClass = tierCardClass || segmentCardClass;

  const handleToggleFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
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

  const handleCallAction = () => {
    CompanyController.recordClick(company.id, 'call');
    if (onCallClick) onCallClick(company, 'call');
  };

  // Compact 4 columns per row card matching Blue + Yellow search layout
  if (variant === 'compact') {
    const hasTopBadges = Boolean(activeTier || company.isVerified || company.isFeatured || primaryCat);
    const coverStatusBadge = hasTopBadges ? (
      <div className="company-cover-badges">
        {activeTier && (
          <span className={`company-cover-status-pill status-tier-${activeTier}`}>
            <Crown size={11} aria-hidden="true" />
            <span>{tierLabel}</span>
          </span>
        )}
        {company.isVerified ? (
          <span className="company-cover-status-pill status-verified">Verified</span>
        ) : !activeTier && company.isFeatured ? (
          <span className="company-cover-status-pill status-featured">Top Rated</span>
        ) : !activeTier && primaryCat ? (
          <span className="company-cover-cat-pill">{primaryCat}</span>
        ) : null}
      </div>
    ) : null;

    const pillTags = [
      primaryCat,
      company.businessType && company.businessType !== primaryCat ? company.businessType : ''
    ]
      .filter(Boolean)
      .slice(0, 2);

    return (
      <>
        <article className={`card card-hover company-card search-grid-card ${cardSurfaceClass}`}>
        <div className="company-card-cover-wrap">
          <CompanyDetailTrigger
            canOpen={canOpenDetails}
            to={`/company/${company.slug}`}
            className="company-card-cover img-hover-zoom d-block"
            onBlockedClick={handleGuestDetailsClick}
            asDiv
          >
            {company.coverUrl && (
              <img
                src={company.coverUrl}
                alt={`${company.name}, Coimbatore`}
                loading="lazy"
              />
            )}
          </CompanyDetailTrigger>

          {coverStatusBadge}

          <button
            type="button"
            className={`fav-icon-btn company-cover-fav-btn ${fav ? 'active' : ''}`}
            onClick={handleToggleFav}
            aria-label={fav ? `Remove ${company.name} from favourites` : `Save ${company.name} to favourites`}
            title={fav ? 'Remove from Favourites' : 'Save to Favourites'}
          >
            <Heart size={14} fill={fav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="company-card-body">
          <CompanyDetailTrigger
            canOpen={canOpenDetails}
            to={`/company/${company.slug}`}
            className="company-title-link"
            onBlockedClick={handleGuestDetailsClick}
            asDiv
          >
            {company.name}
          </CompanyDetailTrigger>

          <div className="sg-meta-line text-xs">
            {typeof company.rating === 'number' && (
              <span className="d-inline-flex align-items-center gap-1 fw-700 flex-shrink-0" style={{ color: 'var(--color-text-primary)' }}>
                <Star size={12} fill="currentColor" style={{ color: 'var(--color-accent-hover)' }} aria-hidden="true" />
                <span>{company.rating.toFixed(1)}</span>
                {company.reviewCount > 0 && (
                  <span className="text-muted fw-normal">({company.reviewCount})</span>
                )}
              </span>
            )}

            <span className="text-muted d-inline-flex align-items-center gap-1 min-w-0 text-truncate">
              <MapPin size={11} className="text-primary flex-shrink-0" aria-hidden="true" />
              <span className="text-truncate">{locationText}</span>
            </span>
          </div>

          {pillTags.length > 0 && (
            <div className="d-flex align-items-center gap-1 flex-wrap">
              {pillTags.map((tag) => (
                <span key={tag} className="sg-tag-pill">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="sg-utility-row">
            {maskedPhone ? (
              <span className="d-inline-flex align-items-center gap-1 text-xs fw-600 text-dark">
                <Phone size={11} className="text-primary" aria-hidden="true" />
                <span>{maskedPhone}</span>
              </span>
            ) : (
              <span className="text-xs text-muted">{company.businessType}</span>
            )}
            <div className="d-inline-flex align-items-center gap-1 ms-auto">
              <button
                type="button"
                className="btn btn-enquiry-soft sg-micro-pill"
                onClick={() => onEnquiryClick && onEnquiryClick(company)}
                title={`Enquire with ${company.name}`}
              >
                <MessageSquare size={11} aria-hidden="true" />
                <span>Enquire</span>
              </button>
            </div>
          </div>

          <div className="sg-actions-wrap">
            <div className="sg-action-row">
              <button
                type="button"
                className="btn btn-primary btn-sm rounded-pill"
                onClick={handleCallAction}
                title={`Call ${company.name}`}
              >
                <Phone size={13} aria-hidden="true" />
                <span>Call</span>
              </button>
              <CompanyDetailTrigger
                canOpen={canOpenDetails}
                to={`/company/${company.slug}`}
                className="btn btn-outline btn-sm rounded-pill sg-details-btn"
                onBlockedClick={handleGuestDetailsClick}
              >
                View Details
              </CompanyDetailTrigger>
            </div>
          </div>
        </div>
      </article>
      {fallbackAuthModal}
      </>
    );
  }

  // Horizontal List Card & Home Grid Card
  const isList = variant === 'list';

  return (
    <>
    <article
      className={`card card-hover company-card ${isList ? 'company-card-list' : ''} ${cardSurfaceClass}`}
    >
      <div
        className={`company-card-cover-wrap ${isList ? 'company-card-thumb-side' : ''}`}
      >
        <CompanyDetailTrigger
          canOpen={canOpenDetails}
          to={`/company/${company.slug}`}
          className="company-card-cover img-hover-zoom d-block"
          onBlockedClick={handleGuestDetailsClick}
          asDiv
        >
          {company.coverUrl && (
            <img
              src={company.coverUrl}
              alt={`${company.name}, Coimbatore`}
              loading="lazy"
            />
          )}
        </CompanyDetailTrigger>

        {primaryCat && (
          <span className="company-cover-cat-pill">{primaryCat}</span>
        )}

        <button
          type="button"
          className={`fav-icon-btn company-cover-fav-btn ${fav ? 'active' : ''}`}
          onClick={handleToggleFav}
          aria-label={fav ? `Remove ${company.name} from favourites` : `Save ${company.name} to favourites`}
          title={fav ? 'Remove from Favourites' : 'Save to Favourites'}
        >
          <Heart size={15} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="company-card-body">
        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2 text-xs">
            {typeof company.rating === 'number' ? (
              <span className={isList ? 'rating-badge-solid' : 'company-rating-pill'}>
                <span>{company.rating.toFixed(1)}</span>
                <Star size={11} fill="currentColor" aria-hidden="true" />
                {!isList && company.reviewCount > 0 && (
                  <span className="text-muted fw-normal">({company.reviewCount})</span>
                )}
              </span>
            ) : (
              <span className="badge badge-neutral">{company.businessType}</span>
            )}
            {isList && company.reviewCount > 0 && (
              <span className="text-xs text-muted">{company.reviewCount} reviews</span>
            )}
          </div>

          <div className="d-flex align-items-center gap-1 flex-wrap">
            {isPlanActive && <PaidPlanBadge paymentPlan={company.paymentPlan} />}
            {company.isVerified && <VerifiedBadge />}
          </div>
        </div>

        <div>
          <CompanyDetailTrigger
            canOpen={canOpenDetails}
            to={`/company/${company.slug}`}
            className="company-title-link"
            onBlockedClick={handleGuestDetailsClick}
            asDiv
          >
            {company.name}
          </CompanyDetailTrigger>
          <div className="text-xs text-muted d-flex align-items-center gap-1">
            <MapPin size={13} className="text-primary flex-shrink-0" aria-hidden="true" />
            <span className="text-truncate">{locationText}</span>
          </div>
        </div>

        {company.shortProfile && (
          <p className="company-desc company-desc-clamp">{company.shortProfile}</p>
        )}

        <div className="company-meta-row">
          {maskedPhone && (
            <span className="flex-center fw-600" style={{ color: 'var(--color-text-primary)' }}>
              <Phone size={12} style={{ color: 'var(--color-primary)' }} />
              {maskedPhone}
            </span>
          )}
        </div>

        {company._aiMatch?.matchReasons?.length > 0 && (
          <div className="d-flex flex-wrap align-items-center gap-1">
            {company._aiMatch.matchReasons.slice(0, 2).map((reason) => (
              <span key={reason} className="ai-reason-chip">
                <Tag size={10} />
                {reason}
              </span>
            ))}
          </div>
        )}

        <div className="company-card-footer">
          <div className="d-flex gap-2 flex-wrap ms-auto">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleCallAction}
            >
              <Phone size={13} />
              Call Now
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onEnquiryClick && onEnquiryClick(company)}
            >
              <Send size={13} />
              Enquire
            </button>

            {isList && (
              <CompanyDetailTrigger
                canOpen={canOpenDetails}
                to={`/company/${company.slug}`}
                className="btn btn-outline btn-sm"
                onBlockedClick={handleGuestDetailsClick}
              >
                View Details
              </CompanyDetailTrigger>
            )}
          </div>
        </div>
      </div>
    </article>
    {fallbackAuthModal}
    </>
  );
}
