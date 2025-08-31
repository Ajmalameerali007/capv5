
import React, { useState, useMemo } from 'react';
import { useApp } from '../../hooks/useAuth';
import { Booking, OverallVerificationStatus, InvoiceStatus } from '../../types';
import Button from '../Button';
import { Icon } from '../Icons';
import { useNotification } from '../../hooks/useNotification';

const InfoPill: React.FC<{ label: string, value: string, status?: 'good' | 'warn' | 'bad' }> = ({ label, value, status }) => {
    const statusClasses = {
        good: 'bg-green-100 text-green-800',
        warn: 'bg-yellow-100 text-yellow-800',
        bad: 'bg-red-100 text-red-800',
        default: 'bg-slate-100 text-slate-800'
    };
    const pillClass = status ? statusClasses[status] : statusClasses.default;
    return (
        <div className="text-sm">
            <span className="text-slate-500">{label}: </span>
            <span className={`font-semibold px-2 py-1 rounded-full text-xs ${pillClass}`}>{value}</span>
        </div>
    );
}

const AdminQRStation: React.FunctionComponent = () => {
    const [bookingId, setBookingId] = useState('');
    const [foundBooking, setFoundBooking] = useState<Booking | null>(null);
    const [error, setError] = useState('');
    const { getBookingById, getDataForUser, getInvoiceForBooking, startRental, endRental, getAllUsers } = useApp();
    const { showNotification } = useNotification();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setFoundBooking(null);
        if (!bookingId.trim()) {
            setError('Please enter a booking ID.');
            return;
        }
        const booking = getBookingById(bookingId.trim());
        if (booking) {
            setFoundBooking(booking);
        } else {
            setError('Booking not found.');
        }
    };

    const handleStartRental = () => {
        if (foundBooking) {
            startRental(foundBooking.id);
            setFoundBooking(prev => prev ? {...prev, status: 'On Trip'} : null);
            showNotification(`Rental for booking ${foundBooking.id} has started.`, 'success');
        }
    };

    const handleEndRental = () => {
        if (foundBooking) {
            endRental(foundBooking.id);
            showNotification(`Rental for booking ${foundBooking.id} has been completed.`, 'success');
            // Clear the form after action
            setFoundBooking(null);
            setBookingId('');
        }
    };

    const bookingUserData = useMemo(() => {
        if (!foundBooking) return null;
        return getDataForUser(foundBooking.userId);
    }, [foundBooking, getDataForUser]);

    const kycStatus = useMemo(() => {
        if (!bookingUserData) return OverallVerificationStatus.Unverified;
        const { emiratesId, drivingLicense, faceVerification } = bookingUserData.documents;
        if (emiratesId.status === 'Verified' && drivingLicense.status === 'Verified' && faceVerification.status === 'Verified') {
            return OverallVerificationStatus.Verified;
        }
        if (emiratesId.status === 'Pending Review' || drivingLicense.status === 'Pending Review' || faceVerification.status === 'Pending Review') {
            return OverallVerificationStatus.Pending;
        }
        return OverallVerificationStatus.Unverified;
    }, [bookingUserData]);

    const invoiceStatus = useMemo(() => {
        if (!foundBooking) return 'N/A';
        const invoice = getInvoiceForBooking(foundBooking.id);
        return invoice?.status || 'Not Generated';
    }, [foundBooking, getInvoiceForBooking]);

    const customer = useMemo(() => {
        if(!foundBooking) return null;
        return getAllUsers().find(u => u.id === foundBooking.userId);
    }, [foundBooking, getAllUsers]);

    return (
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">Check-in / Check-out Station</h1>
            <p className="text-slate-600 mb-6">Enter a booking ID to start the vehicle pickup or return process.</p>
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm max-w-lg mx-auto">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={bookingId}
                        onChange={(e) => setBookingId(e.target.value.toUpperCase())}
                        placeholder="Enter Booking ID (e.g., B-123456789)"
                        className="flex-grow w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
                    />
                    <Button type="submit" size="md" className="px-6 py-3">Find</Button>
                </form>
                {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
            </div>

            {foundBooking && (
                <div className="mt-8 max-w-2xl mx-auto bg-white p-8 rounded-2xl border-2 border-brand-yellow shadow-lg">
                    <div className="flex flex-col sm:flex-row gap-6">
                        <img src={foundBooking.car.images[0]} alt={foundBooking.car.name} className="w-full sm:w-52 h-40 object-cover rounded-lg" />
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold">{foundBooking.car.name}</h2>
                            <p className="text-slate-500">{customer?.name} ({customer?.email})</p>
                            <p className="font-mono text-sm text-slate-500 mt-1">ID: {foundBooking.id}</p>
                            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                               <InfoPill label="Booking" value={foundBooking.status} status={foundBooking.status === 'Confirmed' ? 'warn' : 'good'}/>
                               <InfoPill label="KYC" value={kycStatus} status={kycStatus === 'Verified' ? 'good' : 'bad'}/>
                               <InfoPill label="Invoice" value={invoiceStatus} status={invoiceStatus === 'Approved' || invoiceStatus === 'Paid' ? 'good' : 'warn'}/>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 pt-6 border-t border-slate-200/70 flex justify-end">
                        {foundBooking.status === 'Confirmed' && (
                             <Button onClick={handleStartRental} size="lg" disabled={kycStatus !== 'Verified'}>
                                <Icon name="key" className="w-5 h-5 mr-2" />
                                Start Rental
                            </Button>
                        )}
                        {foundBooking.status === 'On Trip' && (
                            <Button onClick={handleEndRental} size="lg" variant="dark">
                                <Icon name="car" className="w-5 h-5 mr-2" />
                                End Rental & Check-out
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminQRStation;
