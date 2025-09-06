import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../../components/SEOHead';
import PaymentChart from '../../components/PaymentChart';
import PostCalculationPrompt from '../../components/PostCalculationPrompt';
import InternalLinking from '../../components/InternalLinking';
import FAQ from '../../components/FAQ';
import { generatePaymentSchedule, exportToCSV, createChartData, CSVExportData } from '../../utils/csvExport';
import { Building2, DollarSign, Calendar, TrendingUp, Download } from 'lucide-react';

const BusinessLoanCalculator: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(100000);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [loanTerm, setLoanTerm] = useState<number>(5);
  const [results, setResults] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [paymentSchedule, setPaymentSchedule] = useState<any[]>([]);

  const calculateBusinessLoan = () => {
    // Input validation
    if (loanAmount <= 0 || interestRate < 0 || loanTerm <= 0) {
      setResults(null);
      return;
    }

    const monthlyRate = interestRate / 100 / 12;
    const numPayments = loanTerm * 12;
    
    // Handle zero interest rate case
    if (interestRate === 0) {
      const monthlyPayment = loanAmount / numPayments;
      const annualPayment = monthlyPayment * 12;
      
      setResults({
        monthlyPayment: monthlyPayment,
        annualPayment: annualPayment,
        totalInterest: 0,
        totalCost: loanAmount,
        monthlyInterestCost: 0,
        effectiveAnnualRate: 0
      });
      return;
    }
    
    const monthlyPayment = (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) / 
                          (Math.pow(1 + monthlyRate, numPayments) - 1);

    const totalCost = monthlyPayment * numPayments;
    const totalInterest = totalCost - loanAmount;
    
    // Business-specific metrics
    const annualPayment = monthlyPayment * 12;
    const monthlyInterestCost = totalInterest / numPayments;

    const newResults = {
      monthlyPayment: monthlyPayment,
      annualPayment: annualPayment,
      totalInterest: totalInterest,
      totalCost: totalCost,
      monthlyInterestCost: monthlyInterestCost,
      effectiveAnnualRate: (totalInterest / loanAmount) / loanTerm * 100
    };

    setResults(newResults);

    // Generate payment schedule for chart and CSV
    const schedule = generatePaymentSchedule(loanAmount, interestRate, loanTerm, 0);
    setPaymentSchedule(schedule);
    setChartData(createChartData(schedule));
  };

  const handleCSVDownload = () => {
    if (!paymentSchedule.length) return;

    const csvData: CSVExportData = {
      calculatorType: 'business',
      loanDetails: {
        amount: loanAmount,
        rate: interestRate,
        term: loanTerm,
        startDate: new Date()
      },
      schedule: paymentSchedule,
      summary: {
        totalPayments: paymentSchedule.length,
        totalInterest: results?.totalInterest || 0,
        totalAmount: results?.totalCost || 0
      }
    };

    exportToCSV(csvData);
  };

  useEffect(() => {
    calculateBusinessLoan();
  }, [loanAmount, interestRate, loanTerm]);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${window.location.origin}/calculators/business-loan-calculator`,
      "url": `${window.location.origin}/calculators/business-loan-calculator`,
      "name": "Business Loan Calculator - Smart Financing for Your Enterprise",
      "isPartOf": { "@id": `${window.location.origin}/#website` },
      "dateModified": new Date().toISOString()
    },
    {
      "@context": "https://schema.org",
      "@type": "FinancialProduct",
      "@id": `${window.location.origin}/calculators/business-loan-calculator#financialproduct`,
      "name": "Business Loan Calculator",
      "description": "Estimate business loan payments, effective annual cost, and total interest for equipment and term financing.",
      "provider": { "@type": "Organization", "name": "FinanceCalc" }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Business Loan Calculator",
      "url": `${window.location.origin}/calculators/business-loan-calculator`,
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web Browser",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {"@type":"Question","name":"How accurate is a business loan calculator uk for international businesses?","acceptedAnswer":{"@type":"Answer","text":"It estimates payments using amortization; local taxes, fees, and underwriting can vary across countries."}},
        {"@type":"Question","name":"Can I use business equipment loan calculator for multiple assets?","acceptedAnswer":{"@type":"Answer","text":"Yes—sum financed amounts or model separate schedules for clearer depreciation and cash flow."}},
        {"@type":"Question","name":"What makes business loan calculators loan payments different from personal loans?","acceptedAnswer":{"@type":"Answer","text":"Business loans may include fees, prepayment terms, and tax treatment that differ from consumer loans."}}
      ]
    }
  ];

  const faqItems = [
    {
      question: "What types of business loans are available?",
      answer: "Common business loan types include term loans, lines of credit, SBA loans, equipment financing, invoice factoring, and merchant cash advances. Each has different rates, terms, and qualification requirements based on your business needs and creditworthiness."
    },
    {
      question: "What do lenders look for in business loan applications?",
      answer: "Lenders evaluate your credit score, business revenue, cash flow, time in business, debt-to-income ratio, and business plan. They'll also consider your industry, collateral available, and personal guarantees. Strong financials and established business history improve approval odds."
    },
    {
      question: "How do SBA loans differ from traditional business loans?",
      answer: "SBA loans are partially guaranteed by the Small Business Administration, allowing lenders to offer better terms. They typically have lower rates and longer terms but require more paperwork and have longer approval times. SBA loans are ideal for established businesses with strong credit."
    },
    {
      question: "Should I get a business loan or use personal financing?",
      answer: "Business loans help establish business credit, offer tax advantages, and protect personal assets. However, they require stronger qualifications. Personal financing may be easier to obtain for new businesses but puts personal assets at risk and may have higher rates."
    }
  ];

  const relatedCalculators = [
    {
      title: "Personal Loan Calculator",
      description: "Compare personal financing options",
      path: "/calculators/personal-loan-calculator",
      icon: <DollarSign className="h-5 w-5" />
    },
    {
      title: "HELOC Calculator",
      description: "Use home equity for business needs",
      path: "/calculators/heloc-calculator",
      icon: <TrendingUp className="h-5 w-5" />
    },
    {
      title: "Auto Loan Calculator",
      description: "Finance business vehicle purchases",
      path: "/calculators/auto-loan-calculator",
      icon: <Calendar className="h-5 w-5" />
    }
  ];

  return (
    <>
      <SEOHead
        title="Business Loan Calculator | Equipment & Term Loans"
        description="Estimate your business loan payments with our free calculator. Quickly determine interest costs and total repayment to secure funding for your business."
        keywords="business loan calculator, business financing, small business loan, commercial loan calculator"
        structuredData={structuredData}
      />

      <div className="calculator-container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Calculator Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
            <h1 className="text-2xl md:text-3xl font-bold text-white">Business Loan Calculator</h1>
            <p className="text-purple-100 mt-1">Plan your business financing needs</p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Form */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loan Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                      placeholder="100,000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Interest Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                    placeholder="8.50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loan Term (Years)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={loanTerm}
                    onChange={(e) => setLoanTerm(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                    placeholder="5"
                  />
                </div>
              </div>

              {/* Results */}
              <div className="min-h-48">
              {results ? (
                <div className="bg-gray-50 rounded-lg p-6" role="region" aria-live="polite" aria-label="Calculation results">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Analysis</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-4 w-4 text-purple-600" />
                        <span className="text-sm text-gray-600">Monthly Payment</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        ${results.monthlyPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <Calendar className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-gray-600">Annual Payment</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        ${results.annualPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="text-gray-600">Total Interest:</span>
                      <span className="font-semibold text-gray-900">
                        ${results.totalInterest.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="text-gray-600">Total Cost:</span>
                      <span className="font-semibold text-gray-900">
                        ${results.totalCost.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-gray-600">Effective Annual Rate:</span>
                      <span className="font-semibold text-gray-900">
                        {results.effectiveAnnualRate.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
              </div>
            </div>

            {results && (
              <PostCalculationPrompt
                message="Need working capital too? Explore line of credit options."
                linkText="See Credit Options"
                linkPath="/calculators/heloc-calculator"
              />
            )}

            {/* CSV Download Button */}
            {results && (
              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleCSVDownload}
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Payment Schedule (CSV)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Payment Visualization Chart */}
        {results && chartData.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
            <PaymentChart 
              data={chartData} 
              calculatorType="business"
              title="Business Loan Payment Visualization"
            />
          </div>
        )}

        {/* Educational Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <article className="bg-white rounded-xl shadow-lg p-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Business Loan Calculator - Smart Financing for Your Enterprise</h1>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Navigate Your Business Loan Calculator UK and Beyond</h2>
            
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed mb-6">
                Business loans provide the capital needed to start, operate, or expand your company. Understanding 
                different loan types, qualification requirements, and payment structures helps you choose the best 
                financing option for your specific business needs and financial situation.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Types of Business Loans</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Business financing comes in many forms, each designed for specific purposes. Term loans provide lump 
                sums for major purchases or expansions. Lines of credit offer ongoing access to funds for working capital. 
                Equipment loans specifically finance machinery and tools, while invoice factoring provides immediate cash 
                based on outstanding receivables.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Qualification Requirements</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Lenders evaluate multiple factors when considering business loan applications. Your personal and business 
                credit scores are crucial, along with business revenue, cash flow patterns, and time in operation. Most 
                lenders prefer businesses that have been operating for at least two years with consistent revenue streams.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">SBA Loan Advantages</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Small Business Administration loans offer competitive rates and terms because they're partially guaranteed 
                by the government. While the application process is more complex and takes longer, SBA loans often provide 
                lower rates, longer terms, and lower down payment requirements than conventional business loans.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Preparing Your Application</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Strong loan applications include detailed financial statements, business plans, cash flow projections, 
                and clear explanations of how the funds will be used. Prepare personal financial statements, business 
                tax returns, and bank statements. The more organized and thorough your application, the better your 
                chances of approval and favorable terms.
              </p>
            </div>
          </article>

          <h2 className="text-2xl font-bold text-gray-900 mt-12 mb-6">Business Loan Calculator Frequently Asked Questions</h2>
          <FAQ items={faqItems} />
          <InternalLinking relatedCalculators={relatedCalculators} />
          <div className="mt-8 text-sm text-gray-600">
            Looking for a deeper walkthrough? See our <Link to="/loan-calculation-guide" className="text-blue-600 hover:underline">complete loan calculation guide</Link>.
          </div>
        </div>
      </div>
    </>
  );
};

export default BusinessLoanCalculator;