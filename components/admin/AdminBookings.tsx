

import React from 'react';
import { useApp } from '../../hooks/useAuth';
import { Booking, BookingStatus, DocumentStatus, OverallVerificationStatus } from '../../types';
import { Icon } from '../Icons';
import Button from '../Button';
import { useNotification } from '../../hooks/useNotification';

const StatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
    const statusStyles: Record<BookingStatus, string> = {
        'Confirmed': 'bg-blue-100 text-blue-800',
        'On Trip': 'bg-green-100 text-green-800',
        'Completed': 'bg-slate-200 text-slate-800',
        'Cancelled': 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};

const AdminBookings: React.FunctionComponent = () => {
    const { getAllBookings, getAllUsers, getDataForUser, startRental, endRental } = useApp();
    const { showNotification } = useNotification();
    const allBookings = getAllBookings();
    const allUsers = getAllUsers();

    const getUserName = (userId: string) => {
        return allUsers.find(u => u.id === userId)?.name || 'Unknown User';
    };

    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-CA'); // YYYY-MM-DD

    const getKycStatusForUser = (userId: string): OverallVerificationStatus => {
        const userData = getDataForUser(userId);
        if (!userData) return OverallVerificationStatus.Unverified;
        
        const { emiratesId, drivingLicense, faceVerification } = userData.documents;
        if (emiratesId.status === DocumentStatus.Verified && drivingLicense.status === DocumentStatus.Verified && faceVerification.status === DocumentStatus.Verified) {
            return OverallVerificationStatus.Verified;
        }
        if (emiratesId.status === DocumentStatus.Pending || drivingLicense.status === DocumentStatus.Pending || faceVerification.status === DocumentStatus.Pending) {
            return OverallVerificationStatus.Pending;
        }
        return OverallVerificationStatus.Unverified;
    };

    const handleStartRental = (booking: Booking) => {
        startRental(booking.id);
        showNotification(`Rental for "${booking.car.name}" has started.`, 'success');
    };

    const handleEndRental = (booking: Booking) => {
        endRental(booking.id);
        showNotification(`Rental for "${booking.car.name}" has completed.`, 'success');
    };

    return (
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-6">Bookings Management</h1>
            
            {/* Desktop Table */}
            <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hidden md:block">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200/70 text-xs text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium">ID</th>
                            <th className="p-4 font-medium">Customer</th>
                            <th className="p-4 font-medium">Car</th>
                            <th className="p-4 font-medium">Dates</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                        {allBookings.length > 0 ? allBookings.map((booking: Booking) => {
                            const kycStatus = getKycStatusForUser(booking.userId);
                            const canStartRental = kycStatus === OverallVerificationStatus.Verified;

                            return (
                                <tr key={booking.id}>
                                    <td className="p-4 font-mono text-xs text-slate-600">{booking.id}</td>
                                    <td className="p-4 text-sm font-semibold text-slate-800">{getUserName(booking.userId)}</td>
                                    <td className="p-4 text-sm text-slate-700">{booking.car.name}</td>
                                    <td className="p-4 text-sm text-slate-700">{formatDate(booking.startDate)} &rarr; {formatDate(booking.endDate)}</td>
                                    <td className="p-4"><StatusBadge status={booking.status} /></td>
                                    <td className="p-4 text-right space-x-2">
                                        {booking.status === 'Confirmed' && (
                                            <Button 
                                                size="sm" 
                                                variant="primary" 
                                                onClick={() => handleStartRental(booking)}
                                                disabled={!canStartRental}
                                                title={!canStartRental ? `User KYC is ${kycStatus}. Cannot start rental.` : 'Start this rental'}
                                            >
                                                <Icon name="key" className="w-4 h-4 mr-1" />
                                                Start
                                            </Button>
                                        )}
                                        {booking.status === 'On Trip' && (
                                            <Button size="sm" variant="dark" onClick={() => handleEndRental(booking)}>
                                                 <Icon name="check" className="w-4 h-4 mr-1" />
                                                End
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            )
                        }) : (
                            <tr>
                                <td colSpan={6} className="text-center p-12 text-slate-500">
                                    <Icon name="calendar-clock" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                                    No bookings have been made yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
                {allBookings.length > 0 ? allBookings.map((booking: Booking) => {
                    const kycStatus = getKycStatusForUser(booking.userId);
                    const canStartRental = kycStatus === OverallVerificationStatus.Verified;
                    return (
                        <div key={booking.id} className="bg-white p-4 rounded-xl border border-slate-200/70 shadow-sm">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-slate-800">{booking.car.name}</p>
                                    <p className="text-sm text-slate-500">{getUserName(booking.userId)}</p>
                                    <p className="font-mono text-xs text-slate-400">{booking.id}</p>
                                </div>
                                <StatusBadge status={booking.status} />
                            </div>
                            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                                <p className="text-sm"><span className="text-slate-500">Dates:</span> <span className="font-semibold">{formatDate(booking.startDate)} to {formatDate(booking.endDate)}</span></p>
                                <div className="flex justify-end pt-2">
                                {booking.status === 'Confirmed' && (
                                    <Button size="sm" variant="primary" onClick={() => handleStartRental(booking)} disabled={!canStartRental} title={!canStartRental ? `User KYC is ${kycStatus}.` : 'Start rental'}>
                                        Start Rental
                                    </Button>
                                )}
                                {booking.status === 'On Trip' && (
                                    <Button size="sm" variant="dark" onClick={() => handleEndRental(booking)}>
                                        End Rental
                                    </Button>
                                )}
                                </div>
                            </div>
                        </div>
                    );
                }) : (
                     <div className="text-center p-12 text-slate-500 bg-white rounded-xl">
                        <Icon name="calendar-clock" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                        No bookings have been made yet.
                    </div>
                )}
            </div>

        </div>
    );
};

export default AdminBookings;