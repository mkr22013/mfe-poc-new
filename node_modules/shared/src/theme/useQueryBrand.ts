import { useMemo } from 'react';

export type Brand = 'pbc' | 'lwac';

export const useQueryBrand = (): Brand => {
  return useMemo(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const lob = urlParams.get('lob');
    if (lob === 'lwac') {
      return 'lwac';
    }
    return 'pbc'; // default
  }, []);
};