import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, HeartHandshake, ShieldCheck, Smartphone, Target, TrendingUp } from 'lucide-react';
import industryManufacturingImg from '../../../assets/images/industry-manufacturing.jpg';
import industryTextilesImg from '../../../assets/images/industry-textiles.jpg';
import { useSEO } from '../../../hooks/useSEO';
import { COIMBATORE_AREAS } from '../../../utils/constants';

export function AboutPage() {
  useSEO(
    "About Us — Kovai Growth",
    "Kovai Growth is Coimbatore District's dedicated Online Business Directory and Local Search Engine for B2B and B2C discovery."
  );

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-12 col-lg-7">
              <h1 className="page-title mb-3">
                Kovai Growth &ndash; Coimbatore&apos;s Online Business Directory &amp; Local Search Engine
              </h1>
              <p className="page-lead mb-4">
                Kovai Growth is a dedicated Local Search Engine and Online Business Directory for Coimbatore District, catering to both B2B (Business-to-Business) and B2C (Business-to-Consumer) requirements.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/search" className="btn btn-primary">Explore Businesses</Link>
                <Link to="/register-business" className="btn btn-outline">List Your Business</Link>
              </div>
            </div>
            <div className="col-12 col-lg-5">
              <div
                className="overflow-hidden border"
                style={{ aspectRatio: '4 / 3', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-lg)' }}
              >
                <img
                  src={industryManufacturingImg}
                  alt="Coimbatore engineering and industrial businesses represented on Kovai Growth"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-bottom" style={{ padding: '2.25rem 0' }}>
        <div className="container">
          <div className="row g-3 g-md-4">
            <div className="col-6 col-lg-3">
              <div className="corp-stat-box">
                <div className="corp-stat-num">B2B &amp; B2C</div>
                <div className="small text-muted fw-600 mt-1">Directory Coverage</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="corp-stat-box">
                <div className="corp-stat-num">{COIMBATORE_AREAS.length}</div>
                <div className="small text-muted fw-600 mt-1">Coimbatore Commercial Hubs</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="corp-stat-box">
                <div className="corp-stat-num">100%</div>
                <div className="small text-muted fw-600 mt-1">Coimbatore District Focus</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="corp-stat-box">
                <div className="corp-stat-num">Free</div>
                <div className="small text-muted fw-600 mt-1">Standard Business Listing</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ backgroundColor: 'var(--color-bg-page)' }}>
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-md-6">
              <article className="kg-card p-4 p-md-5 h-100">
                <div className="feature-icon-box" aria-hidden="true">
                  <Target size={24} />
                </div>
                <h2 className="h4 fw-bold mb-3">Our Mission</h2>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.72 }}>
                  &ldquo;To connect businesses and customers through a smart, reliable digital platform, helping manufacturers, suppliers, dealers, shops, and service providers grow while making it easier for people to discover trusted products and services.&rdquo;
                </p>
              </article>
            </div>
            <div className="col-12 col-md-6">
              <article className="kg-card p-4 p-md-5 h-100">
                <div className="feature-icon-box" aria-hidden="true">
                  <Eye size={24} />
                </div>
                <h2 className="h4 fw-bold mb-3">Our Vision</h2>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.72 }}>
                  &ldquo;To become India&apos;s most trusted B2B and B2C business discovery platform, connecting businesses and consumers across cities through technology, trust, and innovation.&rdquo;
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white border-top border-bottom">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-5">
              <div className="overflow-hidden border" style={{ aspectRatio: '4 / 3', borderRadius: 'var(--radius-xl)' }}>
                <img src={industryTextilesImg} alt="Coimbatore textile business floor" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
            <div className="col-12 col-lg-7">
              <h2 className="section-title mb-3">About Us</h2>
              <p className="text-secondary mb-3" style={{ lineHeight: 1.72 }}>
                Our platform aims to bring together businesses of all sizes, from large-scale industries to small businesses and individual entrepreneurs, under one digital platform.
              </p>
              <p className="text-secondary mb-3" style={{ lineHeight: 1.72 }}>
                We provide visibility and business opportunities for a wide range of business entities, including Manufacturers, Traders, Suppliers, Dealers, Wholesalers, Distributors, Retailers, and Service Providers, covering almost every industry and business category.
              </p>
              <p className="text-secondary mb-3" style={{ lineHeight: 1.72 }}>
                From small products to large-scale industrial requirements, from everyday consumer needs to specialised business solutions, Kovai Growth helps buyers and sellers connect, discover opportunities, and grow together.
              </p>
              <p className="text-secondary mb-3" style={{ lineHeight: 1.72 }}>
                <strong>Our Mission:</strong> To connect every business in Coimbatore District with potential customers and business opportunities through a simple, accessible, and effective online platform.
              </p>
              <p className="fw-bold text-primary mb-2" style={{ fontSize: '1.05rem', lineHeight: 1.6 }}>
                Kovai Growth &ndash; Connecting Businesses, Creating Opportunities, Growing Together!
              </p>
              <div
                lang="ta"
                className="mb-4 px-3 py-2"
                style={{
                  backgroundColor: 'var(--color-primary-tint)',
                  border: '1px solid rgba(15, 76, 129, 0.16)',
                  borderRadius: 10,
                  color: 'var(--color-primary-dark)',
                  fontFamily: "'Noto Sans Tamil', var(--font-body)",
                  fontWeight: 600,
                  fontSize: '0.98rem',
                  lineHeight: 1.6
                }}
              >
                கோவை வளர்ச்சி — தொழில்களை இணைப்போம், வாய்ப்புகளை உருவாக்குவோம், ஒன்றாக வளர்வோம்!
              </div>
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <div className="d-flex gap-2 align-items-start small fw-600">
                    <CheckCircle2 size={16} color="var(--color-primary)" className="mt-1 flex-shrink-0" />
                    <span>Manufacturers, Traders, Suppliers &amp; Dealers</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="d-flex gap-2 align-items-start small fw-600">
                    <CheckCircle2 size={16} color="var(--color-primary)" className="mt-1 flex-shrink-0" />
                    <span>Wholesalers, Distributors, Retailers &amp; Services</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="d-flex gap-2 align-items-start small fw-600">
                    <CheckCircle2 size={16} color="var(--color-primary)" className="mt-1 flex-shrink-0" />
                    <span>Product catalogs, office timings &amp; certifications</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="d-flex gap-2 align-items-start small fw-600">
                    <CheckCircle2 size={16} color="var(--color-primary)" className="mt-1 flex-shrink-0" />
                    <span>Dedicated owner dashboard &amp; enquiry tracking</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ backgroundColor: 'var(--color-bg-page)' }}>
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <h2 className="section-title mb-2">Directory Values</h2>
            <p className="section-subtitle mx-auto mb-0">
              Clear standards guiding every business listing, moderation check, and search experience.
            </p>
          </div>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
            <div className="col">
              <article className="feature-card h-100">
                <div className="feature-icon-box" aria-hidden="true"><ShieldCheck size={22} /></div>
                <h3 className="feature-title">Moderated Quality</h3>
                <p className="feature-text mb-0">Every submission undergoes review before going live across public search.</p>
              </article>
            </div>
            <div className="col">
              <article className="feature-card h-100">
                <div className="feature-icon-box" aria-hidden="true"><HeartHandshake size={22} /></div>
                <h3 className="feature-title">Local Pride</h3>
                <p className="feature-text mb-0">Built specifically around Coimbatore&apos;s industrial corridors, textiles, and local trade.</p>
              </article>
            </div>
            <div className="col">
              <article className="feature-card h-100">
                <div className="feature-icon-box" aria-hidden="true"><Smartphone size={22} /></div>
                <h3 className="feature-title">Accessible Everywhere</h3>
                <p className="feature-text mb-0">Responsive search and business profiles from mobile phones to widescreen displays.</p>
              </article>
            </div>
            <div className="col">
              <article className="feature-card h-100">
                <div className="feature-icon-box" aria-hidden="true"><TrendingUp size={22} /></div>
                <h3 className="feature-title">Shared Growth</h3>
                <p className="feature-text mb-0">Connecting direct buyer enquiries and contact requests back to local owners.</p>
              </article>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
