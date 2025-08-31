

import React from 'react';
import { useApp } from '../../hooks/useAuth';
import { Icon } from '../Icons';
import TodayBoard from './TodayBoard';
import { CarStatus } from '../../types';

const StatCard: React.FC<{ title: string; value: string | number; icon: string }> = ({ title, value, icon }) => (
    <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/70 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-brand-yellow/20 rounded-full">
            <Icon name={icon} className="w-6 h-6 text-brand-yellow" />
        </div>
        <div>
            <p className="text-sm text-slate-500 font-medium">{title}</p>
            <p className="text-2xl sm:text-3xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);

const UserActivityWidget: React.FC = () => {
    const { getAllUsers, getUsersWithPendingKyc } = useApp();
    const allUsers = getAllUsers();
    
    const newUsersThisWeek = allUsers.filter(user => {
        const signupDate = new Date(user.signupDate);
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        return signupDate > oneWeekAgo;
    }).length;

    const pendingKycCount = getUsersWithPendingKyc().length;

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm h-full">
            <h3 className="font-bold text-slate-800 text-lg mb-4">User Activity</h3>
            <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">New sign-ups (7d)</span>
                    <span className="font-bold text-slate-800 text-lg">{newUsersThisWeek}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Pending Verifications</span>
                    <span className="font-bold text-red-600 text-lg">{pendingKycCount}</span>
                </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Total Users</span>
                    <span className="font-bold text-slate-800 text-lg">{allUsers.length}</span>
                </div>
            </div>
        </div>
    );
};

const FleetStatusWidget: React.FC = () => {
    const { cars } = useApp();
    
    const statusCounts = cars.reduce((acc, car) => {
        acc[car.status] = (acc[car.status] || 0) + 1;
        return acc;
    }, {} as Record<CarStatus, number>);

    const totalCars = cars.length;

    const statuses: CarStatus[] = ['Available', 'Booked', 'In Service'];
    const statusColors: Record<CarStatus, string> = {
        'Available': 'bg-green-500',
        'Booked': 'bg-blue-500',
        'In Service': 'bg-yellow-500',
    };

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm h-full">
            <h3 className="font-bold text-slate-800 text-lg mb-4">Fleet Status</h3>
            <div className="space-y-4">
                {statuses.map(status => {
                    const count = statusCounts[status] || 0;
                    const percentage = totalCars > 0 ? (count / totalCars) * 100 : 0;
                    return (
                        <div key={status}>
                            <div className="flex justify-between items-center mb-1 text-sm">
                                <span className="font-medium text-slate-600">{status}</span>
                                <span className="font-bold text-slate-800">{count} / {totalCars}</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2.5">
                                <div className={`${statusColors[status]} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

const RecentBookingsWidget: React.FC = () => {
    const { getAllBookings, getAllUsers } = useApp();
    
    const recentBookings = getAllBookings()
        .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime())
        .slice(0, 5);

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Recent Bookings</h2>
            <ul className="divide-y divide-slate-100">
                {recentBookings.length > 0 ? (
                    recentBookings.map(booking => {
                        const user = getAllUsers().find(u => u.id === booking.userId);
                        return (
                            <li key={booking.id} className="flex items-center justify-between py-3">
                                <div className="flex items-center gap-3">
                                    <img src={booking.car.images[0]} alt={booking.car.name} className="w-16 h-12 object-cover rounded-md bg-slate-200" />
                                    <div>
                                        <p className="font-semibold text-sm text-slate-800">{booking.car.name}</p>
                                        <p className="text-xs text-slate-500">{user?.name || 'Unknown'} on {new Date(booking.bookingDate).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded">{booking.id}</span>
                            </li>
                        );
                    })
                ) : (
                    <p className="text-sm text-slate-400 py-4 text-center">No bookings have been made yet.</p>
                )}
            </ul>
        </div>
    );
}

const AdminDashboard: React.FunctionComponent = () => {
    const { getAllUsers, getUsersWithPendingKyc, cars, getAllBookings } = useApp();
    
    const stats = {
        totalUsers: getAllUsers().length,
        pendingKyc: getUsersWithPendingKyc().length,
        totalCars: cars.length,
        activeBookings: getAllBookings().filter(b => b.status === 'On Trip').length
    };

    return (
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Users" value={stats.totalUsers} icon="users" />
                <StatCard title="Pending KYC" value={stats.pendingKyc} icon="id-card" />
                <StatCard title="Total Cars" value={stats.totalCars} icon="car" />
                <StatCard title="Active Rentals" value={stats.activeBookings} icon="key" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <TodayBoard />
                    <RecentBookingsWidget />
                </div>
                <div className="lg:col-span-1 space-y-6">
                    <UserActivityWidget />
                    <FleetStatusWidget />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;