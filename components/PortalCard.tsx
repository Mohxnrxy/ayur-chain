import React from 'react';
import { View } from '../App';
import { useTranslation } from '../contexts/LanguageContext';

interface PortalCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText?: string;
  auth?: boolean;
  portalType: 'farmer' | 'tester' | 'customer';
  onNavigate?: (view: View) => void;
}

const PortalCard: React.FC<PortalCardProps> = ({ icon, title, description, buttonText, auth, portalType, onNavigate }) => {
  const { t } = useTranslation();
  const handleAuthClick = (type: 'signup' | 'signin') => {
    if (onNavigate && (portalType === 'farmer' || portalType === 'tester')) {
      onNavigate(`${portalType}-${type}` as View);
    }
  };

  return (
    <div className="flex flex-col w-full max-w-sm bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-teal-500/10 hover:border-teal-400">
      <div className="flex-shrink-0 w-16 h-16 mb-6 rounded-full bg-gray-700/50 border border-gray-600 flex items-center justify-center text-teal-300">
        {icon}
      </div>
      <div className="flex-grow">
        <h3 className="text-2xl font-bold text-gray-100 mb-3">{title}</h3>
        <p className="text-gray-400 leading-relaxed">
          {description}
        </p>
      </div>
      <div className="mt-8">
        {auth ? (
          <>
            <button
              onClick={() => handleAuthClick('signin')}
              className="w-full py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200"
            >
              {t('signIn')}
            </button>
            <p className="text-center text-sm text-gray-400 mt-4">
              {t('dontHaveAccount')}{' '}
              <button
                onClick={() => handleAuthClick('signup')}
                className="font-semibold text-teal-400 hover:text-teal-300 transition-colors bg-transparent border-none p-0 cursor-pointer"
              >
                {t('createAccount')}
              </button>
            </p>
          </>
        ) : (
          <button 
            onClick={() => portalType === 'customer' && onNavigate ? onNavigate('customer-portal') : undefined}
            className="w-full py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200"
            >
            {buttonText}
          </button>
        )}
      </div>
    </div>
  );
};

export default PortalCard;