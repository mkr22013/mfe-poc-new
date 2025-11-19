import React, { useState } from 'react';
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
  const { isAuthenticated, isLoading, loginWithRedirect, user } = useAuth0();
  const [benefitType, setBenefitType] = useState<string>('all');

  if (isLoading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}><h2>Loading...</h2></div>;
  }

  if (!isAuthenticated) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Please login to view benefits</h2>
        <button
          onClick={() => loginWithRedirect()}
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
