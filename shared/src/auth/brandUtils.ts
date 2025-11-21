/**
 * Brand Detection Utilities
 * 
 * Detects brand from 'lob' query parameter:
 * - ?lob=pbc → PBC brand
 * - ?lob=lifewise → Lifewise brand
 * - missing/invalid → defaults to PBC
 */

export type Brand = 'pbc' | 'lifewise';

/**
 * Get brand from URL query parameter
 * Reads 'lob' from window.location.search
 * Defaults to 'pbc' if missing or invalid
 */
export const getBrandFromLocation = (): Brand => {
  const params = new URLSearchParams(window.location.search);
  const lob = params.get('lob');
  
  if (lob === 'lifewise') {
    console.log('[Brand] Detected: lifewise');
    return 'lifewise';
  }
  
  // Default to PBC for any other value or missing param
  console.log('[Brand] Detected: pbc (default)');
  return 'pbc';
};

/**
 * Get brand from props or fallback to URL detection
 * Used in MFE mount functions where brand might be passed as prop
 */
export const getBrand = (propBrand?: Brand): Brand => {
  if (propBrand && (propBrand === 'pbc' || propBrand === 'lifewise')) {
    console.log(`[Brand] Using prop: ${propBrand}`);
    return propBrand;
  }
  
  return getBrandFromLocation();
};
