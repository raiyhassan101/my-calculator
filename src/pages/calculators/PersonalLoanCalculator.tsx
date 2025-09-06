import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../../components/SEOHead';
import PaymentChart from '../../components/PaymentChart';
import PostCalculationPrompt from '../../components/PostCalculationPrompt';
import InternalLinking from '../../components/InternalLinking';
import FAQ from '../../components/FAQ';
import { generatePaymentSchedule, exportToCSV, createChartData, CSVExportData } from '../../utils/csvExport';
import { User, DollarSign, Calendar, CreditCard, Download } from 'lucide-react';

const PersonalLoanCalculator: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(25000);
  const [interestRate, setInterestRate] = useState<number>(12.0);
  const [loanTerm, setLoanTerm] = useState<number>(5);
  const [results, setResults] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [paymentSchedule, setPaymentSchedule] = useState<any[]>([]);

  const calculatePersonalLoan = () => {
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
        costAsPercentage: 0
      });
      return;
    }
    
    const monthlyPayment = (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) / 
                          (Math.pow(1 + monthlyRate, numPayments) - 1);

    const totalCost = monthlyPayment * numPayments;
    const totalInterest = totalCost - loanAmount;
    
    // Additional metrics
    const annualPayment = monthlyPayment * 12;
    const costAsPercentage = (totalInterest / loanAmount) * 100;

    const newResults = {
      monthlyPayment: monthlyPayment,
      annualPayment: annualPayment,
      totalInterest: totalInterest,
      totalCost: totalCost,
      costAsPercentage: costAsPercentage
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
      calculatorType: 'personal',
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
    calculatePersonalLoan();
  }, [loanAmount, interestRate, loanTerm]);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${window.location.origin}/calculators/personal-loan-calculator`,
      "url": `${window.location.origin}/calculators/personal-loan-calculator`,
      "name": "Personal Loan Calculator with Advanced Payment Options",
      "isPartOf": { "@id": `${window.location.origin}/#website` },
      "dateModified": new Date().toISOString()
    },
    {
      "@context": "https://schema.org",
      "@type": "FinancialProduct",
      "@id": `${window.location.origin}/calculators/personal-loan-calculator#financialproduct`,
      "name": "Personal Loan Calculator",
      "description": "Calculate personal loan payments, extra payment savings, and total cost across terms.",
      "provider": { "@type": "Organization", "name": "FinanceCalc" }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Personal Loan Calculator",
      "url": `${window.location.origin}/calculators/personal-loan-calculator`,
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web Browser",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {"@type":"Question","name":"How does personal loan extra payment calculator save money?","acceptedAnswer":{"@type":"Answer","text":"Extra principal reduces interest accrual and shortens the payoff timeline."}},
        {"@type":"Question","name":"When should I use a personal loan early payoff calculator?","acceptedAnswer":{"@type":"Answer","text":"When comparing extra payments vs. refinancing or consolidating to see total interest savings."}},
        {"@type":"Question","name":"How much can paying off a personal loan early calculator save me?","acceptedAnswer":{"@type":"Answer","text":"Savings depend on rate, term, and timing; the calculator quantifies exact dollars and months saved."}}
      ]
    }
  ];

  const faqItems = [
    {
      question: "What can I use a personal loan for?",
      answer: "Personal loans can be used for debt consolidation, home improvements, medical expenses, major purchases, education costs, or emergencies. They're versatile unsecured loans that don't require collateral, making them useful for many financial needs."
    },
    {
      question: "What credit score do I need for a personal loan?",
      answer: "Most lenders require a minimum credit score of 580-600, but rates improve significantly with scores above 670. Excellent credit (750+) qualifies for the best rates, while lower scores may face higher rates or require a co-signer."
    },
    {
      question: "Personal loan vs. credit card - which is better?",
      answer: "Personal loans typically offer lower fixed rates and structured repayment compared to credit cards. They're better for large, one-time expenses or debt consolidation. Credit cards offer ongoing flexibility but usually have higher variable rates and minimum payment traps."
    },
    {
      question: "How long does personal loan approval take?",
      answer: "Online lenders often provide decisions within minutes to hours, with funding in 1-3 business days. Traditional banks may take several days to weeks. The process includes application review, credit check, income verification, and final approval."
    }
  ];

  const relatedCalculators = [
    {
      title: "Auto Loan Calculator",
      description: "Compare secured vehicle financing",
      path: "/calculators/auto-loan-calculator",
      icon: <Calendar className="h-5 w-5" />
    },
    {
      title: "Business Loan Calculator",
      description: "Explore business financing options",
      path: "/calculators/business-loan-calculator",
      icon: <User className="h-5 w-5" />
    },
    {
      title: "HELOC Calculator",
      description: "Use home equity for lower rates",
      path: "/calculators/heloc-calculator",
      icon: <CreditCard className="h-5 w-5" />
    }
  ];

  return (
    <>
      <SEOHead
        title="Personal Loan Calculator | Early Payoff Savings"
        description="Calculate personal loan payments for any amount and term. Compare rates, see total costs, and plan your financing with our free personal loan calculator."
        keywords="personal loan calculator, unsecured loan calculator, personal loan payment, debt consolidation calculator"
        structuredData={structuredData}
      />

      <div className="calculator-container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Calculator Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-4">
            <h1 className="text-2xl md:text-3xl font-bold text-white">Personal Loan Calculator</h1>
            <p className="text-teal-100 mt-1">Calculate your personal loan payments</p>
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
                      step={500}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      placeholder="25,000"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    placeholder="12.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loan Term (Years)
                  </label>
                  <select
                    value={loanTerm}
                    onChange={(e) => setLoanTerm(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value={2}>2 years</option>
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
              {results ? (
                <div className="bg-gray-50 rounded-lg p-6" role="region" aria-live="polite" aria-label="Calculation results">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Loan Summary</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-4 w-4 text-teal-600" />
                        <span className="text-sm text-gray-600">Monthly Payment</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        ${results.monthlyPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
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
                      <span className="text-gray-600">Interest as % of Principal:</span>
                      <span className="font-semibold text-gray-900">
                        {results.costAsPercentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
              </div>
            </div>

            {results && (
              <PostCalculationPrompt
                message="Ready to be debt-free? See debt consolidation options."
                linkText="Consolidate Debt"
                linkPath="/calculators/mortgage-payoff-calculator"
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
              calculatorType="personal"
              title="Personal Loan Payment Visualization"
            />
          </div>
        )}

        {/* Educational Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <article className="bg-white rounded-xl shadow-lg p-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Personal Loan Calculator with Advanced Payment Options</h1>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Maximize Your Personal Loan Extra Payment Calculator</h2>
            
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed mb-6">
                Personal loans provide a flexible financing solution for various needs without requiring collateral. 
                These unsecured loans offer predictable payments and terms, making them an attractive alternative to 
                credit cards for larger expenses or debt consolidation strategies.
              </p>

              <h2 className="text-xl font-semibold text-gray-900 mb-4">Early Payoff Strategy Planning</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Use a personal loan early payoff calculator to compare extra payments against refinancing or consolidation. The early payoff calculator personal loan view will quantify interest saved, months reduced, and trade-offs by term.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Benefits of Paying Off Personal Loans Early</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Paying off a personal loan early calculator scenarios often show lower total cost, less financial stress, and improved cash flow—while keeping an eye on prepayment policies and any origination or prepayment fees.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">When Personal Loans Make Sense</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Personal loans excel for debt consolidation, especially when consolidating high-interest credit card debt. 
                They're also ideal for home improvements, medical expenses, or major purchases when you want predictable 
                payments and a clear payoff timeline. The fixed rates and terms provide certainty that credit cards cannot match.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Interest Rate Factors</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Personal loan rates depend primarily on your credit score, income, debt-to-income ratio, and employment 
                history. Excellent credit can secure rates as low as 5-8%, while fair credit may face rates of 15-20% 
                or higher. Shop around with multiple lenders as rates can vary significantly.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Debt Consolidation Strategy</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Using personal loans for debt consolidation can simplify your finances and potentially save money. 
                Calculate whether the personal loan rate is lower than your current debts' average rate. Factor in 
                any fees and ensure you don't accumulate new debt on the cards you pay off.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Comparing Lenders</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Online lenders often offer competitive rates and fast approval, while traditional banks may provide 
                better rates for existing customers. Credit unions frequently offer lower rates to members. Compare 
                rates, fees, terms, and customer service when selecting a lender.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Avoiding Personal Loan Pitfalls</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Avoid extending your financial problems by borrowing more than necessary or using personal loans for 
                discretionary spending. Don't ignore origination fees in your cost calculations, and resist the temptation 
                to accumulate new debt after consolidating existing obligations.
              </p>
            </div>
          </article>

          <h2 className="text-2xl font-bold text-gray-900 mt-12 mb-6">Personal Loan Calculation Questions</h2>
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

export default PersonalLoanCalculator;