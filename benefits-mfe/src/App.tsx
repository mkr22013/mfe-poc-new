import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ShellLayout, BrandThemeProvider } from '../../shared/src/index';
import BenefitsPage from './pages/BenefitsPage';
import CallbackPage from './pages/CallbackPage';

interface AppProps {
  showChrome?: boolean;
  initialPath?: string;
}

const App: React.FC<AppProps> = ({ showChrome = false }) => {
  return (
    <BrandThemeProvider>
      <ShellLayout showChrome={showChrome}>
        <Routes>
          <Route path="/" element={<BenefitsPage />} />
          <Route path="/callback" element={<CallbackPage />} />
        </Routes>
      </ShellLayout>
    </BrandThemeProvider>
  );
};

export default App;
