import React, { useState } from 'react';
import { useTranslation } from '../contexts/LanguageContext';

interface AuthFormProps {
  mode: 'signup' | 'signin';
  userType: 'farmer' | 'tester';
  onBack: () => void;
  onSuccess: (id: string) => void;
  onForgotPassword: () => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ mode, userType, onBack, onSuccess, onForgotPassword }) => {
  const { t } = useTranslation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const isSignUp = mode === 'signup';
  const userTypeName = t(userType as 'farmer' | 'tester');
  const title = isSignUp ? t('signUpTitle', { userTypeName }) : t('signInTitle', { userTypeName });
  const buttonText = isSignUp ? t('createAccount') : t('signIn');
  const loadingText = isSignUp ? t('creatingAccount') : t('signingIn');
  
  const identifierLabel = isSignUp ? t('emailLabel') : t('idLabel', { userTypeName });
  const identifierType = isSignUp ? 'email' : 'text';
  const identifierPlaceholder = isSignUp ? 'you@example.com' : t('idPlaceholder', { userType: userType.toUpperCase() });
  const identifierAutoComplete = isSignUp ? 'email' : 'username';


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignUp && password !== confirmPassword) {
      setError(t('errorPasswordsDoNotMatch'));
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (password === 'password' || identifier.includes('fail')) {
          throw new Error("Invalid credentials");
      }
      
      let newId = '';
      if (isSignUp) {
        // Generate a new ID on signup
        const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
        newId = `${userType.toUpperCase()}-${randomPart}`;
      }

      onSuccess(newId);

    } catch (err) {
      if (mode === 'signin') {
          setError(t('errorInvalidCredentials', { userTypeName }));
      } else {
          setError(t('errorCouldNotCreateAccount'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300">
      <button onClick={onBack} className="text-teal-400 hover:text-teal-300 mb-6 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        {t('backToPortals')}
      </button>
      <h2 className="text-3xl font-bold text-gray-100 mb-6 text-center">{title}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="identifier" className="block text-sm font-medium text-gray-300 mb-2">
            {identifierLabel}
          </label>
          <input
            id="identifier"
            name="identifier"
            type={identifierType}
            autoComplete={identifierAutoComplete}
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-colors duration-200"
            placeholder={identifierPlaceholder}
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
            {t('passwordLabel')}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-colors duration-200"
            placeholder="••••••••"
          />
        </div>
        {isSignUp && (
          <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300 mb-2">
              {t('confirmPasswordLabel')}
            </label>
            <input
              id="confirm-password"
              name="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-colors duration-200"
              placeholder="••••••••"
            />
          </div>
        )}
        {mode === 'signin' && (
          <div className="text-right">
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-sm text-teal-400 hover:text-teal-300 font-semibold"
            >
              {t('forgotPassword')}
            </button>
          </div>
        )}
        
        {error && (
          <div className="text-center p-3 bg-red-500/10 border border-red-500 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  {loadingText}
                </>
              ) : (
                buttonText
              )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AuthForm;