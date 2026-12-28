import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Store,
  Tag,
  X,
  Zap
} from 'lucide-react';
import { CategoryController } from '../../../controllers/CategoryController';
import { CompanyController } from '../../../controllers/CompanyController';
import { SearchController } from '../../../controllers/SearchController';
import { useAuth } from '../../../hooks/useAuth';
import { useSEO } from '../../../hooks/useSEO';
import { maskPhoneLast5 } from '../../../utils/formatHelper';
import { buildCompanyAddressMap } from '../../../utils/mapHelper';
import { TRADE_SEGMENTS } from '../../../utils/constants';
import { normalizeTradeSegment } from '../../../utils/tradeSegmentHelper';
import { EmptyState } from '../../components/common/EmptyState';
import { ListSkeleton } from '../../components/common/LoadingSkeleton';
import { Pagination } from '../../components/common/Pagination';
import { CompanyCard } from '../../components/company/CompanyCard';
import { CallModal } from '../../components/modals/CallModal';
import { EnquiryModal } from '../../components/modals/EnquiryModal';
import { SignInPromptModal } from '../../components/modals/SignInPromptModal';
import { FilterSidebar } from '../../components/search/FilterSidebar';
import { SearchBar } from '../../components/search/SearchBar';
import './SearchPage.css';

const PAGE_SIZE_OPTIONS = [12, 20, 40, 60];
const ALLOWED_URL_SIZES = [6, 12, 20, 24, 40, 48, 60];

const INITIAL_FILTERS = {
  query: '',
  keyword: '',
  searchMode: 'firm',
  tradeSegment: '',
  categoryId: '',
  subcategoryId: '',
  businessType: '',
  verifiedOnly: false,
  trustedOnly: false,
  productServiceQuery: '',
  minRating: 0,
  sortBy: 'relevance',
  shuffleSeed: 101,
  useAIIntent: true,
  page: 1,
  pageSize: 20
};

function parsePositiveInt(val, fallback) {
  const num = Number.parseInt(String(val || ''), 10);
  return Number.isFinite(num) && num >= 1 ? num : fallback;
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [filters, setFilters] = useState(() => {
    const rawKw = searchParams.get('kw') || '';
    const rawQ = searchParams.get('q') || searchParams.get('location') || '';
    const rawMode =
      searchParams.get('mode') === 'keyword' || Boolean(rawKw) ? 'keyword' : 'firm';
    const rawSeg = normalizeTradeSegment(searchParams.get('segment'));
    const rawSize = parsePositiveInt(searchParams.get('size'), 20);
    return {
      ...INITIAL_FILTERS,
      query: rawMode === 'firm' ? rawQ : '',
      keyword: rawKw || (rawMode === 'keyword' ? rawQ : ''),
      searchMode: rawMode,
      tradeSegment: rawSeg,
      categoryId: searchParams.get('category') || '',
      businessType: searchParams.get('businessType') || '',
      sortBy: searchParams.get('sort') || 'relevance',
      shuffleSeed: typeof window !== 'undefined' ? Date.now() : 101,
      page: parsePositiveInt(searchParams.get('page'), 1),
      pageSize: ALLOWED_URL_SIZES.includes(rawSize) ? rawSize : 20
    };
  });

  const [categories, setCategories] = useState([]);
  const [results, setResults] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedMapCompanyId, setSelectedMapCompanyId] = useState(null);
  const [enquiryCompany, setEnquiryCompany] = useState(null);
  const [callState, setCallState] = useState({ company: null, channel: 'call' });
  const [authPromptCompany, setAuthPromptCompany] = useState(null);
  const searchSeqRef = useRef(0);

  const activeHeadlineTerm =
    filters.searchMode === 'keyword' ? filters.keyword : filters.query;

  useSEO(
    activeHeadlineTerm
      ? `${activeHeadlineTerm} — KovaiGrowth Search`
      : 'KovaiGrowth Directory Search',
    'Search Coimbatore businesses by firm name or keyword on KovaiGrowth, view masked contacts, call now, WhatsApp, or send direct enquiries.'
  );

  useEffect(() => {
    const rawKw = searchParams.get('kw') || '';
    const rawQ = searchParams.get('q') || searchParams.get('location') || '';
    const nextMode =
      searchParams.get('mode') === 'keyword' || Boolean(rawKw) ? 'keyword' : 'firm';
    const nextQ = nextMode === 'firm' ? rawQ : '';
    const nextKw = rawKw || (nextMode === 'keyword' ? rawQ : '');
    const nextSeg = normalizeTradeSegment(searchParams.get('segment'));
    const cat = searchParams.get('category') || '';
    const btype = searchParams.get('businessType') || '';
    const sort = searchParams.get('sort') || 'relevance';
    const nextPage = parsePositiveInt(searchParams.get('page'), 1);
    const rawSize = parsePositiveInt(searchParams.get('size'), 20);
    const nextSize = ALLOWED_URL_SIZES.includes(rawSize) ? rawSize : 20;

    setFilters((prev) => {
      const nextCat = cat || '';
      if (
        prev.searchMode === nextMode &&
        prev.query === nextQ &&
        prev.keyword === nextKw &&
        prev.tradeSegment === nextSeg &&
        prev.categoryId === nextCat &&
        prev.businessType === btype &&
        prev.sortBy === sort &&
        prev.page === nextPage &&
        prev.pageSize === nextSize
      ) {
        return prev;
      }
      return {
        ...prev,
        searchMode: nextMode,
        query: nextQ,
        keyword: nextKw,
        tradeSegment: nextSeg,
        categoryId: nextCat,
        businessType: btype,
        sortBy: sort,
        page: nextPage,
        pageSize: nextSize
      };
    });
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    CategoryController.loadCategories()
      .then((cats) => {
        if (!active) return;
        setCategories(cats || []);
      })
      .catch((err) => {
        if (active) {
          setSearchError((prev) => prev || err?.message || 'Unable to load directory categories.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const runSearch = useCallback(async (activeFilters) => {
    const reqId = searchSeqRef.current + 1;
    searchSeqRef.current = reqId;
    setLoading(true);
    setSearchError('');
    try {
      const data = await SearchController.executeSearch(activeFilters);
      if (reqId !== searchSeqRef.current) return;
      const safeData = data || { items: [], total: 0, page: 1, totalPages: 1 };
      setResults(safeData);
      setSelectedMapCompanyId(safeData.items?.[0]?.id || null);
    } catch (err) {
      if (reqId !== searchSeqRef.current) return;
      setResults({ items: [], total: 0, page: 1, totalPages: 1 });
      setSearchError(err?.message || 'Failed to load business listings from the database.');
    } finally {
      if (reqId === searchSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    runSearch(filters);
  }, [filters, runSearch]);

  const syncUrlFromFilters = (next) => {
    const params = new URLSearchParams();
    if (next.searchMode === 'keyword') {
      params.set('mode', 'keyword');
      if (next.keyword?.trim()) params.set('kw', next.keyword.trim());
    } else if (next.query?.trim()) {
      params.set('q', next.query.trim());
    }
    if (next.tradeSegment) params.set('segment', next.tradeSegment);
    if (next.categoryId) params.set('category', next.categoryId);
    if (next.businessType) params.set('businessType', next.businessType);
    if (next.sortBy && next.sortBy !== 'relevance') params.set('sort', next.sortBy);
    if (next.page && next.page > 1) params.set('page', String(next.page));
    if (next.pageSize && next.pageSize !== 20) params.set('size', String(next.pageSize));
    setSearchParams(params);
  };

  const updateFilters = (patch) => {
    setFilters((prev) => {
      const next = {
        ...prev,
        ...patch,
        page: patch.page !== undefined ? patch.page : 1
      };
      syncUrlFromFilters(next);
      return next;
    });
  };

  const handleTopSearch = ({ query = '', keyword = '', searchMode = 'firm', tradeSegment }) => {
    updateFilters({
      searchMode: searchMode === 'keyword' ? 'keyword' : 'firm',
      query: searchMode === 'firm' ? query : '',
      keyword: searchMode === 'keyword' ? keyword : '',
      ...(tradeSegment !== undefined ? { tradeSegment: normalizeTradeSegment(tradeSegment) } : {}),
      shuffleSeed: Date.now(),
      page: 1
    });
  };

  const handleClearFilters = () => {
    setSearchParams({});
    setFilters({ ...INITIAL_FILTERS, shuffleSeed: Date.now() });
  };

  const activeChips = [];
  if (filters.tradeSegment) {
    activeChips.push({
      key: 'tradeSegment',
      label: `Market: ${filters.tradeSegment.toUpperCase()}`
    });
  }
  if (filters.query) activeChips.push({ key: 'query', label: `Company / Firm: ${filters.query}` });
  if (filters.keyword) activeChips.push({ key: 'keyword', label: `Keyword: ${filters.keyword}` });
  if (filters.categoryId) {
    const cat = categories.find((c) => c.id === filters.categoryId);
    if (cat) activeChips.push({ key: 'categoryId', label: `Category: ${cat.name}` });
  }
  if (filters.businessType) activeChips.push({ key: 'businessType', label: filters.businessType });
  if (filters.verifiedOnly) activeChips.push({ key: 'verifiedOnly', label: 'Verified' });
  if (filters.trustedOnly) activeChips.push({ key: 'trustedOnly', label: 'Trusted' });
  if (filters.minRating > 0) activeChips.push({ key: 'minRating', label: `${filters.minRating}+ Rating` });
  if (filters.productServiceQuery) activeChips.push({ key: 'productServiceQuery', label: `Item: ${filters.productServiceQuery}` });

  const mapPins = useMemo(
    () => (results.items || []).map((comp) => ({ company: comp })),
    [results.items]
  );

  const activeMapPin =
    mapPins.find((p) => p.company.id === selectedMapCompanyId) || mapPins[0] || null;

  return (
    <div className="search-page">
      {/* Blue & Yellow Hero Banner matching Coimbatore Directory Search Layout */}
      <section className="search-page-hero search-hero-blue">
        <div className="search-hero-skyline" aria-hidden="true">
          <svg viewBox="0 0 640 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path
              d="M0 120H640V104H610V56H578V104H560V42L545 24L530 42V68H516V104H494V60H454V104H434V48H396V104H372V68H340V104H310V36H272V104H248V62H214V104H180V74H142V104H102V50H66V104H32V76H0V120Z"
              fill="currentColor"
            />
          </svg>
        </div>
        <div className="container-search position-relative">
          <nav className="search-breadcrumbs search-breadcrumbs-light mb-2" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span>Explore Businesses</span>
          </nav>

          <div className="row align-items-center g-3 g-lg-4">
            <div className="col-12 col-xl-4" data-aos="fade-right">
              <h1 className="search-hero-heading mb-1">
                Find the Best Businesses in <span className="search-hero-city">Coimbatore</span>
              </h1>
              <p className="search-hero-sub mb-0">
                Explore local business listings, compare ratings, and connect quickly.
              </p>
            </div>

            <div className="col-12 col-xl-8">
              <SearchBar
                initialQuery={filters.searchMode === 'keyword' ? filters.keyword : filters.query}
                initialMode={filters.searchMode}
                initialSegment={filters.tradeSegment}
                onSearch={handleTopSearch}
                compact
                heroPill
              />

              {categories.some((c) => !c.parentId && Number(c.businessCount || 0) > 0) && (
                <div className="d-flex align-items-center flex-wrap gap-2 mt-2 pt-1">
                  <span className="text-xs fw-600 text-white d-inline-flex align-items-center gap-1">
                    <Zap size={13} fill="#FFC93C" color="#FFC93C" aria-hidden="true" /> Quick Searches:
                  </span>
                  {categories
                    .filter((c) => !c.parentId && Number(c.businessCount || 0) > 0)
                    .slice(0, 5)
                    .map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className="popular-tag-btn hero-quick-chip"
                        onClick={() =>
                          updateFilters({
                            searchMode: 'firm',
                            query: '',
                            keyword: '',
                            categoryId: cat.id,
                            subcategoryId: ''
                          })
                        }
                      >
                        {cat.name}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Results Workspace */}
      <section className="search-results-surface">
        <div className="container-search">
          <div className="search-page-grid">
            {/* Desktop Sticky Sidebar */}
            <div className="d-none d-lg-block">
              <FilterSidebar
                idPrefix="desk"
                filters={filters}
                categories={categories}
                onFilterChange={updateFilters}
                onClearFilters={handleClearFilters}
              />
            </div>

            {/* Right Fluid Results Column */}
            <div className="min-w-0">
              {/* Filter Status & View Switch Toolbar */}
              <div className="filter-status-bar">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm d-lg-none"
                      onClick={() => setMobileFiltersOpen(true)}
                    >
                      <SlidersHorizontal size={14} aria-hidden="true" />
                      <span>Filters</span>
                    </button>
                    <span className="filter-count">
                      {loading
                        ? 'Searching Coimbatore businesses...'
                        : results.total > 0
                        ? `Showing ${(results.page - 1) * filters.pageSize + 1}–${(results.page - 1) * filters.pageSize + results.items.length} of ${results.total} businesses (Page ${results.page} of ${results.totalPages})`
                        : 'Showing 0 businesses'}
                    </span>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <span className="text-xs fw-600 text-muted d-none d-sm-inline">Sort By:</span>
                    <select
                      className="quick-pill-select"
                      aria-label="Sort results"
                      value={filters.sortBy}
                      onChange={(e) => updateFilters({ sortBy: e.target.value })}
                    >
                      <option value="relevance">Most Relevant</option>
                      <option value="rating_desc">Highest Rated</option>
                      <option value="recent">Newest Added</option>
                      <option value="name_asc">Name (A–Z)</option>
                    </select>

                    <div className="view-toggle-group" role="group" aria-label="Toggle grid, list, or map view">
                      <button
                        type="button"
                        className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                        onClick={() => setViewMode('grid')}
                      >
                        <LayoutGrid size={14} aria-hidden="true" />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                        onClick={() => setViewMode('list')}
                      >
                        <List size={14} aria-hidden="true" />
                        <span>List</span>
                      </button>
                      <button
                        type="button"
                        className={`view-toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
                        onClick={() => setViewMode('map')}
                      >
                        <MapIcon size={14} aria-hidden="true" />
                        <span>Map</span>
                      </button>
                    </div>

                    <Link to="/register-business" className="btn btn-primary btn-sm">
                      <Plus size={14} aria-hidden="true" />
                      <span>Add Listing</span>
                    </Link>
                  </div>
                </div>

                {activeChips.length > 0 && (
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2 pt-2 border-top">
                    <div className="active-filter-chips">
                      {activeChips.map((chip) => (
                        <button
                          key={chip.key}
                          type="button"
                          className="filter-chip"
                          onClick={() => {
                            if (chip.key === 'verifiedOnly' || chip.key === 'trustedOnly') {
                              updateFilters({ [chip.key]: false });
                            } else if (chip.key === 'minRating') {
                              updateFilters({ minRating: 0 });
                            } else if (chip.key === 'categoryId') {
                              updateFilters({ categoryId: '', subcategoryId: '' });
                            } else {
                              updateFilters({ [chip.key]: '' });
                            }
                          }}
                        >
                          <span>{chip.label}</span>
                          <X size={13} aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="clear-filters-btn"
                      onClick={handleClearFilters}
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              {/* Market Channel (B2B / B2C) & Quick Filter Cards Row */}
              <div className="search-segment-strip mb-3" role="group" aria-label="Filter results by All, B2B, or B2C">
                {TRADE_SEGMENTS.map((seg) => {
                  const active = (filters.tradeSegment || '') === seg.id;
                  return (
                    <button
                      key={seg.id || 'all'}
                      type="button"
                      className={`search-segment-pill ${active ? 'active' : ''}`}
                      onClick={() => updateFilters({ tradeSegment: seg.id })}
                    >
                      {seg.label}
                    </button>
                  );
                })}
              </div>

              <div className="search-quick-pills" role="region" aria-label="Quick listing filters">
                <button
                  type="button"
                  className={`quick-highlight-pill ${filters.sortBy === 'rating_desc' && filters.minRating >= 4.5 ? 'active' : ''}`}
                  onClick={() => {
                    const isActive = filters.sortBy === 'rating_desc' && filters.minRating >= 4.5;
                    updateFilters(
                      isActive
                        ? { sortBy: 'relevance', minRating: 0 }
                        : { sortBy: 'rating_desc', minRating: 4.5 }
                    );
                  }}
                >
                  <span className="qh-icon qh-icon-yellow">
                    <Star size={14} fill="currentColor" aria-hidden="true" />
                  </span>
                  <span>Top Rated Businesses</span>
                </button>

                <button
                  type="button"
                  className={`quick-highlight-pill ${filters.verifiedOnly ? 'active' : ''}`}
                  onClick={() => updateFilters({ verifiedOnly: !filters.verifiedOnly })}
                >
                  <span className="qh-icon qh-icon-green">
                    <Check size={14} strokeWidth={2.8} aria-hidden="true" />
                  </span>
                  <span>Verified Businesses</span>
                </button>

                <button
                  type="button"
                  className={`quick-highlight-pill ${filters.trustedOnly ? 'active' : ''}`}
                  onClick={() => updateFilters({ trustedOnly: !filters.trustedOnly })}
                >
                  <span className="qh-icon qh-icon-blue">
                    <ShieldCheck size={14} aria-hidden="true" />
                  </span>
                  <span>Trusted Listings</span>
                </button>
              </div>

              {/* Smart Search Insights */}
              {results.aiIntent?.hasAIInsights && (filters.query.trim() || filters.keyword.trim()) && (
                <div
                  className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 px-3 py-2"
                  style={{
                    backgroundColor: 'var(--color-primary-tint)',
                    border: '1px solid rgba(15, 76, 129, 0.25)',
                    borderRadius: 10,
                    fontSize: '0.82rem'
                  }}
                >
                  <div className="d-flex align-items-center flex-wrap gap-2">
                    <span className="fw-600 text-primary d-inline-flex align-items-center gap-1">
                      <Tag size={14} aria-hidden="true" /> Smart Match:
                    </span>
                    {results.aiIntent.matchedCategoryNames.map((catName) => (
                      <span key={catName} className="badge badge-primary">
                        {catName}
                      </span>
                    ))}
                    {results.aiIntent.wantsCertified && (
                      <span className="badge badge-verified">Verified / Certified</span>
                    )}
                  </div>
                </div>
              )}

              {searchError && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3" role="alert">
                  <div className="small">
                    <strong>Database Query Failed:</strong> {searchError}
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm bg-white"
                    onClick={() => runSearch(filters)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {loading ? (
                <ListSkeleton count={5} />
              ) : !searchError && results.items.length === 0 ? (
                <EmptyState
                  title="No approved business listings found"
                  description="No approved businesses matched your search or filter selection. Try adjusting your keyword, switching search mode, or lowering minimum rating."
                  actionLabel="Reset All Filters"
                  onAction={handleClearFilters}
                />
              ) : viewMode === 'map' ? (
                <div>
                  <div className="card border shadow-sm overflow-hidden mb-3" aria-label="Address map view for search results">
                    <div className="p-2 px-3 bg-light border-bottom d-flex flex-wrap gap-2 align-items-center">
                      <span className="text-xs fw-700 text-muted">Select Listing for Map:</span>
                      {(results.items || []).map((comp) => {
                        const isSelected = activeMapPin?.company.id === comp.id;
                        return (
                          <button
                            key={comp.id}
                            type="button"
                            className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline bg-white'}`}
                            onClick={() => setSelectedMapCompanyId(comp.id)}
                          >
                            <MapPin size={12} /> {comp.name}
                          </button>
                        );
                      })}
                    </div>

                    {activeMapPin && (() => {
                      const comp = activeMapPin.company;
                      const mapInfo = buildCompanyAddressMap(comp);
                      const masked = maskPhoneLast5(comp.phone);
                      return (
                        <>
                          <iframe
                            key={`search-map-${comp.id}`}
                            title={`Address map for ${comp.name}`}
                            src={mapInfo.embedUrl}
                            width="100%"
                            height="380"
                            style={{ border: 0, display: 'block' }}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                          />
                          <div className="p-3 bg-white border-top">
                            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2">
                              <div className="min-w-0">
                                <div className="small fw-600 text-primary">
                                  {comp.categories?.[0]?.name || comp.businessType}
                                </div>
                                <div className="fw-700 text-truncate">{comp.name}</div>
                                <div className="small text-muted d-flex flex-wrap align-items-center gap-3">
                                  <span className="d-inline-flex align-items-center gap-1">
                                    <MapPin size={12} aria-hidden="true" />
                                    {mapInfo.formattedAddress}
                                  </span>
                                  {masked && (
                                    <span className="d-inline-flex align-items-center gap-1 fw-600 text-dark">
                                      <Phone size={12} className="text-primary" aria-hidden="true" />
                                      {masked}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                                <a
                                  href={mapInfo.externalUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn btn-outline btn-sm"
                                >
                                  <ExternalLink size={13} aria-hidden="true" /> Open Map
                                </a>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => {
                                    CompanyController.recordClick(comp.id, 'call');
                                    setCallState({ company: comp, channel: 'call' });
                                  }}
                                >
                                  <Phone size={13} aria-hidden="true" /> Call
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-enquiry-soft btn-sm"
                                  onClick={() => setEnquiryCompany(comp)}
                                >
                                  <Send size={13} aria-hidden="true" /> Enquiry
                                </button>
                                {user ? (
                                  <Link to={`/company/${comp.slug}`} className="btn btn-outline btn-sm">
                                    View Details
                                  </Link>
                                ) : (
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setAuthPromptCompany(comp)}
                                    title="Sign in to view business details"
                                  >
                                    View Details
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  <Pagination
                    page={results.page}
                    totalPages={results.totalPages}
                    totalCount={results.total}
                    pageSize={filters.pageSize}
                    itemLabel="businesses"
                    pageSizeOptions={PAGE_SIZE_OPTIONS}
                    onPageSizeChange={(nextSize) => {
                      updateFilters({ pageSize: nextSize, page: 1 });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onPageChange={(nextPage) => {
                      updateFilters({ page: nextPage });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              ) : (
                <>
                  {viewMode === 'list' ? (
                    <div className="d-flex flex-column gap-3">
                      {results.items.map((company) => (
                        <CompanyCard
                          key={company.id}
                          company={company}
                          variant="list"
                          activeTradeFilter={filters.tradeSegment}
                          requireAuthForDetails
                          onGuestDetailsClick={(comp) => setAuthPromptCompany(comp)}
                          onEnquiryClick={(comp) => setEnquiryCompany(comp)}
                          onCallClick={(comp, ch) => setCallState({ company: comp, channel: ch || 'call' })}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="search-cards-grid">
                      {results.items.map((company) => (
                        <CompanyCard
                          key={company.id}
                          company={company}
                          variant="compact"
                          activeTradeFilter={filters.tradeSegment}
                          requireAuthForDetails
                          onGuestDetailsClick={(comp) => setAuthPromptCompany(comp)}
                          onEnquiryClick={(comp) => setEnquiryCompany(comp)}
                          onCallClick={(comp, ch) => setCallState({ company: comp, channel: ch || 'call' })}
                        />
                      ))}
                    </div>
                  )}

                  <Pagination
                    page={results.page}
                    totalPages={results.totalPages}
                    totalCount={results.total}
                    pageSize={filters.pageSize}
                    itemLabel="businesses"
                    pageSizeOptions={PAGE_SIZE_OPTIONS}
                    onPageSizeChange={(nextSize) => {
                      updateFilters({ pageSize: nextSize, page: 1 });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onPageChange={(nextPage) => {
                      updateFilters({ page: nextPage });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </>
              )}

              {/* Bottom Grow Your Business CTA Banner */}
              <div className="search-bottom-cta mt-4">
                <div className="d-flex align-items-center gap-3 min-w-0">
                  <span className="search-bottom-cta-icon" aria-hidden="true">
                    <Store size={24} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="h6 fw-700 mb-1" style={{ color: 'var(--color-text-primary)' }}>
                      Grow Your Business with KovaiGrowth
                    </h2>
                    <p className="small text-muted mb-0">
                      Get more customers and be discovered across Coimbatore.
                    </p>
                  </div>
                </div>
                <Link to="/register-business" className="btn btn-primary flex-shrink-0">
                  List Your Business Free
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {mobileFiltersOpen && (
        <div
          className="mobile-filter-drawer-backdrop"
          onClick={() => setMobileFiltersOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile filters"
        >
          <div className="mobile-filter-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="flex-between pb-3 mb-3 border-bottom">
              <span className="fw-700 d-inline-flex align-items-center gap-2">
                <SlidersHorizontal size={16} className="text-primary" aria-hidden="true" />
                Filter Listings
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X size={18} />
              </button>
            </div>
            <FilterSidebar
              idPrefix="mob"
              filters={filters}
              categories={categories}
              onFilterChange={updateFilters}
              onClearFilters={handleClearFilters}
            />
            <button
              type="button"
              className="btn btn-primary w-100 mt-3"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {results.total} Results
            </button>
          </div>
        </div>
      )}

      <EnquiryModal
        isOpen={Boolean(enquiryCompany)}
        onClose={() => setEnquiryCompany(null)}
        company={enquiryCompany}
      />

      <CallModal
        isOpen={Boolean(callState.company)}
        onClose={() => setCallState({ company: null, channel: 'call' })}
        company={callState.company}
        initialChannel={callState.channel}
      />

      <SignInPromptModal
        isOpen={Boolean(authPromptCompany)}
        onClose={() => setAuthPromptCompany(null)}
        company={authPromptCompany}
      />
    </div>
  );
}
