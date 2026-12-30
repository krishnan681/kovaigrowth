import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Phone } from 'lucide-react';
import { resolveEffectiveTier } from '../../../utils/tierLimitsHelper';
import './ProfileCompletenessBar.css';

export function ProfileCompletenessBar({
  progress,
  company,
  title = 'Profile Completion Progress',
  subtitle = '',
  completeNote = 'All profile details are complete.',
  canEditOwner = false,
  canEditAdmin = false,
  onSelectTab
}) {
  if (!progress) return null;

  const { percent, completedCount, totalCount, missingItems = [] } = progress;
  const activeTier = company ? resolveEffectiveTier(company) : null;

  const defaultSub = company
    ? `${completedCount} of ${totalCount} profile sections filled${
        percent < 100 && activeTier !== 'gold'
          ? ' — Complete all details and upgrade your tier to display everything publicly.'
          : percent < 100
          ? ' — Add missing business photos, products, and certifications.'
          : ' — All core company details and media are filled.'
      }`
    : `${completedCount} of ${totalCount} profile details filled${
        percent < 100
          ? ' — Add any missing details to complete your profile.'
          : ' — Your profile details are up to date.'
      }`;

  const statusTone =
    percent >= 80
      ? { label: percent === 100 ? 'Complete Profile' : 'Nearly Complete', color: '#16A34A', badgeClass: 'badge-verified' }
      : percent >= 40
      ? { label: 'In Progress', color: '#004AAD', badgeClass: 'badge-primary' }
      : { label: 'Profile Incomplete', color: '#D97706', badgeClass: 'badge-warning' };

  return (
    <section
      className="kg-progress-card"
      aria-label={title}
    >
      <div className="kg-progress-header">
        <div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="kg-progress-title">{title}</span>
            <span className={`badge ${statusTone.badgeClass}`}>{statusTone.label}</span>
          </div>
          <p className="kg-progress-sub mb-0">
            {subtitle || defaultSub}
          </p>
        </div>

        <div className="kg-progress-percent" style={{ color: statusTone.color }}>
          {percent}%
        </div>
      </div>

      <div
        className="kg-progress-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${title} ${percent}% complete`}
      >
        <div
          className="kg-progress-fill"
          style={{
            width: `${Math.max(4, percent)}%`,
            backgroundColor: statusTone.color
          }}
        />
      </div>

      {missingItems.length > 0 ? (
        <div className="kg-progress-missing-row">
          <span className="text-xs fw-600 text-muted">Missing:</span>
          {missingItems.slice(0, 6).map((item) =>
            onSelectTab ? (
              <button
                key={item.key}
                type="button"
                className="kg-progress-missing-chip kg-progress-missing-btn"
                onClick={() => onSelectTab(item.tab)}
              >
                + Add {item.label}
              </button>
            ) : (
              <span key={item.key} className="kg-progress-missing-chip">
                {item.label}
              </span>
            )
          )}
          {missingItems.length > 6 && (
            <span className="text-xs text-muted">+{missingItems.length - 6} more</span>
          )}

          {!onSelectTab && (canEditOwner || canEditAdmin) && (
            <Link
              to={canEditAdmin ? '/admin' : '/business-dashboard'}
              className="btn btn-outline-primary btn-sm ms-auto"
            >
              {canEditAdmin ? 'Edit in Admin' : 'Complete in Dashboard'}
            </Link>
          )}
          {!onSelectTab && !canEditOwner && !canEditAdmin && company && (
            <a href="tel:+919688055274" className="text-xs fw-600 text-primary ms-auto d-inline-flex align-items-center gap-1">
              <Phone size={12} aria-hidden="true" />
              <span>Owner support: 9688055274</span>
            </a>
          )}
        </div>
      ) : (
        <div className="d-flex align-items-center gap-1 text-xs fw-600 text-success mt-2">
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>{completeNote}</span>
        </div>
      )}
    </section>
  );
}
