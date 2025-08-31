

import React, { useState, useMemo } from 'react';
import { useApp } from '../../hooks/useAuth';
import { Icon } from '../Icons';
import Button from '../Button';
import { FineOrToll, User, Booking } from '../../types';
import { useNotification } from '../../hooks/useNotification';

const StatusBadge: React.FC<{ status: FineOrToll['status'] }> = ({ status }) => {
    const statusStyles: Record<FineOrToll['status'], string> = {
        'Unpaid': 'bg-red-100 text-red-800',
        'Paid': 'bg-green-100 text-green-800',
        'Disputed': 'bg-yellow-100 text-yellow-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};


const AdminFinesAndTolls: React.FunctionComponent = () => {
    const { getAllUsers, getAllBookings, getAllFinesAndTolls, addFineOrToll } = useApp();
    const { showNotification } = useNotification();
    const allUsers = getAllUsers().filter(u => u.email !== 'admin'); // Exclude admin
    const allBookings = getAllBookings();
    const allFines = getAllFinesAndTolls();

    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const [selectedBookingId, setSelectedBookingId] = useState<string>('');
    const [type, setType] = useState<'Fine' | 'Toll'>('Fine');
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState<number>(0);

    const availableBookings = useMemo(() => {
        return allBookings.filter(b => b.userId === selectedUserId);
    }, [selectedUserId, allBookings]);
    
    const resetForm = () => {
        setSelectedUserId('');
        setSelectedBookingId('');
        setType('Fine');
        setDescription('');
        setAmount(0);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserId || !selectedBookingId || !description || amount <= 0) {
            showNotification('Please fill out all fields correctly.', 'error');
            return;
        }

        addFineOrToll({
            userId: selectedUserId,
            bookingId: selectedBookingId,
            type,
            description,
            amount,
            date: new Date().toISOString(),
            status: 'Unpaid'
        });
        
        showNotification(`${type} added successfully.`, 'success');
        resetForm();
    };

    return (
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-6">Fines & Tolls Management</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2">
                    {/* Desktop Table */}
                    <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hidden md:block">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200/70 text-xs text-slate-500 uppercase tracking-wider">
                                <tr>
                                    <th className="p-4 font-medium">Description</th>
                                    <th className="p-4 font-medium">User</th>
                                    <th className="p-4 font-medium">Amount</th>
                                    <th className="p-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/70">
                                {allFines.length > 0 ? allFines.map((fine) => {
                                    const user = allUsers.find(u => u.id === fine.userId);
                                    return (
                                        <tr key={fine.id}>
                                            <td className="p-4">
                                                <p className="font-semibold text-slate-800">{fine.description}</p>
                                                <p className="text-xs text-slate-500 font-mono">{fine.type} - {fine.id}</p>
                                            </td>
                                            <td className="p-4 text-sm text-slate-700">{user?.name || 'N/A'}</td>
                                            <td className="p-4 text-sm font-semibold text-slate-800">AED {fine.amount.toFixed(2)}</td>
                                            <td className="p-4"><StatusBadge status={fine.status} /></td>
                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan={4} className="text-center p-12 text-slate-500">
                                            <Icon name="shield-check" className="w-12 h-12 mx-auto text-green-500 mb-2" />
                                            No fines or tolls recorded.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                     {/* Mobile Card List */}
                    <div className="md:hidden space-y-4">
                         {allFines.length > 0 ? allFines.map((fine) => {
                            const user = allUsers.find(u => u.id === fine.userId);
                            return (
                                <div key={fine.id} className="bg-white p-4 rounded-xl border border-slate-200/70 shadow-sm">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-slate-800">{fine.description}</p>
                                            <p className="text-sm text-slate-500">{user?.name || 'N/A'}</p>
                                            <p className="font-mono text-xs text-slate-400">{fine.id}</p>
                                        </div>
                                        <StatusBadge status={fine.status} />
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-slate-100 text-right">
                                        <p className="text-lg font-bold text-slate-800">AED {fine.amount.toFixed(2)}</p>
                                    </div>
                                </div>
                            );
                         }) : (
                             <div className="text-center p-12 text-slate-500 bg-white rounded-xl">
                                <Icon name="shield-check" className="w-12 h-12 mx-auto text-green-500 mb-2" />
                                No fines or tolls recorded.
                            </div>
                         )}
                    </div>
                </div>

                <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200/70 shadow-sm p-6">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Add New Entry</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">User</label>
                            <select value={selectedUserId} onChange={e => setSelectedUserId(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow">
                                <option value="" disabled>Select a user</option>
                                {allUsers.map(user => (
                                    <option key={user.id} value={user.id}>{user.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Associated Booking</label>
                            <select value={selectedBookingId} onChange={e => setSelectedBookingId(e.target.value)} required disabled={!selectedUserId} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow">
                                <option value="" disabled>Select a booking</option>
                                {availableBookings.map(booking => (
                                    <option key={booking.id} value={booking.id}>
                                        {booking.id} ({booking.car.name})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Type</label>
                             <select value={type} onChange={e => setType(e.target.value as 'Fine' | 'Toll')} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow">
                                <option value="Fine">Fine</option>
                                <option value="Toll">Toll</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Description</label>
                            <input type="text" value={description} onChange={e => setDescription(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700">Amount (AED)</label>
                            <input type="number" value={amount} onChange={e => setAmount(parseFloat(e.target.value))} required min="0.01" step="0.01" className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow" />
                        </div>
                        <div className="pt-2">
                             <Button type="submit" variant="primary" className="w-full">
                                <Icon name="plus" className="w-4 h-4 mr-2" />
                                Add Entry
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminFinesAndTolls;