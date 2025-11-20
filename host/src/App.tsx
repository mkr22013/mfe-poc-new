import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ShellLayout, BrandThemeProvider } from '../../shared/src/index';
import Home from './pages/Home';
import BenefitsHost from './pages/BenefitsHost';
import ClaimsHost from './pages/ClaimsHost';
import CallbackPage from './pages/CallbackPage';

const App: React.FC = () => {
  return (
    <BrandThemeProvider>
      <ShellLayout showChrome={true} showNavigation={true}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/benefits" element={<BenefitsHost />} />
          <Route path="/claims" element={<ClaimsHost />} />
          <Route path="/callback" element={<CallbackPage />} />
        </Routes>
      </ShellLayout>
    </BrandThemeProvider>
  );
};

export default App;
