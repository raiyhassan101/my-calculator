import { format, addMonths } from 'date-fns';

export interface PaymentScheduleItem {
  paymentNumber: number;
  date: string;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
  totalInterestPaid: number;
  totalPaid: number;
}

export interface CSVExportData {
  calculatorType: 'mortgage' | 'auto' | 'personal' | 'business' | 'heloc';
  loanDetails: {
    amount: number;
    rate: number;
    term: number;
    extraPayment?: number;
    startDate: Date;
  };
  schedule: PaymentScheduleItem[];
  summary: {
    totalPayments: number;
    totalInterest: number;
    totalAmount: number;
  };
}

export const generatePaymentSchedule = (
  loanAmount: number,
  interestRate: number,
  termYears: number,
  extraPayment: number = 0,
  startDate: Date = new Date()
): PaymentScheduleItem[] => {
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = termYears * 12;
  
  // Calculate standard monthly payment
  let monthlyPayment: number;
  if (interestRate === 0) {
    monthlyPayment = loanAmount / numPayments;
  } else {
    monthlyPayment = (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) / 
                    (Math.pow(1 + monthlyRate, numPayments) - 1);
  }

  const totalMonthlyPayment = monthlyPayment + extraPayment;
  const schedule: PaymentScheduleItem[] = [];
  
  let remainingBalance = loanAmount;
  let totalInterestPaid = 0;
  let totalPaid = 0;
  let paymentNumber = 1;

  while (remainingBalance > 0.01 && paymentNumber <= numPayments) {
    const paymentDate = addMonths(startDate, paymentNumber - 1);
    const interestPayment = remainingBalance * monthlyRate;
    const principalPayment = Math.min(totalMonthlyPayment - interestPayment, remainingBalance);
    
    // Prevent infinite loop if payment is less than interest
    if (principalPayment <= 0) break;
    
    remainingBalance -= principalPayment;
    totalInterestPaid += interestPayment;
    totalPaid += (principalPayment + interestPayment);

    schedule.push({
      paymentNumber,
      date: format(paymentDate, 'yyyy-MM-dd'),
      payment: principalPayment + interestPayment,
      principal: principalPayment,
      interest: interestPayment,
      balance: Math.max(0, remainingBalance),
      totalInterestPaid,
      totalPaid
    });

    paymentNumber++;
  }

  return schedule;
};

export const generateMortgagePaymentSchedule = (
  loanAmount: number,
  interestRate: number,
  termYears: number,
  extraPayment: number,
  results: any,
  startDate: Date = new Date()
): PaymentScheduleItem[] => {
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = termYears * 12;
  
  // Calculate standard monthly payment
  let monthlyPayment: number;
  if (interestRate === 0) {
    monthlyPayment = loanAmount / numPayments;
  } else {
    monthlyPayment = (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) / 
                    (Math.pow(1 + monthlyRate, numPayments) - 1);
  }

  const totalMonthlyPayment = monthlyPayment + extraPayment;
  const schedule: PaymentScheduleItem[] = [];
  
  let remainingBalance = loanAmount;
  let totalInterestPaid = 0;
  let totalPaid = 0;
  let paymentNumber = 1;
  const actualPayments = results?.monthsToPayoff || numPayments;

  while (remainingBalance > 0.01 && paymentNumber <= actualPayments) {
    const paymentDate = addMonths(startDate, paymentNumber - 1);
    const interestPayment = remainingBalance * monthlyRate;
    const principalPayment = Math.min(totalMonthlyPayment - interestPayment, remainingBalance);
    
    // Prevent infinite loop if payment is less than interest
    if (principalPayment <= 0) break;
    
    remainingBalance -= principalPayment;
    totalInterestPaid += interestPayment;
    totalPaid += (principalPayment + interestPayment);

    schedule.push({
      paymentNumber,
      date: format(paymentDate, 'yyyy-MM-dd'),
      payment: principalPayment + interestPayment,
      principal: principalPayment,
      interest: interestPayment,
      balance: Math.max(0, remainingBalance),
      totalInterestPaid,
      totalPaid
    });

    paymentNumber++;
  }

  return schedule;
};

export const generateHELOCSchedule = (
  homeValue: number,
  mortgageBalance: number,
  ltv: number,
  interestRate: number,
  drawPeriodYears: number,
  repaymentPeriodYears: number,
  drawAmount: number,
  startDate: Date = new Date()
): PaymentScheduleItem[] => {
  const schedule: PaymentScheduleItem[] = [];
  const monthlyRate = interestRate / 100 / 12;
  
  // Interest-only payments during draw period
  const interestOnlyPayment = drawAmount * monthlyRate;
  let totalInterestPaid = 0;
  let totalPaid = 0;
  let paymentNumber = 1;

  // Draw period payments (interest only)
  for (let month = 1; month <= drawPeriodYears * 12; month++) {
    const paymentDate = addMonths(startDate, month - 1);
    totalInterestPaid += interestOnlyPayment;
    totalPaid += interestOnlyPayment;

    schedule.push({
      paymentNumber,
      date: format(paymentDate, 'yyyy-MM-dd'),
      payment: interestOnlyPayment,
      principal: 0,
      interest: interestOnlyPayment,
      balance: drawAmount,
      totalInterestPaid,
      totalPaid
    });

    paymentNumber++;
  }

  // Repayment period (principal + interest)
  if (repaymentPeriodYears > 0 && interestRate > 0) {
    const repaymentMonths = repaymentPeriodYears * 12;
    const principalAndInterestPayment = 
      (drawAmount * (monthlyRate * Math.pow(1 + monthlyRate, repaymentMonths))) / 
      (Math.pow(1 + monthlyRate, repaymentMonths) - 1);

    let remainingBalance = drawAmount;

    for (let month = 1; month <= repaymentMonths && remainingBalance > 0.01; month++) {
      const paymentDate = addMonths(startDate, (drawPeriodYears * 12) + month - 1);
      const interestPayment = remainingBalance * monthlyRate;
      const principalPayment = Math.min(principalAndInterestPayment - interestPayment, remainingBalance);
      
      remainingBalance -= principalPayment;
      totalInterestPaid += interestPayment;
      totalPaid += (principalPayment + interestPayment);

      schedule.push({
        paymentNumber,
        date: format(paymentDate, 'yyyy-MM-dd'),
        payment: principalPayment + interestPayment,
        principal: principalPayment,
        interest: interestPayment,
        balance: Math.max(0, remainingBalance),
        totalInterestPaid,
        totalPaid
      });

      paymentNumber++;
    }
  }

  return schedule;
};

export const exportToCSV = (data: CSVExportData): void => {
  const { calculatorType, loanDetails, schedule, summary } = data;
  
  // Create CSV content
  let csvContent = '';
  
  // Add header information
  csvContent += `${calculatorType.toUpperCase()} LOAN PAYMENT SCHEDULE\n`;
  csvContent += `Generated on: ${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}\n`;
  csvContent += `\n`;
  
  // Add loan details
  csvContent += `LOAN DETAILS\n`;
  csvContent += `Loan Amount:,${formatCurrency(loanDetails.amount)}\n`;
  csvContent += `Interest Rate:,${loanDetails.rate.toFixed(3)}%\n`;
  csvContent += `Term:,${loanDetails.term} years\n`;
  if (loanDetails.extraPayment && loanDetails.extraPayment > 0) {
    csvContent += `Extra Payment:,${formatCurrency(loanDetails.extraPayment)}\n`;
  }
  csvContent += `Start Date:,${format(loanDetails.startDate, 'yyyy-MM-dd')}\n`;
  csvContent += `\n`;
  
  // Add summary
  csvContent += `SUMMARY\n`;
  csvContent += `Total Payments:,${summary.totalPayments}\n`;
  csvContent += `Total Interest:,${formatCurrency(summary.totalInterest)}\n`;
  csvContent += `Total Amount:,${formatCurrency(summary.totalAmount)}\n`;
  csvContent += `\n`;
  
  // Add payment schedule headers
  csvContent += `PAYMENT SCHEDULE\n`;
  csvContent += `Payment #,Date,Payment Amount,Principal,Interest,Remaining Balance,Total Interest Paid,Total Paid\n`;
  
  // Add payment schedule data
  schedule.forEach(payment => {
    csvContent += `${payment.paymentNumber},${payment.date},${formatCurrency(payment.payment)},${formatCurrency(payment.principal)},${formatCurrency(payment.interest)},${formatCurrency(payment.balance)},${formatCurrency(payment.totalInterestPaid)},${formatCurrency(payment.totalPaid)}\n`;
  });

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${calculatorType}_payment_schedule_${format(new Date(), 'yyyy-MM-dd')}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const formatCurrency = (amount: number): string => {
  return amount.toLocaleString('en-US', { 
    style: 'currency', 
    currency: 'USD',
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });
};

// Utility function to create chart data from payment schedule
export const createChartData = (schedule: PaymentScheduleItem[]) => {
  return schedule.map(payment => ({
    month: payment.paymentNumber,
    date: payment.date,
    balance: payment.balance,
    totalPaid: payment.totalPaid,
    interestPaid: payment.interest,
    principalPaid: payment.principal,
    payment: payment.payment
  }));
};
