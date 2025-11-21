import React, { useEffect, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link } from 'react-router-dom';
import { listenForLogout, useBrand } from '../../../shared/src/index';

const Home: React.FC = () => {
  const { isAuthenticated, isLoading, user, loginWithRedirect } = useAuth0();
  const { theme } = useBrand();
  const hasSetupListener = useRef(false);

  // Listen for logout events from embedded MFEs (same window only)
  useEffect(() => {
    // Only setup once
    if (hasSetupListener.current) return;
    
    const cleanup = listenForLogout(() => {
      // Force reload to clear state after receiving logout event
      window.location.href = window.location.origin;
    });

    hasSetupListener.current = true;

    return () => {
      hasSetupListener.current = false;
      cleanup();
    };
  }, []);

  // Preserve query parameters in navigation links
  const getLinkWithQuery = (path: string) => {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.toString();
    return query ? `${path}?${query}` : path;
  };

  if (isLoading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}><h2>Loading...</h2></div>;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1>Welcome to MFE App Authentication with Auth0 🎉</h1>
      
      {isAuthenticated && user ? (
        <>
          <p style={{ fontSize: '1.2rem' }}>
            Hello, <strong>{user.email || user.name}</strong>!
          </p>
          
          <div style={{ marginTop: '2rem' }}>
            <h2>Available Micro-Frontends:</h2>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <Link
                to={getLinkWithQuery("/benefits")}
                style={{
                  display: 'inline-block',
                  padding: '1rem 2rem',
                  background: theme.primaryColor,
                  color: theme.textColor,
                  textDecoration: 'none',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                }}
              >
                📋 Benefits MFE
              </Link>
              <Link
                to={getLinkWithQuery("/claims")}
                style={{
                  display: 'inline-block',
                  padding: '1rem 2rem',
                  background: theme.primaryColor,
                  color: theme.textColor,
                  textDecoration: 'none',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                }}
              >
                📄 Claims MFE
              </Link>
            </div>
          </div>

          <div style={{ marginTop: '3rem', padding: '1rem', background: '#f0f0f0', borderRadius: '8px' }}>
            <h3>Architecture Highlights:</h3>
            <ul>
              <li>✅ Host, Benefits, and Claims MFEs share a single React instance</li>
              <li>✅ Each MFE authenticates independently with Auth0</li>
              <li>✅ No tokens passed between apps (security best practice)</li>
              <li>✅ Each MFE works standalone AND embedded</li>
              <li>✅ Independent build and deployment per MFE</li>
              <li>✅ Single logout clears all MFE sessions (SSO)</li>
            </ul>
          </div>
        </>
      ) : (
        <>
          <p style={{ fontSize: '1.2rem' }}>
            Please login to access the micro-frontends.
          </p>
          <button
            onClick={() => {
              try {
                sessionStorage.setItem('postLoginReturnTo', window.location.pathname + window.location.search);
              } catch (e) {}
              loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
            }}
            style={{
              padding: '1rem 2rem',
              background: theme.primaryColor,
              color: theme.textColor,
              border: 'none',
              borderRadius: '8px',
              fontSize: '1.1rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Login with Auth0
          </button>
        </>
      )}
    </div>
  );
};

export default Home;
