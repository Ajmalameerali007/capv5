import React from 'react';
import { View } from '../types';
import { Icon } from './Icons';
import { useApp } from '../hooks/useAuth';

interface BottomNavBarProps {
    currentView: View;
    onNavigate: (view: View) => void;
    onSignInClick: () => void;
}

const NavItem = ({ icon, label, isActive, onClick }: { icon: string, label: string, isActive: boolean, onClick: () => void }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center gap-1 w-full pt-2 pb-1 transition-colors ${isActive ? 'text-brand-yellow' : 'text-black/60 hover:text-black'}`}>
        <Icon name={icon} className="w-6 h-6" />
        <span className="text-xs font-semibold">{label}</span>
    </button>
);

const BottomNavBar: React.FunctionComponent<BottomNavBarProps> = ({ currentView, onNavigate, onSignInClick }) => {
    const { isAuthenticated } = useApp();
    
    return (
        <footer className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-black/10 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] flex md:hidden z-40">
            <NavItem
                icon="home"
                label="Home"
                isActive={currentView === 'home'}
                onClick={() => onNavigate('home')}
            />
            <NavItem
                icon="compass"
                label="Explore"
                isActive={currentView === 'catalogue' || currentView === 'carDetail'}
                onClick={() => onNavigate('catalogue')}
            />
            {isAuthenticated ? (
                <NavItem
                    icon="user"
                    label="Profile"
                    isActive={currentView.startsWith('profile')}
                    onClick={() => onNavigate('profile')}
                />
            ) : (
                <NavItem
                    icon="user"
                    label="Sign In"
                    isActive={false}
                    onClick={onSignInClick}
                />
            )}
        </footer>
    );
};

export default BottomNavBar;