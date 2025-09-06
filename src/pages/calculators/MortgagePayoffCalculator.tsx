import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../../components/SEOHead';
import PaymentChart from '../../components/PaymentChart';
import PostCalculationPrompt from '../../components/PostCalculationPrompt';
import InternalLinking from '../../components/InternalLinking';
import FAQ from '../../components/FAQ';
import { generatePaymentSchedule, generateMortgagePaymentSchedule, exportToCSV, createChartData, CSVExportData } from '../../utils/csvExport';
import { useDebounce } from '../../utils/useDebounce';
import { Calculator, DollarSign, Calendar, TrendingUp, Download } from 'lucide-react';

const MortgagePayoffCalculator: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(300000);
  const [interestRate, setInterestRate] = useState<number>(6.5);
  const [loanTerm, setLoanTerm] = useState<number>(30);
  const [extraPayment, setExtraPayment] = useState<number>(0);
  const [results, setResults] = useState<any>(null);
  const [paymentSchedule, setPaymentSchedule] = useState<any[]>([]);

  // Memoized chart data for performance
  const chartData = useMemo(() => {
    return createChartData(paymentSchedule);
  }, [paymentSchedule]);

  // Debounced values for performance
  const debouncedLoanAmount = useDebounce(loanAmount, 150);
  const debouncedInterestRate = useDebounce(interestRate, 150);
  const debouncedLoanTerm = useDebounce(loanTerm, 150);
  const debouncedExtraPayment = useDebounce(extraPayment, 150);

  const calculateMortgage = useCallback(() => {
    // Input validation
    if (debouncedLoanAmount <= 0 || debouncedInterestRate < 0 || debouncedLoanTerm <= 0 || 
        isNaN(debouncedLoanAmount) || isNaN(debouncedInterestRate) || isNaN(debouncedLoanTerm)) {
      setResults(null);
      setPaymentSchedule([]);
      return;
    }

    const monthlyRate = debouncedInterestRate / 100 / 12;
    const numPayments = debouncedLoanTerm * 12;
    
    // Handle zero interest rate case
    if (debouncedInterestRate === 0) {
      const monthlyPayment = debouncedLoanAmount / numPayments;
      const totalMonthlyPayment = monthlyPayment + debouncedExtraPayment;
      const months = Math.ceil(debouncedLoanAmount / totalMonthlyPayment);
      
      setResults({
        monthlyPayment: monthlyPayment,
        totalMonthlyPayment: totalMonthlyPayment,
        monthsToPayoff: months,
        yearsToPayoff: Math.floor(months / 12),
        remainingMonths: months % 12,
        totalInterest: 0,
        totalCost: debouncedLoanAmount,
        interestSaved: 0,
        timeSaved: numPayments - months,
        standardInterest: 0
      });
      return;
    }
    
    // Standard monthly payment
    const monthlyPayment = (debouncedLoanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) / 
                          (Math.pow(1 + monthlyRate, numPayments) - 1);

    // With extra payment
    const totalMonthlyPayment = monthlyPayment + debouncedExtraPayment;
    
    // Calculate payoff with extra payments
    let balance = debouncedLoanAmount;
    let months = 0;
    let totalInterest = 0;

    while (balance > 0.01 && months < numPayments) {
      const interestPayment = balance * monthlyRate;
      const principalPayment = Math.min(totalMonthlyPayment - interestPayment, balance);
      
      // Prevent infinite loop if payment is less than interest
      if (principalPayment <= 0) break;
      
      totalInterest += interestPayment;
      balance -= principalPayment;
      months++;
    }

    // Standard loan calculations
    const standardTotalCost = monthlyPayment * numPayments;
    const standardInterest = standardTotalCost - debouncedLoanAmount;

    const newResults = {
      monthlyPayment: monthlyPayment,
      totalMonthlyPayment: totalMonthlyPayment,
      monthsToPayoff: months,
      yearsToPayoff: Math.floor(months / 12),
      remainingMonths: months % 12,
      totalInterest: totalInterest,
      totalCost: debouncedLoanAmount + totalInterest,
      interestSaved: standardInterest - totalInterest,
      timeSaved: numPayments - months,
      standardInterest: standardInterest
    };

    setResults(newResults);

    // Generate payment schedule for chart and CSV using actual calculated results
    try {
      const schedule = generateMortgagePaymentSchedule(debouncedLoanAmount, debouncedInterestRate, debouncedLoanTerm, debouncedExtraPayment, newResults);
      setPaymentSchedule(schedule);
    } catch (error) {
      console.error('Error generating payment schedule:', error);
      setPaymentSchedule([]);
    }
  }, [debouncedLoanAmount, debouncedInterestRate, debouncedLoanTerm, debouncedExtraPayment]);

  const handleCSVDownload = () => {
    if (!results || !paymentSchedule.length) return;

    const csvData: CSVExportData = {
      calculatorType: 'mortgage',
      loanDetails: {
        amount: loanAmount,
        rate: interestRate,
        term: loanTerm,
        extraPayment: extraPayment,
        startDate: new Date()
      },
      schedule: paymentSchedule,
      summary: {
        totalPayments: results.monthsToPayoff,
        totalInterest: results.totalInterest,
        totalAmount: results.totalCost
      }
    };

    exportToCSV(csvData);
  };

  useEffect(() => {
    calculateMortgage();
  }, [calculateMortgage]);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${window.location.origin}/calculators/mortgage-payoff-calculator`,
      "url": `${window.location.origin}/calculators/mortgage-payoff-calculator`,
      "name": "Mortgage Payoff Calculator - Calculate Your Path to Debt Freedom",
      "isPartOf": { "@id": `${window.location.origin}/#website` },
      "dateModified": new Date().toISOString()
    },
    {
      "@context": "https://schema.org",
      "@type": "FinancialProduct",
      "@id": `${window.location.origin}/calculators/mortgage-payoff-calculator#financialproduct`,
      "name": "Mortgage Payoff Calculator",
      "description": "Calculate mortgage payoff scenarios with extra payments, biweekly schedules, and refinancing options",
      "provider": { "@type": "Organization", "name": "FinanceCalc" }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Mortgage Payoff Calculator",
      "url": `${window.location.origin}/calculators/mortgage-payoff-calculator`,
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web Browser",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {"@type":"Question","name":"How does a mobile home mortgage calculator differ from traditional calculators?","acceptedAnswer":{"@type":"Answer","text":"Mobile/manufactured loans can have different terms, down payment rules, and fees. Results may differ from traditional mortgages; always check lender-specific guidelines."}},
        {"@type":"Question","name":"Can I use this for manufactured home mortgage calculator needs?","acceptedAnswer":{"@type":"Answer","text":"Yes, you can estimate payments, but confirm property classification (real vs personal) and lender requirements for accurate terms."}},
        {"@type":"Question","name":"What's the difference between bi monthly mortgage calculator and biweekly options?","acceptedAnswer":{"@type":"Answer","text":"Biweekly is 26 half-payments (≈13 full payments/year), typically reducing interest and term. Bi-monthly (twice a month) is 24 half-payments and usually has less impact."}},
        {"@type":"Question","name":"How do I calculate reverse mortgage payments?","acceptedAnswer":{"@type":"Answer","text":"Reverse mortgages use different mechanics (loan grows over time). Use dedicated reverse mortgage tools; this calculator is for forward amortizing loans."}},
        {"@type":"Question","name":"Should I use an adjustable rate mortgage calculator for ARM loans?","acceptedAnswer":{"@type":"Answer","text":"Yes. ARM calculations require rate adjustment assumptions; use an ARM-specific tool or add stress tests to fixed-rate models."}}
      ]
    }
  ];

  const faqItems = [
    {
      question: "How does paying extra on my mortgage help?",
      answer: "Extra mortgage payments directly reduce your principal balance, which decreases the amount of interest you'll pay over the life of the loan. Even small extra payments can save thousands in interest and shorten your loan term significantly."
    },
    {
      question: "Should I pay off my mortgage early?",
      answer: "Whether to pay off your mortgage early depends on your interest rate, other debts, and investment opportunities. If your mortgage rate is low and you have higher-interest debt or good investment options, those might be better uses of extra funds."
    },
    {
      question: "What's the best way to make extra mortgage payments?",
      answer: "You can make extra payments toward principal monthly, make an extra payment annually, or add any windfall money. The key is consistency and ensuring the extra amount goes toward principal, not interest."
    },
    {
      question: "How accurate is this mortgage payoff calculator?",
      answer: "This calculator uses standard amortization formulas and provides accurate estimates. However, actual results may vary based on your specific loan terms, fees, and payment schedule. Always consult your lender for exact figures."
    }
  ];

  const relatedCalculators = [
    {
      title: "HELOC Calculator",
      description: "Estimate home equity line of credit costs",
      path: "/calculators/heloc-calculator",
      icon: <TrendingUp className="h-5 w-5" />
    },
    {
      title: "Auto Loan Calculator", 
      description: "Calculate car payment and interest costs",
      path: "/calculators/auto-loan-calculator",
      icon: <Calculator className="h-5 w-5" />
    },
    {
      title: "Personal Loan Calculator",
      description: "Estimate personal loan monthly payments",
      path: "/calculators/personal-loan-calculator", 
      icon: <DollarSign className="h-5 w-5" />
    }
  ];

  return (
    <>
      <SEOHead
        title="Mortgage Payoff Calculator | Early Payoff & Recast Tool"
        description="Calculate mortgage payoff with our advanced tool. See savings from extra payments, biweekly schedules & recast options. Free & accurate results."
        keywords="mortgage payoff calculator, early mortgage payoff, extra mortgage payment, mortgage amortization"
        structuredData={structuredData}
      />

      <div className="calculator-container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Calculator Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
            <h1 className="text-2xl md:text-3xl font-bold text-white">Mortgage Payoff Calculator</h1>
            <p className="text-blue-100 mt-1">See how extra payments can save you thousands</p>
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
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="300,000"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="6.50"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="30"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Extra Monthly Payment
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={extraPayment}
                      onChange={(e) => setExtraPayment(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              {/* Results */}
              <div className="min-h-48">
              {results ? (
                <div className="bg-gray-50 rounded-lg p-6" role="region" aria-live="polite" aria-label="Calculation results">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Results</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                        <span className="text-sm text-gray-600">Monthly Payment</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        ${results.totalMonthlyPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <Calendar className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-gray-600">Payoff Time</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        {results.yearsToPayoff}y {results.remainingMonths}m
                      </p>
                    </div>
                  </div>

                  {extraPayment > 0 && (
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-gray-600">Interest Saved:</span>
                        <span className="font-semibold text-green-600">
                          ${results.interestSaved.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-gray-600">Time Saved:</span>
                        <span className="font-semibold text-blue-600">
                          {Math.floor(results.timeSaved / 12)} years {results.timeSaved % 12} months
                        </span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-600">Total Interest:</span>
                        <span className="font-semibold text-gray-900">
                          ${results.totalInterest.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
              </div>
            </div>

            {results && extraPayment > 0 && (
              <PostCalculationPrompt
                message="Save thousands? Compare refinance rates now."
                linkText="See Refinance Options"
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
              calculatorType="mortgage"
              title="Mortgage Payment Visualization"
            />
          </div>
        )}

        {/* Educational Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <article className="bg-white rounded-xl shadow-lg p-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Mortgage Payoff Calculator - Calculate Your Path to Debt Freedom</h1>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">How to Use the Mortgage Recast Calculator</h2>
            
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed mb-6">
                Paying off your mortgage early can save you thousands of dollars in interest and provide peace of mind. 
                Our mortgage payoff calculator helps you understand exactly how extra payments impact your loan timeline 
                and total costs, empowering you to make informed financial decisions.
              </p>

              <h2 className="text-xl font-semibold text-gray-900 mb-4">Understanding Your Early Mortgage Payoff Results</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Mortgage payments are structured so that you pay mostly interest in the early years, with more of your 
                payment going toward principal as time progresses. This amortization schedule means that extra payments 
                made early in your loan term have a dramatically larger impact on interest savings than payments made later.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Benefits of Biweekly Payment Schedules</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                Making additional principal payments offers several advantages:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
                <li>Significant interest savings over the life of the loan</li>
                <li>Faster equity building in your home</li>
                <li>Earlier loan payoff and increased cash flow</li>
                <li>Guaranteed return equivalent to your mortgage interest rate</li>
                <li>Peace of mind from reduced debt obligations</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Mortgage Points Impact on Payoff Timeline</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                There are several effective approaches to accelerating your mortgage payoff:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
                <li><strong>Monthly Extra Principal:</strong> Add a consistent amount to each monthly payment</li>
                <li><strong>Annual Lump Sum:</strong> Apply tax refunds, bonuses, or windfalls directly to principal</li>
                <li><strong>Bi-weekly Payments:</strong> Make half payments every two weeks, resulting in 26 payments per year</li>
                <li><strong>Rounding Up:</strong> Round your payment to the nearest $50 or $100</li>
                <li><strong>Principal-Only Payments:</strong> Make additional payments that go entirely toward principal</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">When Extra Payments Make Sense</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Extra mortgage payments are most beneficial when you have high-interest debt paid off, an emergency fund 
                established, and you're maximizing employer 401(k) matching. Consider your mortgage rate compared to 
                potential investment returns and other financial goals before committing to aggressive payoff strategies.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Tax Considerations</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Remember that mortgage interest is tax-deductible for many homeowners, which effectively reduces the 
                cost of your loan. Factor in your tax bracket when comparing the benefits of extra payments versus 
                other investment opportunities. The mortgage interest deduction phases out at higher income levels.
              </p>
            </div>
          </article>

          {/* FAQ Section */}
          <h2 className="text-2xl font-bold text-gray-900 mt-12 mb-6">Frequently Asked Questions About Mortgage Payoff Calculations</h2>
          <FAQ items={faqItems} />

          {/* Related Calculators */}
          <InternalLinking relatedCalculators={relatedCalculators} />
          <div className="mt-8 text-sm text-gray-600">
            Looking for a deeper walkthrough? See our <Link to="/loan-calculation-guide" className="text-blue-600 hover:underline">complete loan calculation guide</Link>.
          </div>
        </div>
      </div>
    </>
  );
};

export default MortgagePayoffCalculator;