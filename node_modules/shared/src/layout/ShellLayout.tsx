import React, { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface ShellLayoutProps {
  children: ReactNode;
  showChrome?: boolean;
}

/**
 * ShellLayout - Common layout for all MFEs
 * 
 * showChrome = true  → Show header and footer (standalone mode)
 * showChrome = false → Hide header/footer (embedded in host)
 */
export const ShellLayout: React.FC<ShellLayoutProps> = ({ children, showChrome = true }) => {
  if (!showChrome) {
    return <>{children}</>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main style={{ flex: 1, padding: '2rem' }}>{children}</main>
      <Footer />
    </div>
  );
};
