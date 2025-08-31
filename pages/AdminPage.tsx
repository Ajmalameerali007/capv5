

import React, { useState } from 'react';
import { useApp } from '../hooks/useAuth';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminDashboard from '../components/admin/AdminDashboard';
import AdminKycQueue from '../components/admin/AdminKycQueue';
import AdminUserManagement from '../components/admin/AdminUserManagement';
import { View } from '../types';
import AdminCarManagement from '../components/admin/AdminCarManagement';
import AdminBookings from '../components/admin/AdminBookings';
import AdminInvoices from '../components/admin/AdminInvoices';
import AdminQRStation from '../components/admin/AdminQRStation';
import AdminSettings from '../components/admin/AdminSettings';
import { useNotification } from '../hooks/useNotification';
import AdminAppControl from '../components/admin/AdminAppControl';
import AdminFinesAndTolls from '../components/admin/AdminFinesAndTolls';
import AdminInspections from '../components/admin/AdminInspections';
import AdminCarMap from '../components/admin/AdminCarMap';
import { Icon } from '../components/Icons';

interface AdminPageProps {
    onNavigate: (view: View) => void;
}

const AdminPage: React.FunctionComponent<AdminPageProps> = ({ onNavigate }) => {
    const [adminView, setAdminView] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { signOutAdmin } = useApp();
    const { showNotification } = useNotification();

    const handleSignOut = () => {
        signOutAdmin();
        showNotification('Admin signed out successfully.', 'success');
        onNavigate('home');
    }

    const handleSetView = (view: string) => {
        setAdminView(view);
        setIsSidebarOpen(false); // Close sidebar on navigation
    }

    const renderAdminContent = () => {
        switch (adminView) {
            case 'qr-station':
                return <AdminQRStation />;
            case 'kyc':
                return <AdminKycQueue />;
            case 'users':
                return <AdminUserManagement />;
            case 'cars':
                return <AdminCarManagement />;
            case 'car-map':
                return <AdminCarMap />;
            case 'bookings':
                return <AdminBookings />;
            case 'invoices':
                return <AdminInvoices />;
            case 'inspections':
                return <AdminInspections />;
            case 'fines-tolls':
                return <AdminFinesAndTolls />;
            case 'app-control':
                return <AdminAppControl />;
            case 'settings':
                return <AdminSettings />;
            case 'dashboard':
            default:
                return <AdminDashboard />;
        }
    }

    return (
        <div className="min-h-screen bg-slate-100 flex">
            <AdminSidebar 
                currentView={adminView}
                onSetView={handleSetView}
                onSignOut={handleSignOut}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />
            <div className="flex-1 flex flex-col">
                <header className="md:hidden sticky top-0 z-10 bg-white shadow-sm p-4 flex items-center justify-between">
                     <div className="flex items-center gap-2 font-extrabold text-lg">
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-yellow"></span>
                        Admin
                    </div>
                    <button onClick={() => setIsSidebarOpen(true)} className="p-2">
                        <Icon name="menu" className="w-6 h-6" />
                    </button>
                </header>
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                    {renderAdminContent()}
                </main>
            </div>
        </div>
    );
};

export default AdminPage;