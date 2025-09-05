import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface PostCalculationPromptProps {
  message: string;
  linkText: string;
  linkPath: string;
}

const PostCalculationPrompt: React.FC<PostCalculationPromptProps> = ({
  message,
  linkText,
  linkPath
}) => {
  return (
    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-100">
      <div className="flex items-center justify-between">
        <span className="text-gray-700 font-medium">{message}</span>
        <Link
          to={linkPath}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-white rounded-md border border-blue-200 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
        >
          {linkText}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default PostCalculationPrompt;