import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { USER_ROLES } from '../../../utils/constants';
import { BrandLogo } from '../common/BrandMark';
import { openCookieSettingsModal } from '../common/CookieConsentBanner';
import './Footer.css';

export function Footer() {
  const { user } = useAuth();
  const isStaffOrAdmin =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.STAFF;
  const isOwner = user?.role === USER_ROLES.OWNER;

  return (
    <footer className="site-footer">
      <div className="footer-main-grid">
        <div className="container">
          <div className="row g-4 g-lg-5">
            <div className="col-12 col-md-6 col-lg-3">
              <Link to="/" className="d-inline-flex align-items-center mb-3 text-decoration-none" aria-label="Ko-Y Growth Home">
                <BrandLogo light size="sm" />
              </Link>
              <div className="footer-tagline mb-2">Connecting Businesses, Creating Opportunities, Growing Together!</div>
              <p className="footer-desc mb-3">
                Coimbatore&apos;s Online Business Directory &amp; Local Search Engine connecting B2B and B2C buyers with manufacturers, suppliers, dealers, and service providers.
              </p>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <div className="footer-col-title">Explore</div>
              <ul className="footer-col-list">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/categories">All Categories</Link></li>
                <li><Link to="/search">Explore Businesses</Link></li>
              </ul>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <div className="footer-col-title">Business Owners</div>
              <ul className="footer-col-list">
                <li><Link to="/register-business">List Your Business</Link></li>
                {isOwner && <li><Link to="/business-dashboard">Business Dashboard</Link></li>}
                {isStaffOrAdmin && <li><Link to="/admin">Moderation / Admin</Link></li>}
                <li><Link to="/login">Sign In</Link></li>
                <li><Link to="/register">Create Account</Link></li>
              </ul>
            </div>

            <div className="col-6 col-md-6 col-lg-2">
              <div className="footer-col-title">Company</div>
              <ul className="footer-col-list">
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
                <li><Link to="/search?q=Ganapathy">Ganapathy</Link></li>
                <li><Link to="/search?q=Peelamedu">Peelamedu</Link></li>
              </ul>
            </div>

            <div className="col-6 col-md-6 col-lg-3">
              <div className="footer-col-title">Support</div>
              <ul className="footer-col-list">
                <li>
                  <a href="tel:+919688055274" className="footer-contact-item">
                    <Phone size={14} aria-hidden="true" />
                    <span>9688055274</span>
                  </a>
                </li>
                <li>
                  <a href="tel:+919994792502" className="footer-contact-item">
                    <Phone size={14} aria-hidden="true" />
                    <span>9994792502</span>
                  </a>
                </li>
                <li>
                  <span className="footer-contact-item">
                    <MapPin size={14} aria-hidden="true" />
                    <span>195A Siva Sakthi Nagar, Ganapathy, Coimbatore 641006</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <div>
          &copy; {new Date().getFullYear()} KovaiGrowth Coimbatore Directory. All rights reserved.
        </div>
        <div className="d-flex flex-wrap gap-3">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <span>|</span>
          <Link to="/cookie-policy">Cookie Policy</Link>
          <span>|</span>
          <button
            type="button"
            onClick={openCookieSettingsModal}
            style={{
              background: 'none',
              border: 0,
              padding: 0,
              color: 'inherit',
              font: 'inherit',
              cursor: 'pointer'
            }}
          >
            Cookie Settings
          </button>
          <span>|</span>
          <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
