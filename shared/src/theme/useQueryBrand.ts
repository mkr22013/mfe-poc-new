import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export type Brand = 'pbc' | 'lifewise';

/**
 * Hook to detect brand from URL query parameter
 * Safe to call - will catch errors if used outside Router context
 */
export const useQueryBrand = (): Brand => {
  let location: ReturnType<typeof useLocation> | undefined;
  let isInsideRouter = true;
  
  try {
    location = useLocation();
  } catch (e) {
    // Outside Router context - just use window.location
    isInsideRouter = false;
    location = undefined;
    console.log('[useQueryBrand] Not in Router context, using window.location');
  }
  
  const [brand, setBrand] = useState<Brand>(() => {
    // Initial brand detection from window.location (works everywhere)
    const urlParams = new URLSearchParams(window.location.search);
    const lob = urlParams.get('lob');
    console.log('[useQueryBrand] Initial detection - lob from URL:', lob);
    return lob === 'lifewise' ? 'lifewise' : 'pbc';
  });

  useEffect(() => {
    if (!isInsideRouter || !location) {
      // If not inside Router, we can't react to location changes
      // Brand will stay as initially detected
      return;
    }
    
    // Update brand whenever location changes
    const urlParams = new URLSearchParams(location.search);
    const lob = urlParams.get('lob');
    const detectedBrand = lob === 'lifewise' ? 'lifewise' : 'pbc';
    
    console.log('[useQueryBrand] Location changed:', location.pathname + location.search);
    console.log('[useQueryBrand] Detected brand:', detectedBrand);
    
    if (brand !== detectedBrand) {
      console.log('[useQueryBrand] Brand changed from', brand, 'to', detectedBrand);
      setBrand(detectedBrand);
    }
  }, [location, isInsideRouter, brand]);

  return brand;
};