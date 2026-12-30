import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  Headphones,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  User,
  X
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { USER_ROLES } from '../../../utils/constants';
import { formatDisplayUserName } from '../../../utils/formatHelper';
import { BrandLogo } from '../common/BrandMark';
import './Header.css';

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Role flags come strictly from profiles.role (never business_type)
  const isStaffOrAdmin =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.STAFF;
  const isOwner = user?.role === USER_ROLES.OWNER;
  const dashboardRoute = isStaffOrAdmin
    ? '/admin'
    : isOwner
    ? '/business-dashboard'
    : '/dashboard';

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="header-top-bar">
        <div className="container header-top-row">
          <div className="header-top-info">
            <span className="header-top-item">
              <MapPin size={13} className="header-top-icon" aria-hidden="true" />
              <span>Coimbatore, Tamil Nadu</span>
            </span>
            <span className="header-top-item hide-xs">
              <Clock size={13} className="header-top-icon" aria-hidden="true" />
              <span>Mon–Sat: 9 AM – 6 PM</span>
            </span>
            <a href="tel:+919047892478" className="header-top-item header-top-phone">
              <Headphones size={13} className="header-top-icon" aria-hidden="true" />
              <span>90478 92478</span>
            </a>
          </div>

          <Link to="/register-business" className="header-top-cta-btn">
            <PlusCircle size={14} aria-hidden="true" />
            <span>List Your Business</span>
          </Link>
        </div>
      </div>

      <div className="container header-main-row">
        <Link to="/" className="brand-logo" aria-label="Ko-Y Growth Home">
          <BrandLogo size="md" />
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/categories" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Categories
          </NavLink>
          <NavLink to="/search" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore Businesses
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Contact
          </NavLink>
          {isOwner && (
            <NavLink to="/business-dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Business Dashboard
            </NavLink>
          )}
          {isStaffOrAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="header-actions">
          {user ? (
            <div className="d-flex align-items-center gap-2 hide-mobile">
              <Link
                to={dashboardRoute}
                className="header-account-pill"
                title={user.fullName || user.email || user.mobile || 'Account'}
              >
                <User size={14} className="text-primary flex-shrink-0" aria-hidden="true" />
                <span className="header-account-name">
                  {formatDisplayUserName(user, 12)}
                </span>
              </Link>
              <button
                type="button"
                className="header-signout-btn"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="header-auth-link hide-mobile">
              <User size={15} />
              <span>Login / Sign Up</span>
            </Link>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={21} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className="mobile-drawer-overlay"
          onClick={() => setMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="flex-between" style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
              <BrandLogo size="sm" />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>

            <NavLink to="/" end className="nav-link" onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/categories" className="nav-link" onClick={() => setMenuOpen(false)}>
              Categories
            </NavLink>
            <NavLink to="/search" className="nav-link" onClick={() => setMenuOpen(false)}>
              Explore Businesses
            </NavLink>
            <NavLink to="/about" className="nav-link" onClick={() => setMenuOpen(false)}>
              About Us
            </NavLink>
            <NavLink to="/contact" className="nav-link" onClick={() => setMenuOpen(false)}>
              Contact
            </NavLink>
            {isOwner && (
              <NavLink to="/business-dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>
                Business Dashboard
              </NavLink>
            )}
            {isStaffOrAdmin && (
              <NavLink to="/admin" className="nav-link" onClick={() => setMenuOpen(false)}>
                Admin
              </NavLink>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '0.5rem 0' }} />

            <Link to="/register-business" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
              <PlusCircle size={16} /> List Your Business
            </Link>

            {user ? (
              <div className="d-flex flex-column gap-2">
                <div
                  className="mobile-drawer-user"
                  title={user.fullName || user.email || user.mobile || 'Account'}
                >
                  <User size={14} className="text-primary flex-shrink-0" aria-hidden="true" />
                  <span className="mobile-drawer-user-name">
                    {formatDisplayUserName(user, 18)}
                  </span>
                </div>
                <Link to={dashboardRoute} className="btn btn-outline" onClick={() => setMenuOpen(false)}>
                  My Profile
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: 'var(--color-danger)', borderColor: 'rgba(185, 28, 28, 0.28)' }}
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                    navigate('/');
                  }}
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                <Link to="/login" className="btn btn-outline" onClick={() => setMenuOpen(false)}>
                  Login / Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
