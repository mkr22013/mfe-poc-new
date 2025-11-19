/**
 * Centralized Logout Manager
 * 
 * For embedded MFEs (same window), logout works via custom events
 * For standalone MFEs (different origins/tabs), each logs out independently
 * 
 * This is the practical approach - no flickering, no polling overhead
 */

const STORAGE_KEYS_PREFIX = '@@auth0spajs@@';
const LOGOUT_EVENT = 'mfe-logout';

/**
 * Clear all Auth0 data from localStorage
 */
export const clearAuthStorage = () => {
  const keys = Object.keys(localStorage);
  keys.forEach(key => {
    if (key.startsWith(STORAGE_KEYS_PREFIX)) {
      localStorage.removeItem(key);
    }
  });
  
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
  
  console.log('[Logout Manager] Cleared all auth storage');
};

/**
 * Broadcast logout to embedded MFEs (same window)
 */
export const broadcastLogout = () => {
  const event = new CustomEvent(LOGOUT_EVENT, {
    detail: { timestamp: Date.now() }
  });
  window.dispatchEvent(event);
  console.log('[Logout Manager] Broadcasted logout to embedded MFEs');
};

/**
 * Perform complete logout
 */
export const performLogout = async (
  auth0Logout: (options: any) => void,
  returnTo: string = window.location.origin
) => {
  console.log('[Logout Manager] Initiating logout...');
  
  // 1. Broadcast to embedded MFEs (same window)
  broadcastLogout();
  
  // 2. Clear local storage
  clearAuthStorage();
  
  // 3. Logout from Auth0
  auth0Logout({
    logoutParams: {
      returnTo,
      federated: true
    }
  });
};

/**
 * Listen for logout events from embedded MFEs (same window only)
 */
export const listenForLogout = (callback: () => void) => {
  const handleLogoutEvent = () => {
    console.log('[Logout Manager] Logout event received');
    clearAuthStorage();
    callback();
  };
  
  window.addEventListener(LOGOUT_EVENT, handleLogoutEvent);
  
  // Return cleanup function
  return () => {
    window.removeEventListener(LOGOUT_EVENT, handleLogoutEvent);
  };
};

/**
 * Placeholder functions for backward compatibility
 */
export const notifyBackendLogin = async () => {
  // No-op - backend coordination removed
  return true;
};

export const monitorAuth0Session = () => {
  // No-op - no monitoring needed
  return () => {};
};
