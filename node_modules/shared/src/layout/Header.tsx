import React, { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link } from 'react-router-dom';
import { performLogout, listenForLogout } from '../auth/logoutManager';
import { useBrand } from '../theme/BrandThemeProvider';

interface HeaderProps {
  showNavigation?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ showNavigation = false }) => {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout } = useAuth0();
  const { theme } = useBrand();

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

  // Preserve query parameters in navigation links
  const getLinkWithQuery = (path: string) => {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.toString();
    return query ? `${path}?${query}` : path;
  };

  return (
    <header
      style={{
        background: theme.primaryColor,
        color: theme.textColor,
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>🏠 MFE App Authentication with Auth0</h1>
        {showNavigation && (
          <nav style={{ display: 'flex', gap: '1rem' }}>
            <Link to={getLinkWithQuery("/")} style={{ color: theme.textColor, textDecoration: 'none' }}>
              Home
            </Link>
            <Link to={getLinkWithQuery("/benefits")} style={{ color: theme.textColor, textDecoration: 'none' }}>
              Benefits
            </Link>
            <Link to={getLinkWithQuery("/claims")} style={{ color: theme.textColor, textDecoration: 'none' }}>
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
                background: theme.secondaryColor,
                color: theme.textColor,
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
            onClick={() => loginWithRedirect()}
            style={{
              background: theme.secondaryColor,
              color: theme.textColor,
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Login
          </button>
        )}
      </div>
    </header>
  );
};