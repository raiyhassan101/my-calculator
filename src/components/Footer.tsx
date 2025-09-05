import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const calculators = [
    { name: 'Mortgage Payoff Calculator', path: '/calculators/mortgage-payoff-calculator' },
    { name: 'HELOC Calculator', path: '/calculators/heloc-calculator' },
    { name: 'Business Loan Calculator', path: '/calculators/business-loan-calculator' },
    { name: 'Auto Loan Calculator', path: '/calculators/auto-loan-calculator' },
    { name: 'Personal Loan Calculator', path: '/calculators/personal-loan-calculator' },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <Calculator className="h-6 w-6 text-blue-400" />
              <span className="text-lg font-bold text-white">FinanceCalc</span>
            </Link>
            <p className="text-sm text-gray-400 max-w-md">
              Free financial calculators to help you make informed decisions about loans, 
              mortgages, and personal finance. Calculate payments, interest, and savings with ease.
            </p>
          </div>

          {/* Calculators */}
          <div>
            <h3 className="text-white font-semibold mb-4">Calculators</h3>
            <ul className="space-y-2">
              {calculators.map((calc) => (
                <li key={calc.path}>
                  <Link
                    to={calc.path}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {calc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">Information</h3>
            <ul className="space-y-2">
              <li>
                <span className="text-sm text-gray-400">
                  Educational tools only
                </span>
              </li>
              <li>
                <span className="text-sm text-gray-400">
                  Not financial advice
                </span>
              </li>
              <li>
                <span className="text-sm text-gray-400">
                  Consult professionals
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-sm text-gray-400">
            © {currentYear} FinanceCalc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;