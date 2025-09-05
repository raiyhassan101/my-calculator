import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import MortgagePayoffCalculator from './pages/calculators/MortgagePayoffCalculator';
import HELOCCalculator from './pages/calculators/HELOCCalculator';
import BusinessLoanCalculator from './pages/calculators/BusinessLoanCalculator';
import AutoLoanCalculator from './pages/calculators/AutoLoanCalculator';
import PersonalLoanCalculator from './pages/calculators/PersonalLoanCalculator';
import SitemapPage from './pages/SitemapPage';
import RobotsPage from './pages/RobotsPage';
import ScrollToTop from './components/ScrollToTop';
import LoanCalculationGuide from './pages/LoanCalculationGuide';

function App() {
  return (
    <HelmetProvider>
      <Router>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/calculators/mortgage-payoff-calculator" element={<MortgagePayoffCalculator />} />
            <Route path="/calculators/heloc-calculator" element={<HELOCCalculator />} />
            <Route path="/calculators/business-loan-calculator" element={<BusinessLoanCalculator />} />
            <Route path="/calculators/auto-loan-calculator" element={<AutoLoanCalculator />} />
            <Route path="/calculators/personal-loan-calculator" element={<PersonalLoanCalculator />} />
            <Route path="/sitemap.xml" element={<SitemapPage />} />
            <Route path="/robots.txt" element={<RobotsPage />} />
            <Route path="/loan-calculation-guide" element={<LoanCalculationGuide />} />
          </Routes>
        </Layout>
      </Router>
    </HelmetProvider>
  );
}

export default App;