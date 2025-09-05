import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Calculator, TrendingUp, Shield, Clock } from 'lucide-react';

const HomePage: React.FC = () => {
  const calculators = [
    {
      title: 'Mortgage Payoff Calculator',
      description: 'Calculate how much you can save by paying off your mortgage early',
      path: '/calculators/mortgage-payoff-calculator',
      icon: <Calculator className="h-6 w-6" />,
      popular: true
    },
    {
      title: 'HELOC Calculator',
      description: 'Estimate your home equity line of credit payments and costs',
      path: '/calculators/heloc-calculator',
      icon: <TrendingUp className="h-6 w-6" />
    },
    {
      title: 'Business Loan Calculator',
      description: 'Calculate business loan payments for your company\'s financing needs',
      path: '/calculators/business-loan-calculator',
      icon: <Shield className="h-6 w-6" />
    },
    {
      title: 'Auto Loan Calculator',
      description: 'Determine your monthly car payment and total interest costs',
      path: '/calculators/auto-loan-calculator',
      icon: <Clock className="h-6 w-6" />
    },
    {
      title: 'Personal Loan Calculator',
      description: 'Calculate personal loan payments for any amount and term',
      path: '/calculators/personal-loan-calculator',
      icon: <Calculator className="h-6 w-6" />
    }
  ];

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${window.location.origin}/#website`,
      "name": "FinanceCalc - Free Financial Calculators",
      "description": "Free loan and finance calculators to help you make informed financial decisions",
      "url": window.location.origin,
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${window.location.origin}/calculators/{search_term_string}`
        },
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${window.location.origin}/#organization`,
      "name": "FinanceCalc",
      "url": window.location.origin
    }
  ];

  return (
    <>
      <SEOHead
        title="Free Financial Calculators - Loan, Mortgage & Finance Tools"
        description="Calculate loan payments, mortgage payoffs, and more with our free financial calculators. Make informed decisions with accurate calculations and helpful guides."
        keywords="financial calculators, loan calculator, mortgage calculator, payment calculator, finance tools"
        structuredData={structuredData}
      />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Free Financial Calculators
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Make informed financial decisions with our comprehensive suite of loan and payment calculators
            </p>
            <Link
              to="/calculators/mortgage-payoff-calculator"
              className="inline-flex items-center px-8 py-3 text-lg font-medium bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors shadow-lg"
            >
              Start Calculating
              <Calculator className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Our Calculators?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our tools are designed to provide accurate, instant results to help you understand your financial options
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Calculator className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Accurate Results</h3>
              <p className="text-gray-600">Precise calculations using industry-standard formulas</p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Completely Free</h3>
              <p className="text-gray-600">No registration required, no hidden fees or limitations</p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Instant Results</h3>
              <p className="text-gray-600">Get immediate calculations as you adjust your inputs</p>
            </div>
          </div>
        </div>
      </section>

      {/* Calculators Grid */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Our Financial Calculators
            </h2>
            <p className="text-lg text-gray-600">
              Choose from our comprehensive collection of financial tools
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {calculators.map((calc, index) => (
              <Link
                key={index}
                to={calc.path}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg hover:border-blue-300 transition-all duration-200 group relative"
                aria-label={`${calc.title} - ${calc.description}`}
              >
                {calc.popular && (
                  <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    Popular
                  </div>
                )}
                <div className="flex items-center space-x-3 mb-3">
                  <div className="text-blue-600 group-hover:text-blue-700 transition-colors">
                    {calc.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {calc.title}
                  </h3>
                </div>
                <p className="text-gray-600 text-sm">{calc.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Disclaimer</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              The calculators and content on FinanceCalc are provided for educational purposes only and are not
              financial, tax, or legal advice. Results are estimates based on the numbers you enter and standard
              industry formulas; they may not include every lender’s rules, fees, taxes, insurance, PMI, or
              state-specific regulations. Actual loan offers, payment schedules, and interest charges can vary and
              may change without notice. Before making decisions, verify figures with your lender, review disclosures,
              and consider consulting a qualified professional who understands your personal circumstances. By using
              these tools you agree that you are responsible for your financial choices and that FinanceCalc is not
              liable for actions taken based on the information presented here. Use conservative assumptions, maintain
              an emergency buffer, and revisit scenarios regularly as rates, markets, and goals evolve.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;