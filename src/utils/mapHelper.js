/**
 * Builds an interactive map embed URL and external Google Maps link
 * directly from a company's database branch address / coordinates for its ID.
 */
export function buildCompanyAddressMap(company, branch = null) {
  const b = branch || company?.primaryBranch || company?.branches?.[0] || {};
  const hasCoords = Boolean(b.latitude && b.longitude);
  const fullAddress = [
    b.addressLine,
    b.area,
    b.city,
    b.district,
    b.state || 'Tamil Nadu',
    b.pincode
  ]
    .filter((v) => v && !['not provided', 'n/a', 'na', 'none', '-'].includes(String(v).trim().toLowerCase()))
    .join(', ');

  const queryTarget = hasCoords
    ? `${b.latitude},${b.longitude}`
    : [company?.name, fullAddress || 'Coimbatore, Tamil Nadu'].filter(Boolean).join(', ');

  return {
    companyId: company?.id || '',
    branchId: b.id || 'primary',
    hasCoords,
    formattedAddress: fullAddress || `${company?.name || 'Business'}, Coimbatore, Tamil Nadu`,
    embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(queryTarget)}&z=15&output=embed`,
    externalUrl:
      b.mapUrl?.trim() ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryTarget)}`
  };
}
