import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSEO } from '../../../hooks/useSEO';
import { openCookieSettingsModal } from '../../components/common/CookieConsentBanner';

export function CookiePolicyPage() {
  useSEO(
    'Cookie Policy — KovaiGrowth',
    'Cookie and essential browser storage policy for the KovaiGrowth Coimbatore Business Directory.'
  );

  return (
    <div style={{ backgroundColor: 'var(--color-bg-page)' }}>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Cookie Policy</span>
          </nav>
          <h1 className="page-title mb-2">Cookie Policy</h1>
          <p className="page-lead mb-0">
            Last updated: December 2026 | How KovaiGrowth uses essential cookies and browser storage.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row g-4 align-items-start">
            <aside className="col-12 col-lg-3">
              <nav className="kg-card p-3 legal-toc" aria-label="Cookie policy sections">
                <div className="small fw-bold text-uppercase text-muted px-2 mb-2">Contents</div>
                <ul className="d-flex flex-column gap-1">
                  <li><a className="toc-link" href="#what-are-cookies">What Are Cookies?</a></li>
                  <li><a className="toc-link" href="#storage-used">Essential Storage We Use</a></li>
                  <li><a className="toc-link" href="#no-tracking">Zero Advertising Tracking</a></li>
                  <li><a className="toc-link" href="#third-party-embeds">Third-Party Services</a></li>
                  <li><a className="toc-link" href="#manage-cookies">Managing &amp; Clearing Data</a></li>
                </ul>
              </nav>
            </aside>

            <div className="col-12 col-lg-9">
              <article className="kg-card p-4 p-md-5" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <section id="what-are-cookies">
                  <h2 style={{ fontSize: '1.2rem' }}>1. What Are Cookies &amp; Browser Storage?</h2>
                  <p className="text-sm mb-0" style={{ lineHeight: 1.72 }}>
                    Cookies and browser storage entries (such as <code>localStorage</code> and session tokens) are small files stored on your device when you browse websites. They keep you signed in securely and preserve essential interface choices during your session on KovaiGrowth.
                  </p>
                </section>

                <section id="storage-used" className="pt-3 border-top">
                  <h2 style={{ fontSize: '1.2rem' }}>2. Essential Cookies &amp; Browser Storage We Use</h2>
                  <p className="text-sm mb-3" style={{ lineHeight: 1.72 }}>
                    KovaiGrowth stores only the minimum technical tokens required to authenticate your session and deliver directory functionality:
                  </p>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Storage Item</th>
                          <th>Purpose</th>
                          <th>Provider</th>
                          <th>Category</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><code>sb-*-auth-token</code></td>
                          <td>Maintains your authenticated login session safely across page refreshes after Google Sign-In or account login.</td>
                          <td>Supabase Auth</td>
                          <td>Strictly Necessary</td>
                        </tr>
                        <tr>
                          <td>OAuth PKCE State</td>
                          <td>Protects the Google Sign-In redirect flow from cross-site request tampering.</td>
                          <td>Supabase Auth &amp; Google OAuth</td>
                          <td>Strictly Necessary</td>
                        </tr>
                        <tr>
                          <td><code>kovaigrowth_cookie_consent_v1</code></td>
                          <td>First-party browser cookie (180 days) storing your Cookie Settings choice (Accept All, Reject All, or custom preferences).</td>
                          <td>KovaiGrowth App</td>
                          <td>Strictly Necessary</td>
                        </tr>
                        <tr>
                          <td>Session Preferences</td>
                          <td>Preserves search mode tabs and temporary UI state during active navigation.</td>
                          <td>KovaiGrowth App</td>
                          <td>Functional</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <section id="no-tracking" className="pt-3 border-top">
                  <h2 style={{ fontSize: '1.2rem' }}>3. Zero Advertising Pixels or Behavioral Tracking</h2>
                  <p className="text-sm mb-0" style={{ lineHeight: 1.72 }}>
                    KovaiGrowth does <strong>not</strong> place third-party retargeting pixels, behavioral advertising cookies, or cross-site ad trackers on your browser. Directory click logs (Call Now / WhatsApp counters) record business engagement only server-side in Supabase for authenticated sessions and do not track you across external websites.
                  </p>
                </section>

                <section id="third-party-embeds" className="pt-3 border-top">
                  <h2 style={{ fontSize: '1.2rem' }}>4. Third-Party Embeds &amp; Infrastructure</h2>
                  <p className="text-sm mb-0" style={{ lineHeight: 1.72 }}>
                    When you open a business profile featuring an interactive Google Maps branch embed or sign in with Google OAuth, Google may set standard security or service cookies according to Google&apos;s own privacy policy. Font stylesheets loaded via Google Fonts do not create tracking profiles.
                  </p>
                </section>

                <section id="manage-cookies" className="pt-3 border-top">
                  <h2 style={{ fontSize: '1.2rem' }}>5. How to Manage or Clear Stored Data</h2>
                  <p className="text-sm mb-3" style={{ lineHeight: 1.72 }}>
                    You can update your optional analytics and partner consent preferences at any time using Cookie Settings below, or clear session entries by clicking <strong>Sign Out</strong> and clearing site storage in your browser&apos;s Privacy &amp; Security settings.
                  </p>
                  <div className="mb-3">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={openCookieSettingsModal}
                    >
                      Open Cookie Settings
                    </button>
                  </div>
                  <p className="text-sm mb-0" style={{ lineHeight: 1.72 }}>
                    For full details on personal data handling, deletion rights, and 72-hour breach reporting, see our{' '}
                    <Link to="/privacy-policy">Privacy Policy</Link> and{' '}
                    <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>, or contact our Coimbatore team at{' '}
                    <a href="tel:+919688055274">9688055274</a> / <a href="tel:+919994792502">9994792502</a>{' '}
                    (195A Siva Sakthi Nagar, Ganapathy, Coimbatore 641006).
                  </p>
                </section>
              </article>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
