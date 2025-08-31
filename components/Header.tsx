

import React, { useState } from 'react';
import { useApp } from '../hooks/useAuth';
import { Icon } from './Icons';
import { CarBodyType, View } from '../types';
import { useNotification } from '../hooks/useNotification';
import SearchBar from './SearchBar';
import Button from './Button';

interface HeaderProps {
    onNavigate: (view: View) => void;
    onSignInClick: () => void;
    onMenuClick: () => void;
    onViewCarDetails: (carId: string) => void;
    onNavigateToCatalogueWithFilter: (filter: { bodyTypes?: CarBodyType[], minPrice?: number, minSeats?: number }) => void;
}

const Header: React.FunctionComponent<HeaderProps> = ({ onNavigate, onSignInClick, onMenuClick, onViewCarDetails, onNavigateToCatalogueWithFilter }) => {
  const { isAuthenticated, user, signOut } = useApp();
  const { showNotification } = useNotification();
  const [isProfileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleSignOut = () => {
    signOut();
    showNotification('You have been signed out.', 'success');
    setProfileMenuOpen(false); 
    onNavigate('home');
  }

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-6 md:px-10 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-shrink-0">
            <button onClick={onMenuClick} className="md:hidden p-2 -ml-2 text-slate-700 hover:text-slate-900">
                <Icon name="menu" className="w-6 h-6" />
            </button>
            <a href="#" onClick={(e) => {e.preventDefault(); onNavigate('home')}} className="flex items-center gap-2 font-extrabold text-xl text-slate-900">
              <span className="inline-block h-3 w-3 rounded-full bg-brand-yellow"></span>
              <span className="hidden sm:inline">Capital Rental Cars</span>
              <span className="sm:hidden">Capital</span>
            </a>
        </div>

        <div className="hidden md:flex flex-1 justify-center px-4 min-w-0">
          <SearchBar onViewCarDetails={onViewCarDetails} onNavigateToCatalogueWithFilter={onNavigateToCatalogueWithFilter} />
        </div>

        <div className="flex items-center gap-2 md:gap-6 flex-shrink-0 justify-end">
           {isAuthenticated && user ? (
               <div className="relative">
                 <button 
                    onClick={() => setProfileMenuOpen(!isProfileMenuOpen)}
                    onBlur={() => setTimeout(() => setProfileMenuOpen(false), 200)}
                    className="flex items-center gap-2 p-2 rounded-full text-md font-medium text-slate-800 hover:bg-slate-100 transition-colors"
                  >
                   {user.picture ? (
                     <img src={user.picture} alt="Profile" className="w-8 h-8 rounded-full" />
                   ) : (
                     <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <Icon name="user" className="w-5 h-5 text-slate-600" />
                     </div>
                   )}
                   <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
                 </button>
                 {isProfileMenuOpen && (
                   <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-50">
                     <a 
                       href="#" 
                       onClick={(e) => { e.preventDefault(); onNavigate('profile'); setProfileMenuOpen(false); }}
                       className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                     >
                       <Icon name="user" className="w-5 h-5"/>
                       My Profile
                      </a>
                     <a 
                       href="#" 
                       onClick={(e) => { e.preventDefault(); handleSignOut(); }}
                       className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                       <Icon name="logout" className="w-5 h-5" />
                       Sign Out
                      </a>
                   </div>
                 )}
               </div>
           ) : (
             <nav className="hidden md:flex items-center gap-4">
                <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('catalogue'); }} className="text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors">Explore</a>
                <Button onClick={onSignInClick} variant="dark" size="sm" className="rounded-full">Sign In</Button>
             </nav>
           )}
        </div>
      </div>
    </header>
  );
};

export default Header;