import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Crown, Lock, Phone } from 'lucide-react';
import { resolveEffectiveTier, TIER_LIMITS } from '../../../utils/tierLimitsHelper';
import { USER_ROLES } from '../../../utils/constants';
import { Modal } from './Modal';

export function UpgradePlanModal({
  isOpen,
  onClose,
  company,
  featureName = 'This Section',
  requiredTier = 'Silver, Platinum or Gold',
  user
}) {
  if (!isOpen) return null;

  const activeTier = company ? resolveEffectiveTier(company) : 'free';
  const currentTierLabel = TIER_LIMITS[activeTier]?.label || 'Standard';
  const isStaffOrAdmin =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.STAFF;
  const isOwner = Boolean(user && company?.ownerId && company.ownerId === user.id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Upgrade Required — ${featureName}`}
      maxWidth={540}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.8rem',
            padding: '0.9rem 1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-primary-tint)',
            border: '1px solid rgba(0, 74, 173, 0.2)'
          }}
        >
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary-dark)',
              color: 'var(--color-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Lock size={18} aria-hidden="true" />
          </span>
          <div>
            <div className="fw-700 text-sm text-dark">
              Locked on Current {currentTierLabel} Tier
            </div>
            <div className="text-xs text-secondary mt-1" style={{ lineHeight: 1.55 }}>
              <strong>{featureName}</strong> requires an upgrade to{' '}
              <strong>{requiredTier}</strong>. Please upgrade this listing&apos;s plan to unlock full
              business details for directory visitors.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div className="text-xs fw-700 text-uppercase text-muted">
            Plan Access Summary
          </div>

          <div className="p-2 px-3 rounded border" style={{ backgroundColor: '#FEFCE8', borderColor: '#FDE047' }}>
            <div className="d-flex align-items-center justify-content-between">
              <span className="fw-700 text-sm text-dark d-inline-flex align-items-center gap-1">
                <Crown size={14} className="text-warning" /> Gold (#1 Priority)
              </span>
              <span className="badge badge-verified">All Details Unlocked</span>
            </div>
            <div className="text-xs text-secondary mt-1">
              Complete products catalog, full gallery, certifications, all branches with map, website &amp; email, WhatsApp, and all keyword tiers.
            </div>
          </div>

          <div className="p-2 px-3 rounded border" style={{ backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }}>
            <div className="fw-700 text-sm text-dark">Platinum (#2 Priority)</div>
            <div className="text-xs text-secondary mt-1">
              Up to 6 products, 4 gallery photos, primary branch interactive map, cover banner, website URL, WhatsApp, and 2 keyword tiers (email, certifications &amp; multi-branch locked for Gold).
            </div>
          </div>

          <div className="p-2 px-3 rounded border" style={{ backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' }}>
            <div className="fw-700 text-sm text-dark">Silver (#3 Priority)</div>
            <div className="text-xs text-secondary mt-1">
              Up to 3 products, 2 gallery photos, primary branch address, cover banner, WhatsApp chat, and primary keywords.
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 text-xs text-muted pt-1">
            <CheckCircle2 size={13} className="text-primary flex-shrink-0" />
            <span>
              Standard listings keep Phone Number, Company Overview, Contact Person, Office Timings, and Branch Address unlocked.
            </span>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-end gap-2 pt-2 border-top">
          {isStaffOrAdmin && (
            <Link to="/admin" className="btn btn-primary btn-sm" onClick={onClose}>
              Upgrade in Admin Panel
            </Link>
          )}
          {isOwner && (
            <Link to="/business-dashboard" className="btn btn-primary btn-sm" onClick={onClose}>
              Open Business Dashboard
            </Link>
          )}
          <a href="tel:+919688055274" className="btn btn-outline btn-sm">
            <Phone size={13} aria-hidden="true" />
            Call 9688055274 to Upgrade
          </a>
          <Link to="/contact" className="btn btn-primary btn-sm" onClick={onClose}>
            Request Tier Upgrade
          </Link>
        </div>
      </div>
    </Modal>
  );
}
