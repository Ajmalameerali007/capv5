

import React from 'react';
import { Icon } from '../Icons';
import { useApp } from '../../hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';

interface AdminSidebarProps {
    currentView: string;
    onSetView: (view: string) => void;
    onSignOut: () => void;
    isOpen: boolean;
    onClose: () => void;
}

interface NavItemProps {
    icon: string;
    label: string;
    isActive: boolean;
    onClick: () => void;
    notificationCount?: number;
}

const NavItem: React.FunctionComponent<NavItemProps> = ({ icon, label, isActive, onClick, notificationCount = 0 }) => (
    <button 
        onClick={onClick} 
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold w-full text-left transition-colors relative ${
            isActive ? 'bg-brand-yellow/80 text-slate-900' : 'text-slate-600 hover:bg-slate-100'
        }`}
    >
        <Icon name={icon} className="w-5 h-5" />
        <span>{label}</span>
        {notificationCount > 0 && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs rounded-full">
                {notificationCount}
            </span>
        )}
    </button>
);

const SidebarContent: React.FC<Omit<AdminSidebarProps, 'isOpen'|'onClose'>> = ({ currentView, onSetView, onSignOut }) => {
    const { getUsersWithPendingKyc, invoices, getAllFinesAndTolls } = useApp();
    const pendingKycCount = getUsersWithPendingKyc().length;
    const pendingInvoiceCount = invoices.filter(inv => inv.status === 'Pending Approval').length;
    const unpaidFinesCount = getAllFinesAndTolls().filter(f => f.status === 'Unpaid').length;
    
    return (
        <div className="w-64 bg-white border-r border-slate-200/70 flex-shrink-0 flex flex-col p-4 h-full">
            <div className="flex items-center gap-2 font-extrabold text-xl mb-8">
                <span className="inline-block h-3 w-3 rounded-full bg-brand-yellow"></span>
                Admin Portal
            </div>
            <nav className="flex-1 space-y-2 overflow-y-auto">
                <NavItem icon="dashboard" label="Dashboard" isActive={currentView === 'dashboard'} onClick={() => onSetView('dashboard')} />
                <NavItem icon="scan-line" label="Check-in/Out" isActive={currentView === 'qr-station'} onClick={() => onSetView('qr-station')} />
                <NavItem icon="calendar-clock" label="Bookings" isActive={currentView === 'bookings'} onClick={() => onSetView('bookings')} />
                <NavItem icon="clipboard-document-check" label="Inspections" isActive={currentView === 'inspections'} onClick={() => onSetView('inspections')} />
                <NavItem icon="id-card" label="KYC Queue" isActive={currentView === 'kyc'} onClick={() => onSetView('kyc')} notificationCount={pendingKycCount} />
                <NavItem icon="users" label="Users" isActive={currentView === 'users'} onClick={() => onSetView('users')} />
                <NavItem icon="car" label="Cars" isActive={currentView === 'cars'} onClick={() => onSetView('cars')} />
                <NavItem icon="compass" label="Car Map" isActive={currentView === 'car-map'} onClick={() => onSetView('car-map')} />
                <NavItem icon="file-text" label="Invoices" isActive={currentView === 'invoices'} onClick={() => onSetView('invoices')} notificationCount={pendingInvoiceCount}/>
                <NavItem icon="shield-exclamation" label="Fines & Tolls" isActive={currentView === 'fines-tolls'} onClick={() => onSetView('fines-tolls')} notificationCount={unpaidFinesCount} />
                <NavItem icon="swatch" label="App Control" isActive={currentView === 'app-control'} onClick={() => onSetView('app-control')} />
                <NavItem icon="wrench" label="Settings" isActive={currentView === 'settings'} onClick={() => onSetView('settings')} />
            </nav>
            <div className="mt-4">
                 <NavItem icon="logout" label="Sign Out" isActive={false} onClick={onSignOut} />
            </div>
        </div>
    )
};

const AdminSidebar: React.FunctionComponent<AdminSidebarProps> = (props) => {
    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden md:block">
                <SidebarContent {...props} />
            </aside>
            
            {/* Mobile Sidebar */}
            <AnimatePresence>
            {props.isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 z-30 md:hidden"
                        onClick={props.onClose}
                    />
                    <motion.aside
                        initial={{ x: '-100%' }}
                        animate={{ x: '0%' }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="fixed top-0 left-0 bottom-0 z-40 md:hidden"
                    >
                       <SidebarContent {...props} />
                    </motion.aside>
                </>
            )}
            </AnimatePresence>
        </>
    );
};

export default AdminSidebar;