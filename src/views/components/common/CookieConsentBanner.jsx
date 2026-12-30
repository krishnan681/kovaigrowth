import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { Modal } from '../modals/Modal';
import './CookieConsentBanner.css';

const CONSENT_COOKIE_NAME = 'kovaigrowth_cookie_consent_v1';
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days
const OPEN_SETTINGS_EVENT = 'kg:open-cookie-settings';

export function openCookieSettingsModal() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT));
  }
}

function readSavedConsent() {
  if (typeof document === 'undefined' || typeof document.cookie !== 'string') return null;
  try {
    const prefix = `${CONSENT_COOKIE_NAME}=`;
    const parts = document.cookie.split(';');
    let raw = '';
    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i].trim();
      if (part.startsWith(prefix)) {
        raw = decodeURIComponent(part.slice(prefix.length));
        break;
      }
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.status) return null;
    return {
      status: String(parsed.status),
      essential: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt || ''
    };
  } catch {
    return null;
  }
}

function persistConsent(status, analytics, marketing) {
  const payload = {
    status,
    essential: true,
    analytics: Boolean(analytics),
    marketing: Boolean(marketing),
    updatedAt: new Date().toISOString()
  };
  if (typeof document !== 'undefined') {
    try {
      const isHttps = typeof window !== 'undefined' && window.location?.protocol === 'https:';
      const secureFlag = isHttps ? '; Secure' : '';
      document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(
        JSON.stringify(payload)
      )}; path=/; max-age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
    } catch {
      // Ignore cookie write errors in restricted browsing contexts
    }
  }
  return payload;
}

export function CookieConsentBanner() {
  const [hydrated, setHydrated] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [marketingEnabled, setMarketingEnabled] = useState(false);

  useEffect(() => {
    const existing = readSavedConsent();
    if (existing) {
      setAnalyticsEnabled(existing.analytics);
      setMarketingEnabled(existing.marketing);
      setBannerVisible(false);
    } else {
      setBannerVisible(true);
    }
    setHydrated(true);

    const handleOpenEvent = () => {
      const latest = readSavedConsent();
      if (latest) {
        setAnalyticsEnabled(latest.analytics);
        setMarketingEnabled(latest.marketing);
      }
      setSettingsOpen(true);
    };

    window.addEventListener(OPEN_SETTINGS_EVENT, handleOpenEvent);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, handleOpenEvent);
  }, []);

  const handleAcceptAll = () => {
    persistConsent('accepted', true, true);
    setAnalyticsEnabled(true);
    setMarketingEnabled(true);
    setBannerVisible(false);
    setSettingsOpen(false);
  };

  const handleRejectAll = () => {
    persistConsent('rejected', false, false);
    setAnalyticsEnabled(false);
    setMarketingEnabled(false);
    setBannerVisible(false);
    setSettingsOpen(false);
  };

  const handleSaveCustom = (e) => {
    e.preventDefault();
    persistConsent('custom', analyticsEnabled, marketingEnabled);
    setBannerVisible(false);
    setSettingsOpen(false);
  };

  if (!hydrated) return null;

  return (
    <>
      {bannerVisible && (
        <aside
          className="cookie-consent-bar"
          role="region"
          aria-label="Cookie consent notice"
        >
          <div className="container cookie-consent-inner">
            <p className="cookie-consent-copy mb-0">
              This website uses cookies to enhance user experience and to analyze performance and
              traffic on our website. We also share information about your use of our site with our
              social media, advertising and analytics partners.{' '}
              <Link to="/privacy-policy" className="cookie-consent-notice-link">
                Privacy Notice
              </Link>
            </p>

            <div className="cookie-consent-actions">
              <button
                type="button"
                className="cookie-consent-btn cookie-consent-btn-green"
                onClick={handleAcceptAll}
              >
                Accept All Cookies
              </button>
              <button
                type="button"
                className="cookie-consent-btn cookie-consent-btn-green"
                onClick={handleRejectAll}
              >
                Reject All
              </button>
              <button
                type="button"
                className="cookie-consent-btn cookie-consent-btn-settings"
                onClick={() => setSettingsOpen(true)}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span>Cookie Settings</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      <Modal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Cookie Settings"
        maxWidth={540}
      >
        <form onSubmit={handleSaveCustom} className="cookie-settings-form">
          <p className="text-sm text-secondary mb-3" style={{ lineHeight: 1.6 }}>
            Manage your cookie and browser storage preferences for KovaiGrowth. Strictly necessary
            tokens stay active so authentication and session security continue to work. Review our{' '}
            <Link to="/privacy-policy" onClick={() => setSettingsOpen(false)}>
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link to="/cookie-policy" onClick={() => setSettingsOpen(false)}>
              Cookie Policy
            </Link>
            .
          </p>

          <div className="cookie-pref-list">
            <div className="cookie-pref-item">
              <div className="cookie-pref-meta">
                <div className="cookie-pref-title">Strictly Necessary Cookies</div>
                <div className="cookie-pref-desc">
                  Required for Supabase login sessions, OAuth state security, and storing your
                  cookie choice.
                </div>
              </div>
              <span className="badge badge-verified">Always Active</span>
            </div>

            <label className="cookie-pref-item cookie-pref-toggle-row" htmlFor="cookie-analytics-toggle">
              <div className="cookie-pref-meta">
                <div className="cookie-pref-title">Performance &amp; Analytics Cookies</div>
                <div className="cookie-pref-desc">
                  Helps understand directory traffic, popular search sectors, and page speed.
                </div>
              </div>
              <input
                id="cookie-analytics-toggle"
                type="checkbox"
                className="cookie-switch-input"
                checked={analyticsEnabled}
                onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              />
            </label>

            <label className="cookie-pref-item cookie-pref-toggle-row" htmlFor="cookie-marketing-toggle">
              <div className="cookie-pref-meta">
                <div className="cookie-pref-title">Social Media &amp; Advertising Partners</div>
                <div className="cookie-pref-desc">
                  Optional consent preference for partner promotion and campaign measurement tools.
                </div>
              </div>
              <input
                id="cookie-marketing-toggle"
                type="checkbox"
                className="cookie-switch-input"
                checked={marketingEnabled}
                onChange={(e) => setMarketingEnabled(e.target.checked)}
              />
            </label>
          </div>

          <div className="cookie-modal-footer">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleRejectAll}
            >
              Reject All
            </button>
            <div className="d-flex flex-wrap gap-2">
              <button type="submit" className="btn btn-outline btn-sm">
                Save Preferences
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleAcceptAll}
              >
                Accept All Cookies
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
