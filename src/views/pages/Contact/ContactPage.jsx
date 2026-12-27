import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ExternalLink, MapPin, Phone, Send } from 'lucide-react';
import { useSEO } from '../../../hooks/useSEO';
import { useToast } from '../../../hooks/useToast';
import { isValidEmail, isValidPhone } from '../../../utils/validationHelper';

const OFFICE_ADDRESS = '195A Siva Sakthi Nagar, Ganapathy, Coimbatore 641006';
const OFFICE_MAP_QUERY = encodeURIComponent(OFFICE_ADDRESS);
const OFFICE_MAP_EMBED_URL = `https://maps.google.com/maps?q=${OFFICE_MAP_QUERY}&z=15&output=embed`;
const OFFICE_MAP_LINK_URL = `https://www.google.com/maps/search/?api=1&query=${OFFICE_MAP_QUERY}`;

export function ContactPage() {
  useSEO('Contact Us — Kovai Growth', 'Contact Kovai Growth in Ganapathy, Coimbatore for directory support and listing enquiries.');
  const { showToast } = useToast();

  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    const err = {};
    if (!form.name.trim()) err.name = 'Name is required.';
    if (!isValidEmail(form.email)) err.email = 'Valid email is required.';
    if (!isValidPhone(form.phone)) err.phone = 'Valid 10-digit phone number is required.';
    if (!form.subject.trim()) err.subject = 'Subject is required.';
    if (!form.message.trim() || form.message.length < 10) err.message = 'Message must be at least 10 characters.';
    if (!consentAccepted) err.consent = 'Please confirm consent to process your support or privacy request.';

    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }

    setSubmitting(true);
    setSubmitted(true);
    setSubmitting(false);
    showToast({
      type: 'success',
      title: 'Request Recorded',
      message: 'Support message acknowledged. For immediate help, call 9688055274 or 9994792502.'
    });
  };

  return (
    <div style={{ backgroundColor: 'var(--color-bg-page)' }}>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-title mb-2">Contact Kovai Growth</h1>
          <p className="page-lead mb-0">
            Reach out regarding Coimbatore directory listings, verification, or data access and deletion requests.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row g-3 g-md-4 mb-5">
            <div className="col-12 col-md-4">
              <div className="kg-card p-4 h-100">
                <div className="feature-icon-box mb-3" aria-hidden="true"><Phone size={22} /></div>
                <h2 className="h6 fw-bold mb-1">Primary Contact</h2>
                <p className="small text-muted mb-2">Speak directly with our Coimbatore directory team.</p>
                <a href="tel:+919688055274" className="fw-700 text-primary d-inline-block">
                  9688055274
                </a>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="kg-card p-4 h-100">
                <div className="feature-icon-box mb-3" aria-hidden="true"><Phone size={22} /></div>
                <h2 className="h6 fw-bold mb-1">Alternate Contact</h2>
                <p className="small text-muted mb-2">Business listing support and onboarding desk.</p>
                <a href="tel:+919994792502" className="fw-700 text-primary d-inline-block">
                  9994792502
                </a>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="kg-card p-4 h-100">
                <div className="feature-icon-box mb-3" aria-hidden="true"><MapPin size={22} /></div>
                <h2 className="h6 fw-bold mb-1">Office Address</h2>
                <p className="small text-muted mb-2">{OFFICE_ADDRESS}</p>
                <div className="small fw-600 text-primary">Ganapathy, Coimbatore &ndash; 641006</div>
              </div>
            </div>
          </div>

          <div className="row g-4 align-items-stretch">
            <div className="col-12 col-lg-7">
              <div className="kg-card p-4 p-md-5 h-100">
                <h2 className="h4 fw-bold mb-1">Send Us a Message</h2>
                <p className="small text-muted mb-4">
                  Submit support questions, listing updates, or personal data correction/deletion requests below.
                </p>

                {submitted ? (
                  <div style={{ padding: '2rem 0', textAlign: 'center' }}>
                    <CheckCircle2 size={46} color="var(--color-success)" style={{ margin: '0 auto 0.75rem' }} />
                    <h3>Thank You for Reaching Out</h3>
                    <p className="text-sm text-muted">
                      Your request has been acknowledged in this session. You can also call us directly at 9688055274 or 9994792502.
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setSubmitted(false);
                        setConsentAccepted(false);
                        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
                      }}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                      <label className="form-label" htmlFor="ct-name">Full Name</label>
                      <input
                        id="ct-name"
                        type="text"
                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                        value={form.name}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, name: e.target.value }));
                          setErrors((er) => ({ ...er, name: '' }));
                        }}
                      />
                      {errors.name && <div className="form-error">{errors.name}</div>}
                    </div>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label" htmlFor="ct-email">Email</label>
                        <input
                          id="ct-email"
                          type="email"
                          className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                          value={form.email}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, email: e.target.value }));
                            setErrors((er) => ({ ...er, email: '' }));
                          }}
                        />
                        {errors.email && <div className="form-error">{errors.email}</div>}
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="ct-phone">Phone</label>
                        <input
                          id="ct-phone"
                          type="tel"
                          className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                          value={form.phone}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, phone: e.target.value }));
                            setErrors((er) => ({ ...er, phone: '' }));
                          }}
                        />
                        {errors.phone && <div className="form-error">{errors.phone}</div>}
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="ct-subj">Subject</label>
                      <input
                        id="ct-subj"
                        type="text"
                        className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                        value={form.subject}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, subject: e.target.value }));
                          setErrors((er) => ({ ...er, subject: '' }));
                        }}
                      />
                      {errors.subject && <div className="form-error">{errors.subject}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="ct-msg">Message</label>
                      <textarea
                        id="ct-msg"
                        rows={4}
                        className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                        value={form.message}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, message: e.target.value }));
                          setErrors((er) => ({ ...er, message: '' }));
                        }}
                      />
                      {errors.message && <div className="form-error">{errors.message}</div>}
                    </div>
                    <div className="form-group">
                      <label className="d-flex align-items-start gap-2 text-xs text-muted" style={{ cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={consentAccepted}
                          onChange={(e) => {
                            setConsentAccepted(e.target.checked);
                            setErrors((er) => ({ ...er, consent: '' }));
                          }}
                          style={{ marginTop: 2 }}
                        />
                        <span>
                          I consent to Kovai Growth processing my contact details to respond to this request in accordance with the{' '}
                          <Link to="/privacy-policy">Privacy Policy</Link>.
                        </span>
                      </label>
                      {errors.consent && <div className="form-error">{errors.consent}</div>}
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="col-12 col-lg-5 d-flex flex-column gap-4">
              <div className="kg-card overflow-hidden flex-grow-1 d-flex flex-column">
                <iframe
                  title="Kovai Growth Office Location Map"
                  src={OFFICE_MAP_EMBED_URL}
                  width="100%"
                  height="260"
                  style={{ border: 0, display: 'block', flexGrow: 1, minHeight: 240 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <div className="p-3 border-top bg-white d-flex justify-content-between align-items-center gap-2 flex-wrap">
                  <div className="small">
                    <div className="fw-700">Kovai Growth</div>
                    <div className="text-xs text-muted">{OFFICE_ADDRESS}</div>
                  </div>
                  <a
                    href={OFFICE_MAP_LINK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <ExternalLink size={13} aria-hidden="true" /> Open Map
                  </a>
                </div>
              </div>

              <div className="kg-card p-4">
                <h3 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
                  <Clock size={16} className="text-primary" /> Support Hours
                </h3>
                <ul className="list-unstyled small mb-0 d-flex flex-column gap-2">
                  <li className="d-flex justify-content-between">
                    <span className="text-muted">Monday – Friday</span>
                    <span className="fw-600">9:30 AM – 6:30 PM</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="text-muted">Saturday</span>
                    <span className="fw-600">10:00 AM – 4:00 PM</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="text-muted">Sunday</span>
                    <span className="fw-600 text-primary">Closed</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
