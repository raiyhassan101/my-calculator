import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../../components/SEOHead';
import PaymentChart from '../../components/PaymentChart';
import PostCalculationPrompt from '../../components/PostCalculationPrompt';
import InternalLinking from '../../components/InternalLinking';
import FAQ from '../../components/FAQ';
import { generateHELOCSchedule, exportToCSV, createChartData, CSVExportData } from '../../utils/csvExport';
import { Home, DollarSign, Calendar, TrendingDown, Download } from 'lucide-react';

const HELOCCalculator: React.FC = () => {
  const [homeValue, setHomeValue] = useState<number>(500000);
  const [mortgageBalance, setMortgageBalance] = useState<number>(300000);
  const [ltv, setLtv] = useState<number>(80);
  const [interestRate, setInterestRate] = useState<number>(7.5);
  const [drawPeriod, setDrawPeriod] = useState<number>(10);
  const [repaymentPeriod, setRepaymentPeriod] = useState<number>(20);
  const [drawAmount, setDrawAmount] = useState<number>(0);
  const [results, setResults] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [paymentSchedule, setPaymentSchedule] = useState<any[]>([]);

  const calculateHELOC = () => {
    // Input validation
    if (homeValue <= 0 || mortgageBalance < 0 || interestRate < 0 || drawPeriod <= 0 || repaymentPeriod <= 0) {
      setResults(null);
      return;
    }

    const equity = homeValue - mortgageBalance;
    const maxLoan = (homeValue * (ltv / 100)) - mortgageBalance;
    const availableCredit = Math.max(0, maxLoan);
    
    // Use user-specified draw amount, capped at available credit
    const actualDrawAmount = Math.min(drawAmount || (availableCredit * 0.5), availableCredit);
    const monthlyRate = interestRate / 100 / 12;
    
    // Handle zero interest rate case
    if (interestRate === 0) {
      const repaymentMonths = repaymentPeriod * 12;
      const principalPayment = actualDrawAmount / repaymentMonths;
      
      setResults({
        currentEquity: equity,
        availableCredit: availableCredit,
        drawAmount: actualDrawAmount,
        interestOnlyPayment: 0,
        principalAndInterestPayment: principalPayment,
        totalInterest: 0,
        totalCost: actualDrawAmount,
        ltvRatio: ((mortgageBalance + actualDrawAmount) / homeValue) * 100
      });
      return;
    }
    
    const interestOnlyPayment = actualDrawAmount * monthlyRate;
    
    // Principal + interest payment during repayment period
    const repaymentMonths = repaymentPeriod * 12;
    const principalAndInterestPayment = actualDrawAmount > 0 
      ? (actualDrawAmount * (monthlyRate * Math.pow(1 + monthlyRate, repaymentMonths))) / 
        (Math.pow(1 + monthlyRate, repaymentMonths) - 1)
      : 0;

    const totalDrawPeriodCost = interestOnlyPayment * drawPeriod * 12;
    const totalRepaymentCost = principalAndInterestPayment * repaymentMonths;
    const totalInterest = totalDrawPeriodCost + totalRepaymentCost - actualDrawAmount;

    const newResults = {
      currentEquity: equity,
      availableCredit: availableCredit,
      drawAmount: actualDrawAmount,
      interestOnlyPayment: interestOnlyPayment,
      principalAndInterestPayment: principalAndInterestPayment,
      totalInterest: totalInterest,
      totalCost: actualDrawAmount + totalInterest,
      ltvRatio: ((mortgageBalance + actualDrawAmount) / homeValue) * 100
    };

    setResults(newResults);

    // Generate payment schedule for chart and CSV
    const schedule = generateHELOCSchedule(
      homeValue, 
      mortgageBalance, 
      ltv, 
      interestRate, 
      drawPeriod, 
      repaymentPeriod, 
      actualDrawAmount
    );
    setPaymentSchedule(schedule);
    setChartData(createChartData(schedule));
  };

  const handleCSVDownload = () => {
    if (!paymentSchedule.length) return;

    const csvData: CSVExportData = {
      calculatorType: 'heloc',
      loanDetails: {
        amount: results?.drawAmount || 0,
        rate: interestRate,
        term: drawPeriod + repaymentPeriod,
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
    calculateHELOC();
  }, [homeValue, mortgageBalance, ltv, interestRate, drawPeriod, repaymentPeriod, drawAmount]);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${window.location.origin}/calculators/heloc-calculator`,
      "url": `${window.location.origin}/calculators/heloc-calculator`,
      "name": "HELOC Payment Calculator - Master Your Home Equity Strategy",
      "isPartOf": { "@id": `${window.location.origin}/#website` },
      "dateModified": new Date().toISOString()
    },
    {
      "@context": "https://schema.org",
      "@type": "FinancialProduct",
      "@id": `${window.location.origin}/calculators/heloc-calculator#financialproduct`,
      "name": "HELOC Calculator",
      "description": "Estimate HELOC interest-only draw payments and amortized repayment costs with variable rates.",
      "provider": { "@type": "Organization", "name": "FinanceCalc" }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "HELOC Calculator",
      "url": `${window.location.origin}/calculators/heloc-calculator`,
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web Browser",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {"@type":"Question","name":"How do you calculate heloc payment accurately?","acceptedAnswer":{"@type":"Answer","text":"Use current balance, variable rate assumptions, and term. During draw, interest-only is common; in repayment, amortization applies."}},
        {"@type":"Question","name":"What's the benefit of a heloc payoff calculator?","acceptedAnswer":{"@type":"Answer","text":"It shows how faster principal reduction or refinancing can lower total interest and payment shock."}},
        {"@type":"Question","name":"How does interest only heloc calculator help in planning?","acceptedAnswer":{"@type":"Answer","text":"It estimates draw-period costs so you can budget before amortization begins."}}
      ]
    }
  ];

  const faqItems = [
    {
      question: "What is a HELOC and how does it work?",
      answer: "A Home Equity Line of Credit (HELOC) is a revolving credit line secured by your home's equity. You can borrow up to a certain limit during the draw period (typically 10 years), paying only interest. During the repayment period (typically 20 years), you pay both principal and interest."
    },
    {
      question: "How much can I borrow with a HELOC?",
      answer: "Most lenders allow you to borrow up to 80% of your home's value minus your existing mortgage balance. Some lenders may go up to 85% or 90% for qualified borrowers. Your credit score, income, and debt-to-income ratio also affect the amount."
    },
    {
      question: "What are the risks of a HELOC?",
      answer: "HELOCs use your home as collateral, so failure to repay could result in foreclosure. Interest rates are typically variable, meaning payments can increase. Additionally, the payment shock when entering the repayment period can be significant if you've used the full credit line."
    },
    {
      question: "HELOC vs Home Equity Loan - which is better?",
      answer: "A HELOC offers flexibility with a revolving credit line and interest-only payments initially. A home equity loan provides a fixed rate and payment with a lump sum upfront. Choose based on whether you need ongoing access to funds (HELOC) or a one-time amount (home equity loan)."
    }
  ];

  const relatedCalculators = [
    {
      title: "Mortgage Payoff Calculator",
      description: "Calculate early mortgage payoff savings",
      path: "/calculators/mortgage-payoff-calculator",
      icon: <Home className="h-5 w-5" />
    },
    {
      title: "Personal Loan Calculator",
      description: "Compare personal loan alternatives",
      path: "/calculators/personal-loan-calculator",
      icon: <DollarSign className="h-5 w-5" />
    },
    {
      title: "Business Loan Calculator",
      description: "Calculate business financing costs",
      path: "/calculators/business-loan-calculator",
      icon: <TrendingDown className="h-5 w-5" />
    }
  ];

  return (
    <>
      <SEOHead
        title="HELOC Payment Calculator | Interest-Only & Amortization"
        description="Calculate your HELOC monthly payments and total interest with our easy-to-use tool. Plan your home renovations or debt consolidation with confidence."
        keywords="HELOC calculator, home equity line of credit, home equity calculator, HELOC payment calculator"
        structuredData={structuredData}
      />

      <div className="calculator-container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Calculator Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4">
            <h1 className="text-2xl md:text-3xl font-bold text-white">HELOC Calculator</h1>
            <p className="text-green-100 mt-1">Calculate your home equity line of credit</p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Form */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Home Value
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={homeValue}
                      onChange={(e) => setHomeValue(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      placeholder="500,000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Mortgage Balance
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={mortgageBalance}
                      onChange={(e) => setMortgageBalance(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      placeholder="300,000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum LTV (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={ltv}
                    onChange={(e) => setLtv(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="80"
                  />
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="7.50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Draw Period (Years)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={drawPeriod}
                      onChange={(e) => setDrawPeriod(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      placeholder="10"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Repayment Period (Years)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={repaymentPeriod}
                      onChange={(e) => setRepaymentPeriod(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      placeholder="20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount to Draw (Leave blank for 50% of available credit)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={drawAmount}
                      onChange={(e) => setDrawAmount(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              {/* Results */}
              <div className="min-h-48">
              {results ? (
                <div className="bg-gray-50 rounded-lg p-6" role="region" aria-live="polite" aria-label="Calculation results">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Your HELOC Details</h3>
                  
                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <Home className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-gray-600">Current Equity</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        ${results.currentEquity.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                        <span className="text-sm text-gray-600">Available Credit</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        ${results.availableCredit.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded-lg border">
                        <div className="flex items-center space-x-2 mb-2">
                          <Calendar className="h-4 w-4 text-orange-600" />
                          <span className="text-xs text-gray-600">Draw Period Payment</span>
                        </div>
                        <p className="text-lg font-bold text-gray-900">
                          ${results.interestOnlyPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </p>
                        <p className="text-xs text-gray-500">Interest only</p>
                      </div>

                      <div className="bg-white p-4 rounded-lg border">
                        <div className="flex items-center space-x-2 mb-2">
                          <TrendingDown className="h-4 w-4 text-red-600" />
                          <span className="text-xs text-gray-600">Repayment Payment</span>
                        </div>
                        <p className="text-lg font-bold text-gray-900">
                          ${results.principalAndInterestPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </p>
                        <p className="text-xs text-gray-500">Principal + Interest</p>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Total Interest Cost:</span>
                        <span className="font-semibold text-gray-900">
                          ${results.totalInterest.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">New LTV Ratio:</span>
                        <span className="font-semibold text-gray-900">
                          {results.ltvRatio.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              </div>
            </div>

            {results && results.availableCredit > 0 && (
              <PostCalculationPrompt
                message="Plan your budget? See home equity loan details."
                linkText="Compare Loan Options"
                linkPath="/calculators/personal-loan-calculator"
              />
            )}

            {/* CSV Download Button */}
            {results && results.availableCredit > 0 && (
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
              calculatorType="heloc"
              title="HELOC Payment Visualization"
            />
          </div>
        )}

        {/* Educational Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <article className="bg-white rounded-xl shadow-lg p-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">HELOC Payment Calculator - Master Your Home Equity Strategy</h1>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Calculate HELOC Payment Like a Pro</h2>
            
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed mb-6">
                A Home Equity Line of Credit (HELOC) is a flexible borrowing option that allows you to access 
                your home's equity as needed. Unlike a traditional loan, a HELOC functions like a credit card 
                with your home as collateral, offering both opportunities and risks that every homeowner should understand.
              </p>

              <h2 className="text-xl font-semibold text-gray-900 mb-4">Understanding HELOC Interest Calculations</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Use a heloc interest calculator to model index + margin, compounding frequency, and balance changes. If you wonder how is heloc interest calculated, evaluate daily interest accrual and variable rate caps.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Interest-Only vs. Principal + Interest Payments</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                An interest only heloc calculator helps you estimate draw period costs. A heloc interest only calculator shows monthly interest based on the outstanding balance. During repayment, payments follow amortization.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Draw Period Payment Planning</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                A heloc payment calculator draw period scenario clarifies affordability and cash flow. Stress test rate increases and utilization so the later repayment period doesn’t surprise you.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">How HELOC Payments Work</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                HELOCs typically have two phases: the draw period and the repayment period. During the draw period 
                (usually 10 years), you can borrow money up to your credit limit and typically only pay interest on 
                the amount you've borrowed. During the repayment period (usually 20 years), you can no longer borrow 
                and must pay both principal and interest.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Common Uses for a HELOC</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                Homeowners typically use HELOCs for:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
                <li>Home renovations and improvements</li>
                <li>Debt consolidation at lower interest rates</li>
                <li>Educational expenses</li>
                <li>Emergency expenses</li>
                <li>Investment opportunities</li>
                <li>Major purchases</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">HELOC vs. Home Equity Loan</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                While both tap into your home's equity, they work differently. A HELOC provides ongoing access to funds 
                with variable rates, while a home equity loan gives you a lump sum with fixed rates. HELOCs are better 
                for ongoing projects or expenses, while home equity loans suit one-time needs with predictable payments.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Interest Rate Considerations</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Most HELOCs have variable interest rates tied to the prime rate, which means your payments can increase 
                or decrease over time. Some lenders offer fixed-rate options for portions of your balance. Consider rate 
                caps and your ability to handle payment increases when evaluating HELOC options.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Important HELOC Considerations</h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                Before applying for a HELOC, consider the closing costs, annual fees, and early termination fees. 
                Ensure you have a repayment plan and understand the payment shock that occurs when transitioning from 
                interest-only to principal-and-interest payments. Never borrow more than you can comfortably repay.
              </p>
            </div>
          </article>

          <h2 className="text-2xl font-bold text-gray-900 mt-12 mb-6">HELOC Calculator Expert Answers</h2>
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

export default HELOCCalculator;