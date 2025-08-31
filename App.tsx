


import React, { useState, useCallback, useLayoutEffect, useEffect } from 'react';
import HomePage from './pages/HomePage';
import CataloguePage from './pages/CataloguePage';
import { CarDetailPage } from './pages/CarDetailPage';
import ProfilePage from './pages/ProfilePage';
import Header from './components/Header';
import Footer from './components/Footer';
import SplashPage from './pages/SplashPage';
import AuthModal from './components/AuthModal';
import NotificationComponent from './components/Notification';
import { View, CarBodyType, Booking } from './types';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import { AnimatePresence, motion } from 'framer-motion';
import BottomNavBar from './components/BottomNavBar';
import AIChatbot from './components/AIChatbot';
import MobileMenu from './components/MobileMenu';
import { useApp } from './hooks/useAuth';
import AdminPage from './pages/AdminPage';
import AdminLoginPage from './pages/AdminLoginPage';
import RentalAgreementPage from './pages/RentalAgreementPage';
import PaymentStatusPage from './pages/PaymentStatusPage';

type FilterSettings = {
  bodyTypes?: CarBodyType[];
  minPrice?: number;
  minSeats?: number;
};

const App: React.FunctionComponent = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [initialFilter, setInitialFilter] = useState<FilterSettings | undefined>(undefined);
  const [bookingToSign, setBookingToSign] = useState<Booking | null>(null);
  const [paymentStatusInfo, setPaymentStatusInfo] = useState<{ state: string; pi: string } | null>(null);
  const { isAdminAuthenticated } = useApp();

  const navigateTo = useCallback((view: View) => {
    if (view === 'admin' && !isAdminAuthenticated) {
        setCurrentView('admin-login');
        return;
    }

    if (currentView === 'catalogue' && view !== 'carDetail') {
        setInitialFilter(undefined);
    }
    setCurrentView(view);
    setMenuOpen(false); // Close menu on navigation
  }, [currentView, isAdminAuthenticated]);
  
  const handleEnterApp = useCallback(() => {
    setShowSplash(false);
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView, selectedCarId]);

  // Effect to handle redirect from Ziina payment page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const state = params.get('state');
    const pi = params.get('pi');

    if (state && pi) {
      setPaymentStatusInfo({ state, pi });
      navigateTo('paymentStatus');
      // Clean URL to prevent re-triggering on refresh
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [navigateTo]);

  const viewCarDetails = useCallback((carId: string) => {
    setSelectedCarId(carId);
    navigateTo('carDetail');
  }, [navigateTo]);
  
  const navigateToCatalogueWithFilter = useCallback((filter: FilterSettings) => {
      setInitialFilter(filter);
      navigateTo('catalogue');
  }, [navigateTo]);
  
  const handleProceedToAgreement = (booking: Booking) => {
    setBookingToSign(booking);
    navigateTo('rentalAgreement');
  };

  if (showSplash) {
    return <SplashPage onEnter={handleEnterApp} />;
  }

  // Admin-specific views that don't use the main app layout
  if (isAdminAuthenticated && currentView.startsWith('admin')) {
      return <AdminPage onNavigate={navigateTo} />;
  }
  if (currentView === 'admin-login') {
      return <AdminLoginPage onNavigate={navigateTo} />;
  }
  
  const renderContent = () => {
    switch (currentView) {
      case 'catalogue':
        return <CataloguePage onViewCarDetails={viewCarDetails} initialFilter={initialFilter} />;
      case 'carDetail':
        if (selectedCarId) {
          return <CarDetailPage carId={selectedCarId} onBack={() => navigateTo('catalogue')} onSignInClick={() => setAuthModalOpen(true)} onNavigateToProfile={() => navigateTo('profile')} onProceedToAgreement={handleProceedToAgreement} />;
        }
        navigateTo('catalogue');
        return null;
      case 'profile':
        return <ProfilePage onNavigate={navigateTo} />;
      case 'privacy':
        return <PrivacyPolicyPage onNavigate={navigateTo} />;
      case 'terms':
        return <TermsOfServicePage onNavigate={navigateTo} />;
      case 'rentalAgreement':
        if (bookingToSign) {
            return <RentalAgreementPage bookingId={bookingToSign.id} onNavigate={navigateTo} />;
        }
        navigateTo('profile');
        return null;
      case 'paymentStatus':
        if (paymentStatusInfo) {
          return <PaymentStatusPage intentId={paymentStatusInfo.pi} stateHint={paymentStatusInfo.state} onNavigate={navigateTo} />;
        }
        navigateTo('home');
        return null;
      case 'home':
      default:
        return <HomePage onNavigate={navigateTo} onNavigateToCatalogueWithFilter={navigateToCatalogueWithFilter} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col antialiased bg-white text-slate-800">
      <Header 
        onNavigate={navigateTo} 
        onSignInClick={() => setAuthModalOpen(true)} 
        onMenuClick={() => setMenuOpen(true)} 
        onViewCarDetails={viewCarDetails}
        onNavigateToCatalogueWithFilter={navigateToCatalogueWithFilter}
      />
      <MobileMenu isOpen={isMenuOpen} onClose={() => setMenuOpen(false)} onNavigate={navigateTo} onSignInClick={() => setAuthModalOpen(true)} />
       <AnimatePresence mode="wait">
        <motion.main
            key={currentView + (selectedCarId || '')}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="flex-grow pb-20 md:pb-0"
        >
            {renderContent()}
        </motion.main>
      </AnimatePresence>
      <Footer onNavigate={navigateTo} />
      <BottomNavBar currentView={currentView} onNavigate={navigateTo} onSignInClick={() => setAuthModalOpen(true)} />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setAuthModalOpen(false)} onNavigate={navigateTo} />
      <NotificationComponent />
      <AIChatbot onViewCarDetails={viewCarDetails} />
    </div>
  );
};

export default App;