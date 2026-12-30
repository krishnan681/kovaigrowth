import React from 'react';
import { Crown, Lock } from 'lucide-react';
import './LockedFeatureSection.css';

export function LockedFeatureSection({
  title,
  subtitle = 'Upgrade your listing tier to unlock this showcase section.',
  requiredTier = 'Silver, Platinum or Gold',
  onUpgradeClick,
  children,
  minHeight = 170
}) {
  return (
    <button
      type="button"
      className="kg-locked-shell"
      style={{ minHeight }}
      onClick={() => onUpgradeClick && onUpgradeClick(title, requiredTier)}
      aria-label={`${title} — Locked. Tap to view upgrade options for ${requiredTier}`}
    >
      <div className="kg-locked-blur-layer" aria-hidden="true">
        {children}
      </div>

      <div className="kg-locked-center-scrim">
        <span className="kg-locked-icon-circle" aria-hidden="true">
          <Lock size={22} />
        </span>
        <span className="kg-locked-title">{title}</span>
        <span className="kg-locked-subtitle">{subtitle}</span>
        <span className="kg-locked-cta-pill">
          <Crown size={13} aria-hidden="true" />
          <span>{`Upgrade to ${requiredTier}`}</span>
        </span>
      </div>
    </button>
  );
}

export function LockedInlineValue({
  placeholder = 'https://www.business-domain.in',
  label,
  requiredTier = 'Platinum or Gold',
  onUpgradeClick
}) {
  return (
    <button
      type="button"
      className="kg-locked-inline-btn"
      onClick={() => onUpgradeClick && onUpgradeClick(label, requiredTier)}
      title={`Upgrade to ${requiredTier} to unlock ${label}`}
    >
      <span className="kg-locked-inline-blur" aria-hidden="true">
        {placeholder}
      </span>
      <span className="kg-locked-inline-badge">
        <Lock size={12} aria-hidden="true" />
        <span>Upgrade to unlock {label}</span>
      </span>
    </button>
  );
}
