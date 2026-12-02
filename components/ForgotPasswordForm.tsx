import React, { useState } from 'react';
import { useTranslation } from '../contexts/LanguageContext';

interface ForgotPasswordFormProps {
  userType: 'farmer' | 'tester';
  onBackToSignIn: () => void;
}

const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({ userType, onBackToSignIn }) => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // In a real app, you would call an API to send the reset email
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
      console.log(`Sending password reset link to ${email} for ${userType}`);
      setSubmitted(true);
    } catch (error) {
      console.error("Failed to send reset link:", error);
      // Here you would set an error message state to display to the user
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300">
        <button onClick={onBackToSignIn} className="text-teal-400 hover:text-teal-300 mb-6 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {t('backToSignIn')}
      </button>

      <h2 className="text-3xl font-bold text-gray-100 mb-2 text-center">{t('resetPasswordTitle')}</h2>
      <p className="text-center text-gray-400 mb-6">{t('resetPasswordSubtitle')}</p>
      
      {submitted ? (
        <div className="text-center p-4 bg-gray-700/50 rounded-lg border border-teal-500">
            <h3 className="text-lg font-semibold text-white">{t('checkYourEmail')}</h3>
            <p className="text-gray-300 mt-2">
                {t('passwordResetLinkSent', { email: email })}
            </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              {t('emailLabel')}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-colors duration-200"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  {t('sending')}
                </>
              ) : (
                t('sendResetLink')
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordForm;