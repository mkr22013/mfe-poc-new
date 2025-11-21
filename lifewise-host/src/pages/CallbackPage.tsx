import React, { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';

const CallbackPage: React.FC = () => {
  const { isLoading, error, getAccessTokenSilently, getIdTokenClaims, user } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    const processCallback = async () => {
      if (!isLoading && !error) {
        console.log('='.repeat(80));
        console.log('[Lifewise CallbackPage] 🎉 Authentication Successful');
        console.log('='.repeat(80));
        
        try {
          // Get Access Token
          const accessToken = await getAccessTokenSilently();
          console.log('[Lifewise CallbackPage] 📝 Access Token:', accessToken);
          
          // Parse Access Token (JWT format: header.payload.signature)
          const tokenParts = accessToken.split('.');
          if (tokenParts.length === 3) {
            const header = JSON.parse(atob(tokenParts[0]));
            const payload = JSON.parse(atob(tokenParts[1]));
            
            console.log('[Lifewise CallbackPage] 🔐 Access Token Details:');
            console.log('  Header:', header);
            console.log('  Payload:', payload);
            console.log('  - Issuer (iss):', payload.iss);
            console.log('  - Subject (sub):', payload.sub);
            console.log('  - Audience (aud):', payload.aud);
            console.log('  - Issued At (iat):', new Date(payload.iat * 1000).toLocaleString());
            console.log('  - Expires At (exp):', new Date(payload.exp * 1000).toLocaleString());
            console.log('  - Scopes:', payload.scope);
          }
          
          // Get ID Token Claims
          const idTokenClaims = await getIdTokenClaims();
          console.log('[Lifewise CallbackPage] 🆔 ID Token Claims:', idTokenClaims);
          
          // Get User Info
          console.log('[Lifewise CallbackPage] 👤 User Info:', user);
          console.log('  - Email:', user?.email);
          console.log('  - Name:', user?.name);
          console.log('  - User ID:', user?.sub);
          
          console.log('='.repeat(80));
          
        } catch (tokenError) {
          console.error('[Lifewise CallbackPage] ❌ Failed to get token:', tokenError);
        }
        
        const returnTo = sessionStorage.getItem('postLoginReturnTo') || '/';
        console.log('[Lifewise CallbackPage] Navigating to:', returnTo);
        sessionStorage.removeItem('postLoginReturnTo');
        navigate(returnTo, { replace: true });
      }
    };
    
    processCallback();
  }, [isLoading, error, navigate, getAccessTokenSilently, getIdTokenClaims, user]);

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
