import React, { memo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { format } from 'date-fns';

interface ChartDataPoint {
  month: number;
  date: string;
  balance: number;
  totalPaid: number;
  interestPaid: number;
  principalPaid: number;
  payment: number;
}

interface PaymentChartProps {
  data: ChartDataPoint[];
  calculatorType: 'mortgage' | 'auto' | 'personal' | 'business' | 'heloc';
  title?: string;
}

const PaymentChart: React.FC<PaymentChartProps> = memo(({ data, calculatorType, title }) => {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-64 bg-gray-50 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Enter loan details to see payment visualization</p>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatTooltip = (value: number, name: string) => {
    return [formatCurrency(value), name];
  };

  const getChartColors = () => {
    switch (calculatorType) {
      case 'mortgage':
        return { primary: '#2563eb', secondary: '#dc2626', tertiary: '#16a34a' };
      case 'auto':
        return { primary: '#7c3aed', secondary: '#ea580c', tertiary: '#059669' };
      case 'personal':
        return { primary: '#0891b2', secondary: '#be123c', tertiary: '#65a30d' };
      case 'business':
        return { primary: '#9333ea', secondary: '#c2410c', tertiary: '#15803d' };
      case 'heloc':
        return { primary: '#059669', secondary: '#dc2626', tertiary: '#2563eb' };
      default:
        return { primary: '#2563eb', secondary: '#dc2626', tertiary: '#16a34a' };
    }
  };

  const colors = getChartColors();

  return (
    <div className="w-full bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {title || 'Payment Schedule Visualization'}
      </h3>
      
      {/* Balance Over Time Chart */}
      <div className="mb-8">
        <h4 className="text-md font-medium text-gray-700 mb-3">Remaining Balance Over Time</h4>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colors.primary} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={colors.primary} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => {
                try {
                  return format(new Date(value), 'MMM yy');
                } catch {
                  return value;
                }
              }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip 
              formatter={formatTooltip}
              labelFormatter={(value) => {
                try {
                  return format(new Date(value), 'MMM yyyy');
                } catch {
                  return value;
                }
              }}
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Area
              type="monotone"
              dataKey="balance"
              stroke={colors.primary}
              strokeWidth={2}
              fill="url(#balanceGradient)"
              dot={{ fill: colors.primary, strokeWidth: 2, r: 3 }}
              activeDot={{ r: 5, stroke: colors.primary, strokeWidth: 2, fill: 'white' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Payment Breakdown Chart */}
      <div>
        <h4 className="text-md font-medium text-gray-700 mb-3">Payment Breakdown</h4>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => {
                try {
                  return format(new Date(value), 'MMM yy');
                } catch {
                  return value;
                }
              }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip 
              formatter={formatTooltip}
              labelFormatter={(value) => {
                try {
                  return format(new Date(value), 'MMM yyyy');
                } catch {
                  return value;
                }
              }}
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="principalPaid"
              stroke={colors.primary}
              strokeWidth={2}
              dot={{ fill: colors.primary, strokeWidth: 2, r: 3 }}
              name="Principal Payment"
            />
            <Line
              type="monotone"
              dataKey="interestPaid"
              stroke={colors.secondary}
              strokeWidth={2}
              dot={{ fill: colors.secondary, strokeWidth: 2, r: 3 }}
              name="Interest Payment"
            />
            <Line
              type="monotone"
              dataKey="totalPaid"
              stroke={colors.tertiary}
              strokeWidth={2}
              dot={{ fill: colors.tertiary, strokeWidth: 2, r: 3 }}
              name="Total Paid"
              strokeDasharray="5 5"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

PaymentChart.displayName = 'PaymentChart';

export default PaymentChart;
