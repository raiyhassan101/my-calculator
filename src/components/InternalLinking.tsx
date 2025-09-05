import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator, TrendingUp, DollarSign } from 'lucide-react';

interface RelatedCalculator {
  title: string;
  description: string;
  path: string;
  icon: React.ReactNode;
}

interface InternalLinkingProps {
  relatedCalculators: RelatedCalculator[];
}

const InternalLinking: React.FC<InternalLinkingProps> = ({ relatedCalculators }) => {
  return (
    <section className="mt-12 bg-gray-50 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Financial Tools</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {relatedCalculators.map((calc, index) => (
          <Link
            key={index}
            to={calc.path}
            className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 text-blue-600 group-hover:text-blue-700 transition-colors">
                {calc.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {calc.title}
                </h3>
                <p className="text-xs text-gray-600 mt-1">{calc.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default InternalLinking;