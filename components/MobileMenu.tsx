import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { View } from '../types';
import { Icon } from './Icons';
import { useApp } from '../hooks/useAuth';
import Button from './Button';
import { useNotification } from '../hooks/useNotification';

interface MobileMenuProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (view: View) => void;
    onSignInClick: () => void;
}

const MobileMenu: React.FunctionComponent<MobileMenuProps> = ({ isOpen, onClose, onNavigate, onSignInClick }) => {
    const { isAuthenticated, signOut } = useApp();
    const { showNotification } = useNotification();
    
    const handleNavigation = (view: View) => {
        onNavigate(view);
        onClose();
    };

    const handleSignIn = () => {
        onSignInClick();
        onClose();
    }
    
    const handleSignOut = () => {
        signOut();
        onClose();
        handleNavigation('home');
        showNotification('You have been signed out.', 'success');
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 z-[60] md:hidden"
                    />
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="fixed top-0 left-0 bottom-0 w-full max-w-xs bg-white z-[70] p-6 flex flex-col"
                    >
                        <div className="flex items-center gap-2 font-extrabold text-xl mb-8">
                          <span className="inline-block h-3 w-3 rounded-full bg-brand-yellow"></span>
                          Capital Rental Cars
                        </div>

                        <nav className="flex-1 flex flex-col gap-2">
                           <a href="#" onClick={(e) => { e.preventDefault(); handleNavigation('home'); }} className="flex items-center gap-3 p-3 rounded-lg text-lg font-semibold hover:bg-black/[.03]"><Icon name="home" className="w-6 h-6"/> Home</a>
                           <a href="#" onClick={(e) => { e.preventDefault(); handleNavigation('catalogue'); }} className="flex items-center gap-3 p-3 rounded-lg text-lg font-semibold hover:bg-black/[.03]"><Icon name="compass" className="w-6 h-6"/> Explore Cars</a>
                           <a href="#" onClick={(e) => { e.preventDefault(); handleNavigation('profile'); }} className="flex items-center gap-3 p-3 rounded-lg text-lg font-semibold hover:bg-black/[.03]"><Icon name="user" className="w-6 h-6"/> My Profile</a>
                        </nav>
                        
                        <div className="mt-auto">
                            {isAuthenticated ? (
                                <Button onClick={handleSignOut} variant="dark" size="lg" className="w-full">
                                    <Icon name="logout" className="w-5 h-5 mr-2" />
                                    Sign Out
                                </Button>
                            ) : (
                                <Button onClick={handleSignIn} variant="primary" size="lg" className="w-full">
                                    Sign In / Sign Up
                                </Button>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default MobileMenu;