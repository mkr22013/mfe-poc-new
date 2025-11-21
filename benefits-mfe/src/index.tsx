import { mount } from './mfeEntry';
import './index.css';
import { getBrandFromLocation } from '../../shared/src/auth/brandUtils';

/**
 * Benefits MFE Standalone Entry Point
 * 
 * This entry is used when Benefits MFE runs independently (port 3001 for PBC, 6001 for Lifewise)
 * 
 * BRAND DETECTION:
 * - Reads 'lob' query parameter from URL
 * - ?lob=pbc → Uses PBC Auth0 config
 * - ?lob=lifewise → Uses Lifewise Auth0 config
 * - missing → Defaults to PBC
 * 
 * SECURITY:
 * - Each brand authenticates with its own Auth0 domain/client
 * - No tokens are shared or passed
 * - Auth0Provider is initialized with brand-specific config
 */
const root = document.getElementById('root');

if (root) {
  // Detect brand from URL first
  let brand = getBrandFromLocation();
  
  // If we're on the callback page (no lob in URL), check sessionStorage
  // This preserves the brand through the Auth0 redirect
  if (window.location.pathname === '/callback') {
    const savedLob = sessionStorage.getItem('authLob');
    if (savedLob === 'lifewise' || savedLob === 'pbc') {
      console.log(`[Benefits MFE] Callback: restoring brand from sessionStorage: ${savedLob}`);
      brand = savedLob as any;
    }
  }
  
  console.log(`[Benefits MFE] Starting in STANDALONE mode with brand: ${brand}`);

  mount(root, {
    initialPath: '/',
    showChrome: true,  // Show header/footer in standalone mode
    embedded: false,
    lob: brand, // Pass brand to mount function
  });
}
