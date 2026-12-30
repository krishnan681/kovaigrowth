import React from 'react';
import { CheckCircle2, Crown, ShieldCheck, Star, TrendingUp } from 'lucide-react';
import { PAYMENT_PLANS } from '../../../utils/constants';

export function PaidPlanBadge({ paymentPlan }) {
  const plan = PAYMENT_PLANS[paymentPlan];
  if (!plan || paymentPlan === 'free') return null;

  const palette = {
    platinum: { bg: '#DBEAFE', color: '#1E3A8A', border: 'rgba(29, 78, 216, 0.45)' },
    gold: { bg: '#FDE68A', color: '#78350F', border: 'rgba(180, 83, 9, 0.45)' },
    silver: { bg: '#CBD5E1', color: '#1E293B', border: 'rgba(71, 85, 105, 0.45)' }
  };
  const style = palette[paymentPlan] || palette.silver;

  return (
    <span
      className="badge"
      title={`${plan.label} Tier Listing`}
      style={{
        backgroundColor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`
      }}
    >
      <Crown size={12} aria-hidden="true" />
      {plan.label}
    </span>
  );
}

export function AILeadBadge({ priority, score }) {
  const isHigh = priority === 'High Intent';
  const isMedium = priority === 'Medium Intent';
  return (
    <span
      className="badge"
      title={`AI Lead Priority Score: ${score}/100`}
      style={{
        backgroundColor: isHigh ? '#EAF2FF' : isMedium ? '#FEF8E7' : '#ECF1F7',
        color: isHigh ? '#004AAD' : isMedium ? '#B45309' : '#475569',
        border: `1px solid ${
          isHigh ? 'rgba(0, 74, 173, 0.3)' : isMedium ? 'rgba(180, 83, 9, 0.3)' : '#CBD5E1'
        }`
      }}
    >
      <TrendingUp size={11} aria-hidden="true" />
      {priority} ({score})
    </span>
  );
}

export function VerifiedBadge({ size = 'sm' }) {
  return (
    <span className="badge badge-verified" title="Verified Business Profile">
      <CheckCircle2 size={size === 'sm' ? 13 : 15} aria-hidden="true" />
      Verified
    </span>
  );
}

export function TrustedBadge({ size = 'sm' }) {
  return (
    <span
      className="badge"
      title="Trusted Directory Listing"
      style={{
        backgroundColor: '#EAF2FF',
        color: '#002C6D',
        border: '1px solid rgba(0, 74, 173, 0.25)'
      }}
    >
      <ShieldCheck size={size === 'sm' ? 13 : 15} aria-hidden="true" />
      Trusted
    </span>
  );
}

export function FeaturedBadge() {
  return (
    <span className="badge badge-featured" title="Featured Listing">
      <Star size={12} fill="currentColor" aria-hidden="true" />
      Featured
    </span>
  );
}

export function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();
  const map = {
    approved: { cls: 'badge-verified', label: 'Approved' },
    pending: { cls: 'badge-warning', label: 'Pending Approval' },
    rejected: { cls: 'badge-danger', label: 'Rejected' },
    suspended: { cls: 'badge-danger', label: 'Suspended' },
    new: { cls: 'badge-primary', label: 'New' },
    contacted: { cls: 'badge-warning', label: 'Contacted' },
    in_progress: { cls: 'badge-primary', label: 'In Progress' },
    closed: { cls: 'badge-neutral', label: 'Closed' },
    active: { cls: 'badge-verified', label: 'Active' },
    inactive: { cls: 'badge-neutral', label: 'Inactive' }
  };

  const info = map[normalized] || { cls: 'badge-neutral', label: status || 'Unknown' };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}
