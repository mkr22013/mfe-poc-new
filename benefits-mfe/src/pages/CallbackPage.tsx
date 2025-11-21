import React, { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';

const CallbackPage: React.FC = () => {
  const { isLoading, error } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('[CallbackPage] State:', { isLoading, hasError: !!error });
    
    if (!isLoading && !error) {
      // If a return path was saved prior to redirect, go there (preserves ?lob)
      try {
        const returnTo = sessionStorage.getItem('postLoginReturnTo');
        console.log('[CallbackPage] Stored returnTo:', returnTo);
        console.log('[CallbackPage] Current URL:', window.location.href);
        console.log('[CallbackPage] URL search params:', window.location.search);
        
        if (returnTo) {
          sessionStorage.removeItem('postLoginReturnTo');
          console.log('[CallbackPage] Navigating to saved path:', returnTo);
          navigate(returnTo, { replace: true });
          return;
        }
      } catch (e) {
        console.error('[CallbackPage] SessionStorage error:', e);
      }
      console.log('[CallbackPage] No returnTo found, navigating to /');
      navigate('/', { replace: true });
    }
  }, [isLoading, error, navigate]);

  if (error) {
    console.error('[CallbackPage] ❌ Authentication Error:', {
      message: error.message,
      error: error,
      url: window.location.href,
      urlParams: new URLSearchParams(window.location.search).toString(),
      sessionReturnTo: sessionStorage.getItem('postLoginReturnTo'),
    });
    
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Authentication Error</h2>
        <p style={{ color: 'red', fontWeight: 'bold' }}>{error.message}</p>
        <details style={{ marginTop: '1rem', textAlign: 'left', maxWidth: '600px', margin: '1rem auto' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>Error Details (click to expand)</summary>
          <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
            {JSON.stringify({
              message: error.message,
              name: error.name,
              currentUrl: window.location.href,
              savedReturnPath: sessionStorage.getItem('postLoginReturnTo'),
            }, null, 2)}
          </pre>
        </details>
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
