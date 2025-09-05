import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calculator, Menu, X } from 'lucide-react';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const calculators = [
    { name: 'Mortgage Payoff', path: '/calculators/mortgage-payoff-calculator' },
    { name: 'HELOC', path: '/calculators/heloc-calculator' },
    { name: 'Business Loan', path: '/calculators/business-loan-calculator' },
    { name: 'Auto Loan', path: '/calculators/auto-loan-calculator' },
    { name: 'Personal Loan', path: '/calculators/personal-loan-calculator' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <Calculator className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">FinanceCalc</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8" aria-label="Primary">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              Home
            </Link>
            {calculators.map((calc) => (
              <Link
                key={calc.path}
                to={calc.path}
                className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                  isActive(calc.path) ? 'text-blue-600' : 'text-gray-700'
                }`}
              >
                {calc.name}
              </Link>
            ))}
            <Link
              to="/loan-calculation-guide"
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/loan-calculation-guide') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              Loan Guide
            </Link>
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200" aria-label="Mobile Navigation">
            <div className="flex flex-col space-y-2">
              <Link
                to="/"
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive('/') 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              {calculators.map((calc) => (
                <Link
                  key={calc.path}
                  to={calc.path}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive(calc.path)
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {calc.name}
                </Link>
              ))}
              <Link
                to="/loan-calculation-guide"
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive('/loan-calculation-guide')
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Loan Guide
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;