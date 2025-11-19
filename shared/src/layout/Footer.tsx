import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        background: '#2C2F33',
        color: 'white',
        padding: '1rem 2rem',
        textAlign: 'center',
      }}
    >
      <p style={{ margin: 0 }}>
        © 2025 MFE POC - Vite Module Federation + Auth0 + React 18
      </p>
    </footer>
  );
};
