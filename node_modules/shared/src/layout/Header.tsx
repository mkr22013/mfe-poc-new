import React, { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link, useLocation } from 'react-router-dom';
import { performLogout, listenForLogout } from '../auth/logoutManager';
import { useBrand } from '../theme/BrandThemeProvider';

interface HeaderProps {
  showNavigation?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ showNavigation = false }) => {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout } = useAuth0();
  const { theme, brand } = useBrand();
  const location = useLocation();

  // Listen for logout events from other MFEs or tabs
  useEffect(() => {
    const cleanup = listenForLogout(() => {
      // Force reload to clear state after receiving logout event
      window.location.href = window.location.origin;
    });

    return cleanup;
  }, []);

  const handleLogout = async () => {
    await performLogout(logout, window.location.origin);
  };

  /**
   * Preserve 'lob' query parameter in navigation links
   * This ensures brand stays consistent across navigation
   */
  const getLinkWithBrand = (path: string) => {
    // If brand is lifewise, always add lob=lifewise
    if (brand === 'lifewise') {
      return `${path}?lob=lifewise`;
    }
    
    // For PBC or default, check if lob exists in current URL
    const params = new URLSearchParams(location.search);
    const lob = params.get('lob');
    
    if (lob) {
      return `${path}?lob=${lob}`;
    }
    
    return path; // Default to PBC (no lob param needed)
  };

  const brandName = brand === 'lifewise' ? 'Lifewise' : 'PBC';

  return (
    <header
      style={{
        background: theme.primaryColor,
        color: 'white',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>
          🏠 {brandName} MFE App Authentication with Auth0
        </h1>
        {showNavigation && (
          <nav style={{ display: 'flex', gap: '1rem' }}>
            <Link to={getLinkWithBrand("/")} style={{ color: 'white', textDecoration: 'none' }}>
              Home
            </Link>
            <Link to={getLinkWithBrand("/benefits")} style={{ color: 'white', textDecoration: 'none' }}>
              Benefits
            </Link>
            <Link to={getLinkWithBrand("/claims")} style={{ color: 'white', textDecoration: 'none' }}>
              Claims
            </Link>
          </nav>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {isLoading ? (
          <span>Loading...</span>
        ) : isAuthenticated && user ? (
          <>
            <span>👤 {user.email || user.name}</span>
            <button
              onClick={handleLogout}
              style={{
                background: 'white',
                color: theme.primaryColor,
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <button
            onClick={() => {
              try {
                // Save the current full path (including query) in sessionStorage as a fallback
                sessionStorage.setItem('postLoginReturnTo', window.location.pathname + window.location.search);
              } catch (e) {
                // ignore
              }
              // Prefer passing appState to Auth0 so it returns correctly
              loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
            }}
            style={{
              background: 'white',
              color: theme.primaryColor,
              border: `2px solid ${theme.primaryColor}`,
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Login
          </button>
        )}
      </div>
    </header>
  );
};