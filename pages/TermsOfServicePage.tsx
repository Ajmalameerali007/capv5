

import React from 'react';
import { View } from '../types';
import { useApp } from '../hooks/useAuth';

interface TermsOfServicePageProps {
    onNavigate: (view: View) => void;
}

const TermsOfServicePage: React.FunctionComponent<TermsOfServicePageProps> = ({ onNavigate }) => {
    const { settings } = useApp();
  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-16 md:py-24">
       <button onClick={() => onNavigate('home')} className={`mb-8 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors`}>&larr; Back to Home</button>
        <div className="bg-white p-8 sm:p-12 rounded-2xl ring-1 ring-slate-200/70">
          <div 
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: settings.termsOfService }}
          />
       </div>
    </div>
  );
};

export default TermsOfServicePage;
