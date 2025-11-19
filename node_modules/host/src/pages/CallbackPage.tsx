import React, { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';

const CallbackPage: React.FC = () => {
  const { isLoading, error } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !error) {
      const returnTo = sessionStorage.getItem('postLoginReturnTo') || '/';
      sessionStorage.removeItem('postLoginReturnTo');
      navigate(returnTo, { replace: true });
    }
  }, [isLoading, error, navigate]);

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Authentication Error</h2>
        <p style={{ color: 'red' }}>{error.message}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>Processing authentication...</h2>
    </div>
  );
};

export default CallbackPage;
