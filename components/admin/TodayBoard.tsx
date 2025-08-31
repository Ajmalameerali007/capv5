
import React from 'react';
import { useApp } from '../../hooks/useAuth';
import { Booking } from '../../types';
import { Icon } from '../Icons';

const isToday = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
};

const BookingItem: React.FC<{ booking: Booking }> = ({ booking }) => {
    const { getAllUsers } = useApp();
    const user = getAllUsers().find(u => u.id === booking.userId);

    return (
        <li className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
                 <img src={booking.car.images[0]} alt={booking.car.name} className="w-12 h-10 object-cover rounded-md bg-slate-200" />
                 <div>
                    <p className="font-semibold text-sm text-slate-800">{booking.car.name}</p>
                    <p className="text-xs text-slate-500">{user?.name || 'Unknown User'}</p>
                 </div>
            </div>
            <p className="text-xs font-mono bg-slate-100 px-2 py-1 rounded">{booking.id}</p>
        </li>
    );
}


const TodayBoard = () => {
    const { getAllBookings } = useApp();
    const allBookings = getAllBookings();

    const pickupsToday = allBookings.filter(b => isToday(b.startDate) && b.status === 'Confirmed');
    const returnsToday = allBookings.filter(b => isToday(b.endDate) && b.status === 'On Trip');

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Today's Board</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                    <h3 className="font-semibold text-slate-600 flex items-center gap-2">
                        <Icon name="key" className="w-5 h-5" />
                        Pickups Today ({pickupsToday.length})
                    </h3>
                    <ul className="mt-2 divide-y divide-slate-100">
                        {pickupsToday.length > 0 ? (
                            pickupsToday.map(booking => <BookingItem key={booking.id} booking={booking} />)
                        ) : (
                            <p className="text-sm text-slate-400 py-4 text-center">No pickups scheduled for today.</p>
                        )}
                    </ul>
                </div>
                <div>
                    <h3 className="font-semibold text-slate-600 flex items-center gap-2">
                         <Icon name="car" className="w-5 h-5" />
                        Returns Today ({returnsToday.length})
                    </h3>
                    <ul className="mt-2 divide-y divide-slate-100">
                         {returnsToday.length > 0 ? (
                            returnsToday.map(booking => <BookingItem key={booking.id} booking={booking} />)
                        ) : (
                            <p className="text-sm text-slate-400 py-4 text-center">No returns scheduled for today.</p>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default TodayBoard;
