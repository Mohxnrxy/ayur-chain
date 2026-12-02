import React, { useState } from 'react';
import PortalCard from './components/PortalCard';
import AuthForm from './components/AuthForm';
import FarmerIcon from './components/icons/FarmerIcon';
import TesterIcon from './components/icons/TesterIcon';
import CustomerIcon from './components/icons/CustomerIcon';
import FarmerDashboard from './components/FarmerDashboard';
import ForgotPasswordForm from './components/ForgotPasswordForm';
import TesterDashboard from './components/TesterDashboard';
import CustomerPortal from './components/CustomerPortal';
import ProductDetail from './components/ProductDetail';
import { LanguageProvider, useTranslation } from './contexts/LanguageContext';

export type View =
  | 'landing'
  | 'main'
  | 'farmer-signup'
  | 'farmer-signin'
  | 'tester-signup'
  | 'tester-signin'
  | 'farmer-verification'
  | 'tester-dashboard'
  | 'customer-portal'
  | 'customer-product-detail'
  | 'farmer-forgot-password'
  | 'tester-forgot-password'
  | 'farmer-signup-success'
  | 'tester-signup-success';

const AppContent: React.FC = () => {
  const [view, setView] = useState<View>('landing');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [generatedId, setGeneratedId] = useState<string | null>(null);
  const { t, setLanguage, language } = useTranslation();


  const handleNavigate = (newView: View) => {
    setView(newView);
  };

  const renderLandingView = () => (
    <div className="text-center animate-fade-in">
      <button
        onClick={() => handleNavigate('main')}
        className="py-4 px-10 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-all duration-300 transform hover:scale-105 text-lg"
      >
        {t('welcome')}
      </button>
    </div>
  );

  const renderMainView = () => (
    <div className="w-full animate-fade-in">
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between mb-8 px-4">
             <button
                onClick={() => handleNavigate('landing')}
                className="text-teal-400 hover:text-teal-300 flex items-center transition-colors text-lg font-semibold"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                {t('back')}
            </button>
            <div className="relative">
                 <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m-9 9h18" />
                    </svg>
                </div>
                <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as 'en' | 'ta' | 'hi')}
                    className="bg-gray-700/50 border border-gray-600 rounded-lg text-white py-2 pl-10 pr-8 focus:outline-none focus:ring-2 focus:ring-teal-400 appearance-none"
                    aria-label={t('selectLanguage')}
                >
                    <option value="en">{t('langEnglish')}</option>
                    <option value="ta">{t('langTamil')}</option>
                    <option value="hi">{t('langHindi')}</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 px-4">
            <PortalCard
                icon={<FarmerIcon />}
                title={t('farmerPortalTitle')}
                description={t('farmerPortalDesc')}
                auth
                portalType="farmer"
                onNavigate={handleNavigate}
            />
            <PortalCard
                icon={<TesterIcon />}
                title={t('testerPortalTitle')}
                description={t('testerPortalDesc')}
                auth
                portalType="tester"
                onNavigate={handleNavigate}
            />
            <PortalCard
                icon={<CustomerIcon />}
                title={t('customerPortalTitle')}
                description={t('customerPortalDesc')}
                buttonText={t('exploreProducts')}
                portalType="customer"
                onNavigate={handleNavigate}
            />
        </div>
    </div>
  );

  const renderAuthView = () => {
    if (view === 'landing' || view === 'main' || view === 'farmer-verification' || view === 'tester-dashboard' || view.includes('customer') || view.includes('forgot-password') || view.includes('signup-success')) return null;

    const [portalType, authType] = view.split('-');
    
    return (
      <AuthForm
        mode={authType as 'signup' | 'signin'}
        userType={portalType as 'farmer' | 'tester'}
        onBack={() => handleNavigate('main')}
        onSuccess={(id) => {
          if (authType === 'signup') {
            setGeneratedId(id);
            handleNavigate(`${portalType}-signup-success` as View);
          } else if (authType === 'signin') {
            const dashboardView: Record<string, View> = {
              farmer: 'farmer-verification',
              tester: 'tester-dashboard',
            };
            const nextView = dashboardView[portalType];
            if (nextView) {
              handleNavigate(nextView);
            }
          }
        }}
        onForgotPassword={() => handleNavigate(`${portalType}-forgot-password` as View)}
      />
    );
  };
  
  const renderSignupSuccessView = () => {
    if (!view.includes('-signup-success') || !generatedId) return null;
    
    const [portalType] = view.split('-');
    const userTypeName = t(portalType as 'farmer' | 'tester');

    return (
        <div className="w-full max-w-md text-center p-8 bg-gray-800/50 backdrop-blur-sm border border-teal-500 rounded-2xl animate-fade-in">
            <h3 className="text-2xl font-bold text-white mb-2">{t('accountCreated')}</h3>
            <p className="text-lg text-gray-300 mb-4">{t('saveYourId')}</p>
            <div className="bg-gray-900 rounded-lg p-4 text-center my-4">
              <p className="text-gray-400 text-sm uppercase tracking-wider">{t('yourId', { userTypeName })}</p>
              <p className="text-2xl font-mono font-bold text-teal-400 select-all mt-1">{generatedId}</p>
            </div>
            <button
              onClick={() => {
                setGeneratedId(null);
                handleNavigate(`${portalType}-signin` as View);
              }}
              className="mt-8 py-2 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200"
            >
              {t('proceedToSignIn')}
            </button>
        </div>
    );
  };


  const renderFarmerDashboard = () => {
    if (view !== 'farmer-verification') return null;
    return <FarmerDashboard onLogout={() => handleNavigate('main')} />;
  }

  const renderTesterDashboard = () => {
    if (view !== 'tester-dashboard') return null;
    return <TesterDashboard onLogout={() => handleNavigate('main')} />;
  }

  const renderCustomerPortal = () => {
    if (view !== 'customer-portal') return null;
    return <CustomerPortal onSelectProduct={(product) => {
      setSelectedProduct(product);
      handleNavigate('customer-product-detail');
    }} onBack={() => handleNavigate('main')} />;
  };
  
  const renderProductDetail = () => {
    if (view !== 'customer-product-detail' || !selectedProduct) return null;
    return <ProductDetail product={selectedProduct} onBack={() => handleNavigate('customer-portal')} />;
  }


  const renderForgotPasswordView = () => {
    if (!view.includes('forgot-password')) return null;

    const [portalType] = view.split('-');
    return (
      <ForgotPasswordForm
        userType={portalType as 'farmer' | 'tester'}
        onBackToSignIn={() => handleNavigate(`${portalType}-signin` as View)}
      />
    );
  };

  const isPortalView = view !== 'landing' && view !== 'main';

  return (
    <div className="min-h-screen bg-black/70 text-white flex flex-col items-center justify-center p-4 selection:bg-teal-500/20">
      <div className={`text-center transition-all duration-500 ${isPortalView || view === 'main' ? 'mb-8' : 'mb-12'}`}>
        <h1 className={`font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500 mb-2 transition-all duration-500 pb-2 ${isPortalView ? 'text-4xl' : 'text-5xl'}`}>
          {t('title')}
        </h1>
        <p className={`text-gray-400 transition-all duration-500 ${isPortalView ? 'text-base' : 'text-lg'}`}>
          {t('subtitle')}
        </p>
      </div>
      
      <div className="w-full max-w-7xl mx-auto flex items-center justify-center">
        {view === 'landing' && renderLandingView()}
        {view === 'main' && renderMainView()}
        {renderAuthView()}
        {renderSignupSuccessView()}
        {renderFarmerDashboard()}
        {renderTesterDashboard()}
        {renderCustomerPortal()}
        {renderProductDetail()}
        {renderForgotPasswordView()}
      </div>
    </div>
  );
};

const App: React.FC = () => (
    <LanguageProvider>
        <AppContent />
    </LanguageProvider>
);

export default App;