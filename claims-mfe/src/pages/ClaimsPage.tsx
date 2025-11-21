import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import ClaimsFilter from '../components/ClaimsFilter';

/**
 * Claims Page - Main page for Claims MFE
 * 
 * SECURITY NOTE:
 * - Uses getAccessTokenSilently() to validate Auth0 session
 * - Does NOT accept tokens from props or parent
 * - Authenticates independently with Auth0
 */
const ClaimsPage: React.FC = () => {
  const { isAuthenticated, isLoading, loginWithRedirect, user, getAccessTokenSilently } = useAuth0();
  const [claimType, setClaimType] = useState<string>('all');
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Attempt silent authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (isLoading) return; // Wait for Auth0 to initialize
      
      if (!isAuthenticated) {
        try {
          // Try silent authentication first (checks for existing session)
          await getAccessTokenSilently();
          console.log('[ClaimsPage] Silent auth successful');
        } catch (error) {
          console.log('[ClaimsPage] Silent auth failed, user needs to login:', error);
        }
      }
      
      setCheckingAuth(false);
    };

    checkAuth();
  }, [isLoading, isAuthenticated, getAccessTokenSilently]);

  // Show loading while Auth0 initializes or checking auth
  if (isLoading || checkingAuth) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}><h2>Loading...</h2></div>;
  }

  // Only show login prompt after silent auth has been attempted and failed
  if (!isAuthenticated) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Please login to view claims</h2>
        <button
          onClick={() => {
            try { sessionStorage.setItem('postLoginReturnTo', window.location.pathname + window.location.search); } catch (e) {}
            // Ensure the standalone Claims app uses its own redirect URI so the callback
            // lands back on this origin (avoids mismatched-origin invalid_state errors).
            loginWithRedirect({ authorizationParams: { redirect_uri: import.meta.env.VITE_AUTH0_REDIRECT_URI } });
          }}
          style={{
            padding: '1rem 2rem',
            background: '#5865F2',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            marginTop: '1rem',
          }}
        >
          Login
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1>Claims Dashboard 📋</h1>
      <p style={{ fontSize: '1.1rem', color: '#666' }}>
        Welcome, <strong>{user?.email || user?.name}</strong>!
      </p>

      <div style={{ marginTop: '2rem' }}>
        <ClaimsFilter selectedType={claimType} onTypeChange={setClaimType} />
      </div>

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f9f9f9', borderRadius: '8px' }}>
        <h3>🎉 Claims MFE is working!</h3>
        <ul>
          <li>✅ Authenticated with Auth0 independently</li>
          <li>✅ Sharing React instance with host (no hook errors)</li>
          <li>✅ Can run standalone or embedded in host</li>
          <li>✅ No tokens passed from host (security best practice)</li>
        </ul>
      </div>
    </div>
  );
};

export default ClaimsPage;
