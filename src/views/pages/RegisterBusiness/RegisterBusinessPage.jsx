import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  Edit3,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { CategoryController } from '../../../controllers/CategoryController';
import { CompanyController } from '../../../controllers/CompanyController';
import { useAuth } from '../../../hooks/useAuth';
import { useSEO } from '../../../hooks/useSEO';
import { useToast } from '../../../hooks/useToast';
import {
  BUSINESS_TYPES,
  DEFAULT_TIMINGS,
  KEYWORD_LIMITS,
  USER_ROLES
} from '../../../utils/constants';
import { processImageUploadFile } from '../../../utils/imageHelper';
import { formatTime12h } from '../../../utils/timeHelper';
import { AuthGate } from '../../components/common/AuthGate';
import { StatusBadge } from '../../components/common/Badge';
import { KeywordTierEditor } from '../../components/forms/KeywordTierEditor';
import './RegisterBusinessPage.css';

const STEPS = [
  { num: 1, label: 'Business Info' },
  { num: 2, label: 'Address & Contact' },
  { num: 3, label: 'Products, Certs & Timings' },
  { num: 4, label: 'Review & Submit' }
];

const INITIAL_STATE = {
  company: {
    name: '',
    shortProfile: '',
    description: '',
    yearEstablished: '',
    businessType: 'Manufacturer',
    employeeCount: '',
    website: '',
    email: '',
    phone: '',
    whatsapp: ''
  },
  address: {
    addressLine: '',
    area: '',
    city: '',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    pincode: ''
  },
  contactPerson: {
    name: '',
    designation: '',
    phone: '',
    email: ''
  },
  categories: [],
  subcategories: [],
  products: [
    {
      id: 'tmp-p-1',
      type: 'Product',
      name: '',
      description: '',
      priceRange: '',
      moq: '',
      imageUrl: ''
    }
  ],
  images: {
    logoUrl: '',
    coverUrl: '',
    officeImages: [],
    galleryImages: []
  },
  certifications: [
    {
      id: 'tmp-c-1',
      imageUrl: '',
      fileName: ''
    }
  ],
  keywords: {
    primary: [],
    secondary: [],
    third: []
  },
  timings: DEFAULT_TIMINGS.map((t) => ({ ...t }))
};

export function RegisterBusinessPage() {
  useSEO(
    'Add Business Listing — KovaiGrowth',
    'Enter company details, categories, address, contact person, products, certificate images, and office timings.'
  );

  const { user, isLiveBackend } = useAuth();
  const location = useLocation();
  const prefill = location.state?.prefill || null;
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(() => {
    if (!prefill) return INITIAL_STATE;
    return {
      ...INITIAL_STATE,
      company: {
        ...INITIAL_STATE.company,
        name: prefill.companyName || '',
        businessType: prefill.businessType || 'Manufacturer',
        phone: prefill.mobile || ''
      },
      address: {
        ...INITIAL_STATE.address,
        city: prefill.city || ''
      },
      contactPerson: {
        ...INITIAL_STATE.contactPerson,
        name: prefill.contactName || '',
        phone: prefill.mobile || ''
      }
    };
  });
  const [addedCategories, setAddedCategories] = useState([]);
  const [customCatName, setCustomCatName] = useState(() => prefill?.category || '');
  const [customSubcatName, setCustomSubcatName] = useState('');
  const [addingCat, setAddingCat] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdCompany, setCreatedCompany] = useState(null);
  const submitLockRef = useRef(false);

  const updateNested = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleFilePreview = async (inputEvent, callback) => {
    const inputEl = inputEvent?.target;
    const file = inputEl?.files?.[0];
    if (inputEl) {
      inputEl.value = '';
    }
    if (!file) return;
    const result = await processImageUploadFile(file);
    if (!result.valid) {
      showToast({ type: 'error', title: 'Invalid Image File', message: result.error });
      return;
    }
    callback(result.dataUrl, file.name);
  };

  const handleMultiFilePreview = async (inputEvent, callback) => {
    const inputEl = inputEvent?.target;
    const files = Array.from(inputEl?.files || []).slice(0, 10);
    if (inputEl) {
      inputEl.value = '';
    }
    if (files.length === 0) return;

    const validUrls = [];
    for (const file of files) {
      const result = await processImageUploadFile(file);
      if (!result.valid) {
        showToast({ type: 'error', title: 'Skipped Invalid Photo', message: `${file.name}: ${result.error}` });
      } else {
        validUrls.push(result.dataUrl);
      }
    }
    if (validUrls.length > 0) {
      callback(validUrls);
    }
  };

  const goStep = (nextStep) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddCustomCategory = async () => {
    if (!customCatName.trim()) {
      showToast({
        type: 'error',
        title: 'Category Name Required',
        message: 'Type a Category name (and optional Subcategory) before adding.'
      });
      return;
    }
    if (isLiveBackend && !user) {
      showToast({
        type: 'error',
        title: 'Sign In Required',
        message: 'Please sign in first to add categories to your listing.'
      });
      return;
    }
    setAddingCat(true);
    try {
      const catLabel = customCatName.trim();
      const subLabel = customSubcatName.trim();
      const res = await CategoryController.ensureCategoryHierarchy(catLabel, subLabel, {
        reloadCategories: false
      });
      setFormData((prev) => ({
        ...prev,
        categories:
          res.categoryId && !prev.categories.includes(res.categoryId)
            ? [...prev.categories, res.categoryId]
            : prev.categories,
        subcategories:
          res.subcategoryId && !prev.subcategories.includes(res.subcategoryId)
            ? [...prev.subcategories, res.subcategoryId]
            : prev.subcategories
      }));
      if (res.categoryId) {
        setAddedCategories((prev) => {
          const exists = prev.some(
            (item) =>
              item.categoryId === res.categoryId &&
              (item.subcategoryId || '') === (res.subcategoryId || '')
          );
          if (exists) return prev;
          return [
            ...prev,
            {
              categoryId: res.categoryId,
              categoryName: catLabel,
              subcategoryId: res.subcategoryId || '',
              subcategoryName: subLabel
            }
          ];
        });
      }
      setCustomCatName('');
      setCustomSubcatName('');
      showToast({
        type: 'success',
        title: 'Category Added',
        message: subLabel ? `${catLabel} / ${subLabel} added.` : `${catLabel} added.`
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could Not Add Category',
        message: err?.message || 'Unable to save category.'
      });
    } finally {
      setAddingCat(false);
    }
  };

  const handleRemoveTypedCategory = (entry) => {
    setAddedCategories((prev) => {
      const next = prev.filter(
        (item) =>
          !(
            item.categoryId === entry.categoryId &&
            (item.subcategoryId || '') === (entry.subcategoryId || '')
          )
      );
      setFormData((fd) => ({
        ...fd,
        categories: Array.from(new Set(next.map((item) => item.categoryId).filter(Boolean))),
        subcategories: Array.from(new Set(next.map((item) => item.subcategoryId).filter(Boolean)))
      }));
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 4) {
      goStep(step + 1);
      return;
    }
    if (submitLockRef.current || submitting) return;
    if (!formData.company.name?.trim()) {
      setStep(1);
      showToast({
        type: 'error',
        title: 'Company Name Required',
        message: 'Please enter a valid Company Name before submitting.'
      });
      return;
    }
    if (!user) {
      showToast({
        type: 'error',
        title: 'Sign In Required',
        message: 'Please sign in first before adding a business listing.'
      });
      return;
    }
    submitLockRef.current = true;
    setSubmitting(true);
    try {
      let payloadToSave = formData;
      if (customCatName.trim()) {
        const catLabel = customCatName.trim();
        const subLabel = customSubcatName.trim();
        const res = await CategoryController.ensureCategoryHierarchy(catLabel, subLabel, {
          reloadCategories: false
        });
        payloadToSave = {
          ...formData,
          categories:
            res.categoryId && !formData.categories.includes(res.categoryId)
              ? [...formData.categories, res.categoryId]
              : formData.categories,
          subcategories:
            res.subcategoryId && !formData.subcategories.includes(res.subcategoryId)
              ? [...formData.subcategories, res.subcategoryId]
              : formData.subcategories
        };
        setFormData(payloadToSave);
        if (res.categoryId) {
          setAddedCategories((prev) => [
            ...prev,
            {
              categoryId: res.categoryId,
              categoryName: catLabel,
              subcategoryId: res.subcategoryId || '',
              subcategoryName: subLabel
            }
          ]);
        }
        setCustomCatName('');
        setCustomSubcatName('');
      }
      const created = await CompanyController.submitBusinessRegistration({
        ...payloadToSave,
        publishImmediately: false
      });
      setCreatedCompany(created);
      showToast({
        type: 'success',
        title: 'Listing Submitted for Approval',
        message: `${created.name} was saved with Pending status and awaits admin approval.`
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could Not Submit Listing',
        message: err?.message || 'Failed to save listing.'
      });
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  if (createdCompany) {
    return (
      <AuthGate
        allowedRoles={[USER_ROLES.CUSTOMER, USER_ROLES.OWNER, USER_ROLES.STAFF, USER_ROLES.ADMIN]}
        title="List Your Business"
      >
        <div className="wizard-page">
          <div className="container wizard-shell">
            <div className="wizard-card" style={{ textAlign: 'center', padding: '3.25rem 2rem' }}>
              <CheckCircle2 size={54} color="var(--color-success)" style={{ margin: '0 auto 1rem' }} />
              <div style={{ marginBottom: '0.65rem' }}>
                <StatusBadge status={createdCompany.status || 'pending'} />
              </div>
              <h1 style={{ fontSize: '1.75rem', marginBottom: '0.6rem' }}>
                {createdCompany.status === 'approved'
                  ? 'Business Published Live in Explore Businesses'
                  : 'Business Listing Submitted for Approval'}
              </h1>
              <p style={{ maxWidth: 560, margin: '0 auto 2rem' }}>
                {createdCompany.status === 'approved' ? (
                  <>
                    <strong>{createdCompany.name}</strong> is saved in <code>companies</code> as{' '}
                    <strong>Approved</strong> and is visible in Explore Businesses right now.
                  </>
                ) : (
                  <>
                    <strong>{createdCompany.name}</strong> has been saved with <strong>Pending Review</strong>{' '}
                    status. Public listings become visible in Search after admin verification and approval.
                  </>
                )}
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                {createdCompany.status === 'approved' && (
                  <Link to="/search" className="btn btn-green">
                    View in Explore Businesses
                  </Link>
                )}
                <Link to="/business-dashboard" className="btn btn-primary">
                  Track in Owner Dashboard
                </Link>
                <Link to="/search" className="btn btn-outline">
                  Browse Approved Listings
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setCreatedCompany(null);
                    setFormData(INITIAL_STATE);
                    setAddedCategories([]);
                    setCustomCatName('');
                    setCustomSubcatName('');
                    setStep(1);
                  }}
                >
                  Submit Another Business
                </button>
              </div>
            </div>
          </div>
        </div>
      </AuthGate>
    );
  }

  const uploadedCertCount = formData.certifications.filter((c) => c.imageUrl?.trim()).length;
  const reviewCategoryLabels = Array.from(
    new Set(
      [
        ...addedCategories.map((c) =>
          c.subcategoryName ? `${c.categoryName} (${c.subcategoryName})` : c.categoryName
        ),
        customCatName.trim()
          ? customSubcatName.trim()
            ? `${customCatName.trim()} (${customSubcatName.trim()})`
            : customCatName.trim()
          : ''
      ].filter(Boolean)
    )
  );

  return (
    <AuthGate
      allowedRoles={[USER_ROLES.CUSTOMER, USER_ROLES.OWNER, USER_ROLES.STAFF, USER_ROLES.ADMIN]}
      title="List Your Business"
    >
      <div className="wizard-page">
        <div className="container wizard-shell">
          <div className="wizard-header">
            <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
              Business Registration &amp; Data Entry
            </h1>
            <p className="mb-0">
              Enter your company profile, categories, products, and certificate images. New listings are submitted for admin review before appearing publicly.
            </p>
          </div>

        <div className="wizard-stepper" role="tablist" aria-label="Business data entry steps">
          {STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              className={`wizard-step-pill ${step === s.num ? 'active' : s.num < step ? 'completed' : ''}`}
              onClick={() => goStep(s.num)}
            >
              <span className="wizard-step-num">{s.num}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <form key={step} className="wizard-card" onSubmit={handleSubmit} noValidate>
          {/* STEP 1: Business Info */}
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Company Details &amp; Categories</h2>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-cname">Company Name</label>
                  <input
                    id="wiz-cname"
                    type="text"
                    className="form-control"
                    value={formData.company.name}
                    onChange={(e) => updateNested('company', 'name', e.target.value)}
                    placeholder="e.g. Bharath Textile Machineries Pvt Ltd"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-btype">Business Type</label>
                  <select
                    id="wiz-btype"
                    className="form-control"
                    value={formData.company.businessType}
                    onChange={(e) => updateNested('company', 'businessType', e.target.value)}
                  >
                    {BUSINESS_TYPES.map((bt) => (
                      <option key={bt} value={bt}>{bt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="wiz-cat-input">Categories</label>
                <div className="p-3 rounded border" style={{ backgroundColor: 'var(--color-bg-light)' }}>
                  <div className="text-xs text-muted mb-2">
                    Type your business Category (and optional Subcategory). You can add multiple categories or leave it typed here to save on submit.
                  </div>
                  <div className="d-flex gap-2 flex-wrap align-items-center">
                    <input
                      id="wiz-cat-input"
                      type="text"
                      className="form-control"
                      style={{ flex: '1 1 200px', fontSize: '0.88rem' }}
                      placeholder="Type Category (e.g. Precision Tools, Textile Machinery)"
                      value={customCatName}
                      onChange={(e) => setCustomCatName(e.target.value)}
                    />
                    <input
                      id="wiz-subcat-input"
                      type="text"
                      className="form-control"
                      style={{ flex: '1 1 180px', fontSize: '0.88rem' }}
                      placeholder="Subcategory (optional, e.g. CNC Fixtures)"
                      value={customSubcatName}
                      onChange={(e) => setCustomSubcatName(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      disabled={addingCat || !customCatName.trim()}
                      onClick={handleAddCustomCategory}
                    >
                      <Plus size={14} /> {addingCat ? 'Adding...' : 'Add Category'}
                    </button>
                  </div>

                  {addedCategories.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-3">
                      {addedCategories.map((item) => (
                        <span
                          key={`${item.categoryId}-${item.subcategoryId || 'root'}`}
                          className="d-inline-flex align-items-center gap-1 badge badge-primary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                        >
                          <span>
                            {item.subcategoryName
                              ? `${item.categoryName} / ${item.subcategoryName}`
                              : item.categoryName}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTypedCategory(item)}
                            aria-label={`Remove ${item.categoryName}`}
                            style={{
                              background: 'transparent',
                              border: 0,
                              padding: 0,
                              display: 'inline-flex',
                              color: 'inherit',
                              cursor: 'pointer'
                            }}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="wiz-short">Company Profile (Summary)</label>
                <input
                  id="wiz-short"
                  type="text"
                  className="form-control"
                  value={formData.company.shortProfile}
                  onChange={(e) => updateNested('company', 'shortProfile', e.target.value)}
                  placeholder="Brief overview of your company and core specialization"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="wiz-desc">Description</label>
                <textarea
                  id="wiz-desc"
                  rows={4}
                  className="form-control"
                  value={formData.company.description}
                  onChange={(e) => updateNested('company', 'description', e.target.value)}
                  placeholder="Detailed business description, infrastructure, capabilities, and markets served..."
                />
              </div>

              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-year">Year Established</label>
                  <input
                    id="wiz-year"
                    type="number"
                    className="form-control"
                    value={formData.company.yearEstablished}
                    onChange={(e) => updateNested('company', 'yearEstablished', e.target.value)}
                    placeholder="e.g. 2012"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-emp">Team Size</label>
                  <input
                    id="wiz-emp"
                    type="text"
                    className="form-control"
                    value={formData.company.employeeCount}
                    onChange={(e) => updateNested('company', 'employeeCount', e.target.value)}
                    placeholder="e.g. 25–50 Employees"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Company Logo</label>
                  <div className="flex-center">
                    <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} /> Upload Logo
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                        hidden
                        onChange={(e) =>
                          handleFilePreview(e, (url) => updateNested('images', 'logoUrl', url))
                        }
                      />
                    </label>
                    {formData.images.logoUrl && (
                      <img src={formData.images.logoUrl} alt="Logo preview" style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover' }} />
                    )}
                  </div>
                </div>
              </div>

              <KeywordTierEditor
                keywords={formData.keywords}
                onChange={(nextKw) => setFormData((prev) => ({ ...prev, keywords: nextKw }))}
              />
            </div>
          )}

          {/* STEP 2: Address & Contact */}
          {step === 2 && (
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Company Address &amp; Contact</h2>

              <div className="form-group">
                <label className="form-label" htmlFor="wiz-addr">Company Address</label>
                <input
                  id="wiz-addr"
                  type="text"
                  className="form-control"
                  value={formData.address.addressLine}
                  onChange={(e) => updateNested('address', 'addressLine', e.target.value)}
                  placeholder="Door No, Street, Industrial Estate / Plot No"
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-area">Area / Locality</label>
                  <input
                    id="wiz-area"
                    type="text"
                    className="form-control"
                    value={formData.address.area}
                    onChange={(e) => updateNested('address', 'area', e.target.value)}
                    placeholder="e.g. Avinashi Road / Ganapathy"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-city">City</label>
                  <input
                    id="wiz-city"
                    type="text"
                    className="form-control"
                    value={formData.address.city}
                    onChange={(e) => updateNested('address', 'city', e.target.value)}
                    placeholder="e.g. Coimbatore, Pollachi, Tiruppur"
                  />
                </div>
              </div>

              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-dist">District</label>
                  <input
                    id="wiz-dist"
                    type="text"
                    className="form-control"
                    value={formData.address.district}
                    onChange={(e) => updateNested('address', 'district', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-state">State</label>
                  <input
                    id="wiz-state"
                    type="text"
                    className="form-control"
                    value={formData.address.state}
                    onChange={(e) => updateNested('address', 'state', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-pin">Pincode</label>
                  <input
                    id="wiz-pin"
                    type="text"
                    maxLength={6}
                    className="form-control"
                    value={formData.address.pincode}
                    onChange={(e) => updateNested('address', 'pincode', e.target.value)}
                    placeholder="e.g. 641021"
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-cemail">Email ID</label>
                  <input
                    id="wiz-cemail"
                    type="email"
                    className="form-control"
                    value={formData.company.email}
                    onChange={(e) => updateNested('company', 'email', e.target.value)}
                    placeholder="info@company.in"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-web">Website</label>
                  <input
                    id="wiz-web"
                    type="url"
                    className="form-control"
                    value={formData.company.website}
                    onChange={(e) => updateNested('company', 'website', e.target.value)}
                    placeholder="https://www.company.in"
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-cphone">Company Phone</label>
                  <input
                    id="wiz-cphone"
                    type="tel"
                    className="form-control"
                    value={formData.company.phone}
                    onChange={(e) => updateNested('company', 'phone', e.target.value)}
                    placeholder="+91 98400 12345"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-wa">WhatsApp Number</label>
                  <input
                    id="wiz-wa"
                    type="tel"
                    className="form-control"
                    value={formData.company.whatsapp}
                    onChange={(e) => updateNested('company', 'whatsapp', e.target.value)}
                  />
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '1rem 0 1.25rem' }} />

              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.85rem' }}>Contact Person Details</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-cpname">Contact Person&apos;s Name</label>
                  <input
                    id="wiz-cpname"
                    type="text"
                    className="form-control"
                    value={formData.contactPerson.name}
                    onChange={(e) => updateNested('contactPerson', 'name', e.target.value)}
                    placeholder="e.g. Senthil Kumar N."
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-cpdesig">Designation</label>
                  <input
                    id="wiz-cpdesig"
                    type="text"
                    className="form-control"
                    value={formData.contactPerson.designation}
                    onChange={(e) => updateNested('contactPerson', 'designation', e.target.value)}
                    placeholder="e.g. Managing Director / Partner"
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-cpphone">Contact Person Phone</label>
                  <input
                    id="wiz-cpphone"
                    type="tel"
                    className="form-control"
                    value={formData.contactPerson.phone}
                    onChange={(e) => updateNested('contactPerson', 'phone', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="wiz-cpemail">Contact Person Email</label>
                  <input
                    id="wiz-cpemail"
                    type="email"
                    className="form-control"
                    value={formData.contactPerson.email}
                    onChange={(e) => updateNested('contactPerson', 'email', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Products/Services + Images, Certifications, Office Timings */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {/* Products & Services + Images */}
              <div>
                <div className="flex-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Products / Services &amp; Images</h2>
                    <p className="text-sm mb-0">Add product or service descriptions and upload images.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        products: [
                          ...prev.products,
                          { id: `tmp-p-${Date.now()}`, type: 'Product', name: '', description: '', priceRange: '', moq: '', imageUrl: '' }
                        ]
                      }))
                    }
                  >
                    <Plus size={15} /> Add Product / Service
                  </button>
                </div>

                {formData.products.map((prod, idx) => (
                  <div key={prod.id} className="review-block">
                    <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                      <span className="fw-600 text-sm">Product / Service #{idx + 1}</span>
                      {formData.products.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--color-danger)' }}
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              products: prev.products.filter((p) => p.id !== prod.id)
                            }))
                          }
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid-3">
                      <div className="form-group">
                        <label className="form-label">Product / Service Name</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Ring Spinning Frame"
                          value={prod.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({
                              ...prev,
                              products: prev.products.map((p) => (p.id === prod.id ? { ...p, name: val } : p))
                            }));
                          }}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Type</label>
                        <select
                          className="form-control"
                          value={prod.type}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({
                              ...prev,
                              products: prev.products.map((p) => (p.id === prod.id ? { ...p, type: val } : p))
                            }));
                          }}
                        >
                          <option value="Product">Product</option>
                          <option value="Service">Service</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Price / Range</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. ₹450 – ₹1,200"
                          value={prod.priceRange}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({
                              ...prev,
                              products: prev.products.map((p) => (p.id === prod.id ? { ...p, priceRange: val } : p))
                            }));
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Unit</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Unit / Kg / Set / Piece"
                          value={prod.unit || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({
                              ...prev,
                              products: prev.products.map((p) => (p.id === prod.id ? { ...p, unit: val } : p))
                            }));
                          }}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Minimum Order Qty (MOQ)</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. 10 Units / No Minimum"
                          value={prod.moq || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({
                              ...prev,
                              products: prev.products.map((p) => (p.id === prod.id ? { ...p, moq: val } : p))
                            }));
                          }}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Product / Service Description</label>
                      <textarea
                        rows={3}
                        className="form-control"
                        placeholder="Describe specifications, materials, size, applications, and delivery details..."
                        value={prod.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            products: prev.products.map((p) => (p.id === prod.id ? { ...p, description: val } : p))
                          }));
                        }}
                      />
                    </div>

                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} /> {prod.imageUrl ? 'Replace Product Photo' : 'Upload Product / Service Photo'}
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                          hidden
                          onChange={(e) =>
                            handleFilePreview(e, (url) =>
                              setFormData((prev) => ({
                                ...prev,
                                products: prev.products.map((p) => (p.id === prod.id ? { ...p, imageUrl: url } : p))
                              }))
                            )
                          }
                        />
                      </label>
                      {prod.imageUrl && (
                        <>
                          <img src={prod.imageUrl} alt="Product preview" style={{ width: 64, height: 46, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--color-border)' }} />
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--color-danger)' }}
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                products: prev.products.map((p) => (p.id === prod.id ? { ...p, imageUrl: '' } : p))
                              }))
                            }
                          >
                            Remove Photo
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Cover Banner & Business / Product Photo Gallery */}
              <div>
                <div className="flex-between" style={{ marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div className="flex-center">
                    <ImageIcon size={19} className="text-primary" />
                    <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Business Photos, Cover Banner &amp; Gallery</h3>
                  </div>
                </div>

                <div className="review-block">
                  <div className="grid-2">
                    <div className="form-group mb-0">
                      <label className="form-label">Cover Banner Photo</label>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={14} /> {formData.images.coverUrl ? 'Replace Banner' : 'Upload Cover Banner'}
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                            hidden
                            onChange={(e) =>
                              handleFilePreview(e, (url) => updateNested('images', 'coverUrl', url))
                            }
                          />
                        </label>
                        {formData.images.coverUrl && (
                          <>
                            <img
                              src={formData.images.coverUrl}
                              alt="Cover banner preview"
                              style={{ width: 92, height: 48, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--color-border)' }}
                            />
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ color: 'var(--color-danger)' }}
                              onClick={() => updateNested('images', 'coverUrl', '')}
                            >
                              Clear
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-0">
                      <label className="form-label">Gallery Photos ({formData.images.galleryImages.length} selected)</label>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <label className="btn btn-outline-primary btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={14} /> Upload Photos (Multiple)
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                            multiple
                            hidden
                            onChange={(e) =>
                              handleMultiFilePreview(e, (urls) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  images: {
                                    ...prev.images,
                                    galleryImages: [...prev.images.galleryImages, ...urls]
                                  }
                                }))
                              )
                            }
                          />
                        </label>
                        <span className="text-xs text-muted">PNG, JPG, WebP up to 8 MB each</span>
                      </div>
                    </div>
                  </div>

                  {formData.images.galleryImages.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-3">
                      {formData.images.galleryImages.map((imgUrl, gIdx) => (
                        <div key={`reg-gal-${gIdx}`} className="position-relative" style={{ width: 88 }}>
                          <img
                            src={imgUrl}
                            alt={`Gallery upload ${gIdx + 1}`}
                            style={{ width: 88, height: 64, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--color-border)' }}
                          />
                          <button
                            type="button"
                            aria-label={`Remove gallery photo ${gIdx + 1}`}
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '0.15rem 0.35rem', color: 'var(--color-danger)', fontSize: '0.72rem', width: '100%' }}
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                images: {
                                  ...prev.images,
                                  galleryImages: prev.images.galleryImages.filter((_, i) => i !== gIdx)
                                }
                              }))
                            }
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Certifications (ISO etc.) — Image Upload Only */}
              <div>
                <div className="flex-between" style={{ marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div className="flex-center">
                    <Award size={19} className="text-primary" />
                    <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Certifications (ISO, FSSAI, BIS, GOTS, etc.)</h3>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        certifications: [
                          ...prev.certifications,
                          { id: `tmp-c-${Date.now()}`, imageUrl: '', fileName: '' }
                        ]
                      }))
                    }
                  >
                    <Plus size={14} /> Add Certificate Image
                  </button>
                </div>

                {formData.certifications.map((cert, idx) => (
                  <div key={cert.id} className="review-block">
                    <div className="flex-between" style={{ marginBottom: '0.65rem' }}>
                      <span className="fw-600 text-sm">Certificate Image #{idx + 1}</span>
                      {formData.certifications.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--color-danger)' }}
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              certifications: prev.certifications.filter((c) => c.id !== cert.id)
                            }))
                          }
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      )}
                    </div>
                    <div className="d-flex align-items-center gap-3 flex-wrap">
                      <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} /> {cert.imageUrl ? 'Replace Image' : 'Upload Certificate Image'}
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                          hidden
                          onChange={(e) =>
                            handleFilePreview(e, (url, fileName) =>
                              setFormData((prev) => ({
                                ...prev,
                                certifications: prev.certifications.map((c) =>
                                  c.id === cert.id ? { ...c, imageUrl: url, fileName: fileName || '' } : c
                                )
                              }))
                            )
                          }
                        />
                      </label>

                      {cert.imageUrl ? (
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          <img
                            src={cert.imageUrl}
                            alt={`Certificate preview ${idx + 1}`}
                            style={{
                              width: 72,
                              height: 52,
                              objectFit: 'cover',
                              borderRadius: 6,
                              border: '1px solid var(--color-border)'
                            }}
                          />
                          <div className="text-xs">
                            <div className="fw-600 text-success">Image ready to upload</div>
                            {cert.fileName && <div className="text-muted">{cert.fileName}</div>}
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--color-danger)' }}
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                certifications: prev.certifications.map((c) =>
                                  c.id === cert.id ? { ...c, imageUrl: '', fileName: '' } : c
                                )
                              }))
                            }
                          >
                            Clear
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted">PNG, JPG, or WebP up to 8 MB</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Office Timings */}
              <div>
                <div className="flex-center" style={{ marginBottom: '0.85rem' }}>
                  <Clock size={19} className="text-primary" />
                  <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Office Timings</h3>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>Day</th><th>Opening Time</th><th>Closing Time</th><th>Closed</th></tr>
                    </thead>
                    <tbody>
                      {formData.timings.map((slot, idx) => (
                        <tr key={slot.day}>
                          <td className="fw-600">{slot.day}</td>
                          <td>
                            <input
                              type="time"
                              className="form-control"
                              disabled={slot.isClosed}
                              value={slot.openTime}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData((prev) => ({
                                  ...prev,
                                  timings: prev.timings.map((t, i) => (i === idx ? { ...t, openTime: val } : t))
                                }));
                              }}
                            />
                          </td>
                          <td>
                            <input
                              type="time"
                              className="form-control"
                              disabled={slot.isClosed}
                              value={slot.closeTime}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData((prev) => ({
                                  ...prev,
                                  timings: prev.timings.map((t, i) => (i === idx ? { ...t, closeTime: val } : t))
                                }));
                              }}
                            />
                          </td>
                          <td>
                            <label className="filter-checkbox">
                              <input
                                type="checkbox"
                                checked={slot.isClosed}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setFormData((prev) => ({
                                    ...prev,
                                    timings: prev.timings.map((t, i) => (i === idx ? { ...t, isClosed: checked } : t))
                                  }));
                                }}
                              />
                              <span>Closed</span>
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Review & Publish */}
          {step === 4 && (
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Review &amp; Publish Listing</h2>

              <div className="review-block">
                <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
                  <span className="fw-600">Company Details &amp; Categories</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => goStep(1)}>
                    <Edit3 size={14} /> Edit
                  </button>
                </div>
                <div className="fw-600">{formData.company.name || 'New Tamil Nadu Business'}</div>
                <div className="text-xs text-muted" style={{ marginBottom: '0.35rem' }}>
                  {formData.company.businessType} | Categories: {reviewCategoryLabels.join(', ') || 'None entered'}
                </div>
                {formData.company.shortProfile && <div className="text-sm">{formData.company.shortProfile}</div>}
                {formData.company.description && <div className="text-xs text-muted" style={{ marginTop: 4 }}>{formData.company.description}</div>}
              </div>

              <div className="review-block">
                <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
                  <span className="fw-600">Address &amp; Contact Person</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => goStep(2)}>
                    <Edit3 size={14} /> Edit
                  </button>
                </div>
                <div className="text-sm">
                  {[formData.address.addressLine, formData.address.area, formData.address.city, formData.address.district, formData.address.pincode]
                    .filter(Boolean)
                    .join(', ') || 'No address entered'}
                </div>
                <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                  Email: {formData.company.email || '—'} | Website: {formData.company.website || '—'} | Phone: {formData.company.phone || '—'}
                </div>
                <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                  Contact Person: {formData.contactPerson.name || '—'} {formData.contactPerson.designation ? `(${formData.contactPerson.designation})` : ''}
                </div>
              </div>

              <div className="review-block">
                <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
                  <span className="fw-600">Products, Certifications &amp; Office Timings</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => goStep(3)}>
                    <Edit3 size={14} /> Edit
                  </button>
                </div>
                <div className="text-sm">
                  Products / Services: {formData.products.filter((p) => p.name.trim()).map((p) => p.name).join(', ') || 'None entered'}
                </div>
                <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                  Certifications: {uploadedCertCount > 0 ? `${uploadedCertCount} certificate image(s) uploaded` : 'None uploaded'} | Photos: {formData.images.galleryImages.length + (formData.images.coverUrl ? 1 : 0) + (formData.images.logoUrl ? 1 : 0)} uploaded
                </div>
                <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                  Sample Monday Hours: {formData.timings[0]?.isClosed ? 'Closed' : `${formatTime12h(formData.timings[0]?.openTime)} – ${formatTime12h(formData.timings[0]?.closeTime)}`}
                </div>
              </div>

              <div className="review-block">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                  <span className="fw-600">Search Keywords (Primary / Secondary / Third)</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => goStep(1)}>
                    <Edit3 size={14} /> Edit Keywords
                  </button>
                </div>
                <div className="text-xs text-muted mb-2">
                  Primary ({formData.keywords.primary.length}/{KEYWORD_LIMITS.primary}):{' '}
                  {formData.keywords.primary.join(', ') || 'None'} |{' '}
                  Secondary ({formData.keywords.secondary.length}/{KEYWORD_LIMITS.secondary}):{' '}
                  {formData.keywords.secondary.join(', ') || 'None'} |{' '}
                  Third ({formData.keywords.third.length}/{KEYWORD_LIMITS.third}):{' '}
                  {formData.keywords.third.join(', ') || 'None'}
                </div>
                <div className="text-xs text-muted">
                  Tier &amp; Verification: Listings start on the <strong>Standard</strong> tier and enter <strong>Pending Approval</strong> until reviewed by KovaiGrowth administrators.
                </div>
              </div>
            </div>
          )}

          <div className="wizard-footer flex-wrap">
            {step > 1 ? (
              <button type="button" className="btn btn-outline" onClick={() => goStep(step - 1)}>
                Back
              </button>
            ) : (
              <div />
            )}

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {step < 4 ? (
                <button type="button" className="btn btn-primary" onClick={() => goStep(step + 1)}>
                  Next
                </button>
              ) : (
                <button type="submit" className="btn btn-accent" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Listing for Approval'}
                </button>
              )}
            </div>
          </div>
        </form>

        <p className="text-xs text-muted" style={{ textAlign: 'center', marginTop: '1rem' }}>
          {isLiveBackend
            ? 'New submissions enter Pending Approval until reviewed by an administrator.'
            : 'Frontend demo mode: new submissions start with Pending status and can be approved from the Admin Dashboard.'}
        </p>
        </div>
      </div>
    </AuthGate>
  );
}
