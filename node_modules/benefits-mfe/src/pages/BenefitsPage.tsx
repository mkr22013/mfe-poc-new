import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import BenefitsFilter from '../components/BenefitsFilter';

/**
 * Benefits Page - Main page for Benefits MFE
 * 
 * SECURITY NOTE:
 * - Uses getAccessTokenSilently() to validate Auth0 session
 * - Does NOT accept tokens from props or parent
 * - Authenticates independently with Auth0
 */
const BenefitsPage: React.FC = () => {
  const { isAuthenticated, isLoading, loginWithRedirect, user, getAccessTokenSilently } = useAuth0();
  const [benefitType, setBenefitType] = useState<string>('all');
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Extract lob from URL
  const urlParams = new URLSearchParams(window.location.search);
  const lob = urlParams.get('lob') || 'pbc';

  // Attempt silent authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (isLoading) return; // Wait for Auth0 to initialize
      
      if (!isAuthenticated) {
        try {
          // Try silent authentication first (checks for existing session)
          console.log('[BenefitsPage] Attempting silent auth for brand:', lob);
          await getAccessTokenSilently();
          console.log('[BenefitsPage] ✅ Silent auth successful');
        } catch (error) {
          console.log('[BenefitsPage] ⚠️ Silent auth failed, user needs to login:', error);
        }
      }
      
      setCheckingAuth(false);
    };

    checkAuth();
  }, [isLoading, isAuthenticated, getAccessTokenSilently, lob]);

  // Show loading while Auth0 initializes or checking auth
  if (isLoading || checkingAuth) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}><h2>Loading...</h2></div>;
  }

  // Only show login prompt after silent auth has been attempted and failed
  if (!isAuthenticated) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Please login to view benefits</h2>
           <button
             onClick={() => {
               const returnPath = window.location.pathname + window.location.search;
               
               console.log('[BenefitsPage] 🚀 Starting Login Flow');
               console.log('[BenefitsPage] Current URL:', window.location.href);
               console.log('[BenefitsPage] Detected LOB:', lob);
               console.log('[BenefitsPage] Return path being saved:', returnPath);
               console.log('[BenefitsPage] Redirect URI from env:', import.meta.env.VITE_AUTH0_REDIRECT_URI);
               
               // Save both returnTo AND lob so they survive the Auth0 redirect
               sessionStorage.setItem('postLoginReturnTo', returnPath);
               sessionStorage.setItem('authLob', lob);
               console.log('[BenefitsPage] ✅ Saved to sessionStorage:', { returnPath, lob });
               
               // Pass lob in appState so Auth0 returns it to us
               const redirectConfig = { 
                 authorizationParams: { 
                   redirect_uri: import.meta.env.VITE_AUTH0_REDIRECT_URI 
                 },
                 appState: {
                   returnTo: returnPath,
                   lob: lob  // Critical: preserve brand through redirect
                 }
               };
               console.log('[BenefitsPage] Calling loginWithRedirect with:', redirectConfig);
               loginWithRedirect(redirectConfig);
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
      <h1>Benefits Dashboard 📋</h1> 
      <p style={{ fontSize: '0.9rem', color: '#888' }}>Brand: {lob}</p>
      <p style={{ fontSize: '1.1rem', color: '#666' }}>
        Welcome, <strong>{user?.email || user?.name}</strong>!
      </p>

      <div style={{ marginTop: '2rem' }}>
        <BenefitsFilter selectedType={benefitType} onTypeChange={setBenefitType} />
      </div>

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f9f9f9', borderRadius: '8px' }}>
        <h3>🎉 Benefits MFE is working!</h3>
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

export default BenefitsPage;
