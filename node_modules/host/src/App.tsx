import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ShellLayout } from '../../shared/src/layout/ShellLayout';
import Home from './pages/Home';
import BenefitsHost from './pages/BenefitsHost';
import CallbackPage from './pages/CallbackPage';

const App: React.FC = () => {
  return (
    <ShellLayout showChrome={true}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/benefits" element={<BenefitsHost />} />
        <Route path="/callback" element={<CallbackPage />} />
      </Routes>
    </ShellLayout>
  );
};

export default App;
