import React, { createContext, useContext, ReactNode } from 'react';
import { Brand, useQueryBrand } from './useQueryBrand';

export interface Theme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
}

const themes: Record<Brand, Theme> = {
  pbc: {
    primaryColor: '#007bff', // Blue
    secondaryColor: '#6c757d',
    backgroundColor: '#ffffff',
    textColor: '#212529',
  },
  lifewise: {
    primaryColor: '#dc3545', // Red
    secondaryColor: '#6c757d',
    backgroundColor: '#ffffff',
    textColor: '#212529',
  },
};

interface BrandThemeContextType {
  brand: Brand;
  theme: Theme;
}

const BrandThemeContext = createContext<BrandThemeContextType | undefined>(undefined);

interface BrandThemeProviderProps {
  children: ReactNode;
  brand?: Brand;
}

export const BrandThemeProvider: React.FC<BrandThemeProviderProps> = ({ children, brand }) => {
  // Always call hooks unconditionally (React rules of hooks)
  // But only use the result if brand prop is not provided
  const queryBrand = useQueryBrand();
  const currentBrand = brand ?? queryBrand;
  const theme = themes[currentBrand];

  return (
    <BrandThemeContext.Provider value={{ brand: currentBrand, theme }}>
      {children}
    </BrandThemeContext.Provider>
  );
};

export const useBrand = (): BrandThemeContextType => {
  const context = useContext(BrandThemeContext);
  if (!context) {
    throw new Error('useBrand must be used within a BrandThemeProvider');
  }
  return context;
};