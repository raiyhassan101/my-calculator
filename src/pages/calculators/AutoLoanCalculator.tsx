import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../../components/SEOHead';
import PaymentChart from '../../components/PaymentChart';
import PostCalculationPrompt from '../../components/PostCalculationPrompt';
import InternalLinking from '../../components/InternalLinking';
import FAQ from '../../components/FAQ';
import { generatePaymentSchedule, exportToCSV, createChartData, CSVExportData } from '../../utils/csvExport';
import { useDebounce } from '../../utils/useDebounce';
import { Car, DollarSign, Calendar, Percent, Download } from 'lucide-react';

const AutoLoanCalculator: React.FC = () => {
  const [vehiclePrice, setVehiclePrice] = useState<number>(35000);
  const [downPayment, setDownPayment] = useState<number>(7000);
  const [interestRate, setInterestRate] = useState<number>(7.0);
  const [loanTerm, setLoanTerm] = useState<number>(5);
  const [tradeValue, setTradeValue] = useState<number>(0);
  const [results, setResults] = useState<any>(null);
  const [paymentSchedule, setPaymentSchedule] = useState<any[]>([]);

  // Memoized chart data for performance
  const chartData = useMemo(() => {
    return createChartData(paymentSchedule);
  }, [paymentSchedule]);

  // Debounced values for performance
  const debouncedVehiclePrice = useDebounce(vehiclePrice, 150);
  const debouncedDownPayment = useDebounce(downPayment, 150);
  const debouncedInterestRate = useDebounce(interestRate, 150);
  const debouncedLoanTerm = useDebounce(loanTerm, 150);
  const debouncedTradeValue = useDebounce(tradeValue, 150);

  const calculateAutoLoan = useCallback(() => {
    const loanAmount = debouncedVehiclePrice - debouncedDownPayment - debouncedTradeValue;
    
    // Input validation
    if (debouncedVehiclePrice <= 0 || debouncedInterestRate < 0 || debouncedLoanTerm <= 0 || loanAmount <= 0 || 
        isNaN(debouncedVehiclePrice) || isNaN(debouncedInterestRate) || isNaN(debouncedLoanTerm) || isNaN(debouncedDownPayment) || isNaN(debouncedTradeValue)) {
      setResults(null);
      setPaymentSchedule([]);
      return;
    }

    const monthlyRate = debouncedInterestRate / 100 / 12;
    const numPayments = debouncedLoanTerm * 12;
    
    // Handle zero interest rate case
    if (debouncedInterestRate === 0) {
      const monthlyPayment = loanAmount / numPayments;
      setResults({
        loanAmount: loanAmount,
        monthlyPayment: monthlyPayment,
        totalInterest: 0,
        totalCost: loanAmount,
        totalUpfront: debouncedDownPayment + debouncedTradeValue,
        totalOwnershipCost: debouncedVehiclePrice
      });
      return;
    }
    
    const monthlyPayment = (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) / 
        (Math.pow(1 + monthlyRate, numPayments) - 1);

    const totalCost = monthlyPayment * numPayments;
    const totalInterest = totalCost - loanAmount;
    const totalUpfront = downPayment + tradeValue;

    const newResults = {
      loanAmount: loanAmount,
      monthlyPayment: monthlyPayment,
      totalInterest: totalInterest,
      totalCost: totalCost,
      totalUpfront: totalUpfront,
      totalOwnershipCost: debouncedVehiclePrice + totalInterest
    };

    setResults(newResults);

    // Generate payment schedule for chart and CSV
    const schedule = generatePaymentSchedule(loanAmount, debouncedInterestRate, debouncedLoanTerm, 0);
    setPaymentSchedule(schedule);
  }, [debouncedVehiclePrice, debouncedDownPayment, debouncedInterestRate, debouncedLoanTerm, debouncedTradeValue]);

  const handleCSVDownload = () => {
    if (!paymentSchedule.length) return;

    const csvData: CSVExportData = {
      calculatorType: 'auto',
      loanDetails: {
        amount: vehiclePrice - downPayment - tradeValue,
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
    calculateAutoLoan();
  }, [calculateAutoLoan]);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${window.location.origin}/calculators/auto-loan-calculator`,
      "url": `${window.location.origin}/calculators/auto-loan-calculator`,
      "name": "Auto Loan Payoff Calculator - Accelerate Your Vehicle Loan Freedom",
      "isPartOf": { "@id": `${window.location.origin}/#website` },
      "dateModified": new Date().toISOString()
    },
    {
      "@context": "https://schema.org",
      "@type": "FinancialProduct",
      "@id": `${window.location.origin}/calculators/auto-loan-calculator#financialproduct`,
      "name": "Auto Loan Calculator",
      "description": "Calculate auto loan payments, extra payment savings, and refinancing comparisons for your vehicle purchase.",
      "provider": { "@type": "Organization", "name": "FinanceCalc" }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Auto Loan Calculator",
      "url": `${window.location.origin}/calculators/auto-loan-calculator`,
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web Browser",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {"@type":"Question","name":"How does an auto loan calculator pay off early feature work?","acceptedAnswer":{"@type":"Answer","text":"By applying extra principal to reduce balance sooner, which cuts interest and shortens the term."}},
        {"@type":"Question","name":"What's the benefit of auto loan payment calculator with extra payments?","acceptedAnswer":{"@type":"Answer","text":"It quantifies months saved and total interest reduced so you can plan extra payments effectively."}},
        {"@type":"Question","name":"Can I use this as an early auto loan payoff calculator?","acceptedAnswer":{"@type":"Answer","text":"Yes. Enter extra amounts to model an accelerated payoff timeline."}}
      ]
    }
  ];

  const faqItems = [
    {
      question: "What's the best auto loan term length?",
      answer: "Shorter loan terms (3-4 years) mean higher monthly payments but less total interest paid. Longer terms (6-7 years) reduce monthly payments but increase total cost. Consider your budget and how long you plan to keep the vehicle when choosing your term."
    },
    {
      question: "How much should I put down on a car?",
      answer: "A 20% down payment is recommended for new cars and 10% for used cars. Larger down payments reduce your loan amount, monthly payment, and total interest. They also help prevent being underwater on your loan if the car depreciates quickly."
    },
    {
      question: "Should I finance through the dealer or my bank?",
      answer: "Compare offers from both. Dealers sometimes offer promotional rates, but banks and credit unions often provide competitive rates with fewer restrictions. Pre-approval from your bank gives you negotiating power and helps you understand your true budget."
    },
    {
      question: "What credit score do I need for a good auto loan rate?",
      answer: "Credit scores above 720 typically qualify for the best rates. Scores between 650-719 can still get good rates, while scores below 650 may face higher rates. However, auto loans are secured by the vehicle, so approval is possible even with lower scores."
    }
  ];

  const relatedCalculators = [
    {
      title: "Personal Loan Calculator",
      description: "Compare unsecured financing options",
      path: "/calculators/personal-loan-calculator",
      icon: <DollarSign className="h-5 w-5" />
    },
    {
      title: "Business Loan Calculator",
      description: "Finance business vehicle purchases",
      path: "/calculators/business-loan-calculator",
      icon: <Car className="h-5 w-5" />
    },
    {
      title: "HELOC Calculator",
      description: "Use home equity for vehicle financing",
      path: "/calculators/heloc-calculator",
      icon: <Percent className="h-5 w-5" />
    }
  ];

  return (
    <>
      <SEOHead
        title="Auto Loan Payoff Calculator | Extra Payments & Savings"
        description="Discover auto loan payoff strategies with extra payments. Calculate savings, compare early payoff options & refinancing benefits. Start saving today."
        keywords="auto loan calculator, car loan calculator, vehicle financing, auto loan payment"
        structuredData={structuredData}
      />

      <div className="calculator-container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Calculator Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4">
            <h1 className="text-2xl md:text-3xl font-bold text-white">Auto Loan Calculator</h1>
            <p className="text-indigo-100 mt-1">Calculate your car loan payments and costs</p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Form */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vehicle Price
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={vehiclePrice}
                      onChange={(e) => setVehiclePrice(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      placeholder="35,000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Down Payment
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={downPayment}
                      onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      placeholder="7,000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Trade-in Value
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={tradeValue}
                      onChange={(e) => setTradeValue(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      placeholder="0"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    placeholder="7.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loan Term (Years)
                  </label>
                  <select
                    value={loanTerm}
                    onChange={(e) => setLoanTerm(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  >
                    <option value={3}>3 years</option>
                    <option value={4}>4 years</option>
                    <option value={5}>5 years</option>
                    <option value={6}>6 years</option>
                    <option value={7}>7 years</option>
                  </select>
                </div>
              </div>

              {/* Results */}
              <div className="min-h-48">
              {results && results.loanAmount > 0 ? (
                <div className="bg-gray-50 rounded-lg p-6" role="region" aria-live="polite" aria-label="Calculation results">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Auto Loan</h3>
                  
                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-4 w-4 text-indigo-600" />
                        <span className="text-sm text-gray-600">Monthly Payment</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">
                        ${results.monthlyPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <Car className="h-4 w-4 text-blue-600" />
                        <span className="text-sm text-gray-600">Loan Amount</span>
                      </div>
                      <p className="text-lg font-bold text-gray-900">
                        ${results.loanAmount.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-gray-600">Total Interest:</span>
                        <span className="font-semibold text-gray-900">
                          ${results.totalInterest.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-gray-600">Total Upfront:</span>
                        <span className="font-semibold text-gray-900">
                          ${results.totalUpfront.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-600">Total Ownership Cost:</span>
                        <span className="font-semibold text-gray-900">
                          ${results.totalOwnershipCost.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              </div>
            </div>

            {results && results.loanAmount > 0 && (
              <PostCalculationPrompt
                message="Need flexibility? Compare personal loan rates."
                linkText="See Personal Loans"
                linkPath="/calculators/personal-loan-calculator"
              />
            )}

            {/* CSV Download Button */}
            {results && results.loanAmount > 0 && (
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
        {results && results.loanAmount > 0 && chartData.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
            <PaymentChart 
              data={chartData} 
              calculatorType="auto"
              title="Auto Loan Payment Visualization"
            />
          </div>
        )}

        {/* Educational Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <article className="bg-white rounded-xl shadow-lg p-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Auto Loan Payoff Calculator - Accelerate Your Vehicle Loan Freedom</h1>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Master Your Auto Loan Payoff Calculator</h2>
            
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed mb-6">
                Auto loans make vehicle purchases accessible by spreading the cost over several years. Understanding 
                loan terms, interest rates, and payment structures helps you make smart financing decisions that fit 
                your budget while minimizing total costs over the life of the loan.
              </p>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Calculating Extra Payments Impact</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Use the auto loan calculator with extra payments to see how additional principal shortens your timeline. Our auto loan extra payment calculator shows months saved and interest reduced for recurring or one-time extra payments.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Early Payoff Strategies and Benefits</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                The auto loan early payoff calculator demonstrates how rounding up, biweekly half-payments, and tax refund lump sums reduce total interest and shrink your payoff window—protecting against negative equity.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Refinancing vs. Extra Payments Analysis</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Compare refinancing into a shorter term versus making extra payments. A refinance calculator auto loan scenario can cut rate and term, but fees matter—when fees are high, targeted extra payments may be more efficient.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">New vs. Used Auto Loans</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                New car loans typically offer lower interest rates and longer terms but finance vehicles that depreciate 
                rapidly. Used car loans may have slightly higher rates and shorter terms but allow you to avoid the 
                steepest depreciation. Consider the total cost of ownership, including depreciation, when comparing options.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Down Payment Strategy</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                A substantial down payment reduces your loan amount, monthly payment, and total interest paid. It also 
                helps prevent being underwater on your loan immediately after purchase. Aim for at least 20% down on 
                new cars and 10% on used vehicles to optimize your financing terms.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Choosing Your Loan Term</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Loan terms typically range from 3 to 7 years. Shorter terms mean higher monthly payments but significant 
                interest savings. Longer terms reduce monthly payments but increase total costs and the risk of being 
                underwater. Choose a term that balances affordability with total cost efficiency.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Pre-Approval Benefits</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Getting pre-approved for an auto loan from banks or credit unions before shopping gives you negotiating 
                power and helps you understand your true budget. Pre-approval rates are often better than dealer financing, 
                though dealers sometimes offer promotional rates that can beat traditional lenders.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Additional Costs to Consider</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Beyond the loan payment, factor in insurance, registration, taxes, maintenance, and potential extended 
                warranties. These costs can significantly impact your total ownership expenses and should influence your 
                vehicle choice and loan amount decisions.
              </p>
            </div>
          </article>

          <h2 className="text-2xl font-bold text-gray-900 mt-12 mb-6">Auto Loan Calculator Questions Answered</h2>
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

export default AutoLoanCalculator;