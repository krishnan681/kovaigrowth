import React from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { formatPrice } from '../../../utils/formatHelper';
import { createProductSvg } from '../../../utils/imageHelper';
import { isRealImageUrl } from '../../../utils/tierLimitsHelper';

export function ProductCard({ product, showCompanyLink = false, onEnquiry }) {
  const hasRealPhoto = isRealImageUrl(product.imageUrl);
  const imageSrc = hasRealPhoto
    ? product.imageUrl
    : createProductSvg(product.name, product.type || 'Product');
  const priceLabel = formatPrice(product.priceRange);
  const priceWithUnit =
    product.priceRange && product.unit && !String(product.priceRange).toLowerCase().includes(String(product.unit).toLowerCase())
      ? `${priceLabel} / ${product.unit}`
      : priceLabel;

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
      <div
        style={{
          height: 165,
          backgroundColor: hasRealPhoto ? '#FFFFFF' : 'var(--color-bg-light)',
          padding: hasRealPhoto ? '0.4rem' : 0,
          overflow: 'hidden',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: hasRealPhoto ? 'contain' : 'cover',
            objectPosition: 'center'
          }}
        />
      </div>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '0.5rem' }}>
        <div className="flex-between gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-1">
            <span className="badge badge-neutral">{product.type}</span>
            {product.isPopular && <span className="badge badge-primary">Popular</span>}
          </div>
          {product.moq && <span className="text-xs text-muted">MOQ: {product.moq}</span>}
        </div>

        <h3 style={{ fontSize: '1rem', margin: 0 }}>{product.name}</h3>

        {showCompanyLink && product.companyName && (
          <Link
            to={`/company/${product.companySlug}`}
            className="text-xs fw-600 text-primary"
          >
            {product.companyName}
          </Link>
        )}

        <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.55, margin: 0, flex: 1 }}>
          {product.description || 'Detailed specifications available on enquiry.'}
        </p>

        <div
          style={{
            marginTop: '0.5rem',
            paddingTop: '0.65rem',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem'
          }}
        >
          <span className="fw-600 text-sm text-primary">
            {priceWithUnit}
          </span>

          {onEnquiry && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onEnquiry(product)}
            >
              <Send size={13} />
              Enquire
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
