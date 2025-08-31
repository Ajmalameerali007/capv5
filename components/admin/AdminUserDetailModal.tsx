

import React from 'react';
import Modal from '../Modal';
import { useApp } from '../../hooks/useAuth';
import { User, Booking, FineOrToll, WalletTransaction, DocumentStatus, BookingStatus } from '../../types';
import { Icon } from '../Icons';

const InfoItem: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-base font-semibold text-slate-800">{children}</p>
    </div>
);

const DocStatusBadge: React.FC<{ status: DocumentStatus }> = ({ status }) => {
    const statusStyles: Record<DocumentStatus, string> = {
        [DocumentStatus.Verified]: 'bg-green-100 text-green-800',
        [DocumentStatus.Pending]: 'bg-yellow-100 text-yellow-800',
        [DocumentStatus.Rejected]: 'bg-red-100 text-red-800',
        [DocumentStatus.NotSubmitted]: 'bg-slate-100 text-slate-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};

const BookingStatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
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

const FineStatusBadge: React.FC<{ status: FineOrToll['status'] }> = ({ status }) => {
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

const DetailCard: React.FC<{ title: string, children: React.ReactNode, icon: string }> = ({ title, children, icon }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm">
        <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
            <Icon name={icon} className="w-5 h-5 text-slate-500" />
            {title}
        </h3>
        {children}
    </div>
);

export const AdminUserDetailModal: React.FC<{ isOpen: boolean; onClose: () => void; user: User | null }> = ({ isOpen, onClose, user }) => {
    const { getDataForUser } = useApp();

    if (!user) return null;
    
    const userData = getDataForUser(user.id);

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
            <div>
                <div className="flex items-center gap-4 mb-6">
                    {user.picture ? (
                        <img src={user.picture} alt={user.name} className="w-16 h-16 rounded-full" />
                    ) : (
                        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                            <Icon name="user" className="w-8 h-8 text-slate-600" />
                        </div>
                    )}
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">{user.name}</h2>
                        <p className="text-slate-500">{user.email}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 -mx-8 -mb-8 px-8 py-6 border-t border-slate-200/70">
                    <DetailCard title="Personal Details" icon="user">
                        <div className="space-y-3">
                            <InfoItem label="Sign-up Date">{new Date(user.signupDate).toLocaleDateString()}</InfoItem>
                            <InfoItem label="Risk Status">{user.riskStatus}</InfoItem>
                            <InfoItem label="Rewards Points">{user.rewardsPoints}</InfoItem>
                        </div>
                    </DetailCard>
                    <DetailCard title="KYC Status" icon="id-card">
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Emirates ID</span> <DocStatusBadge status={userData?.documents.emiratesId.status || DocumentStatus.NotSubmitted} /></div>
                            <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Driving License</span> <DocStatusBadge status={userData?.documents.drivingLicense.status || DocumentStatus.NotSubmitted} /></div>
                            <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Face Verification</span> <DocStatusBadge status={userData?.documents.faceVerification.status || DocumentStatus.NotSubmitted} /></div>
                        </div>
                    </DetailCard>
                     <DetailCard title="Wallet & Referrals" icon="card">
                        <div className="space-y-3">
                            <InfoItem label="Wallet Balance"><span className="text-green-600">AED {user.walletBalance.toFixed(2)}</span></InfoItem>
                            <InfoItem label="Referral Code"><span className="font-mono text-sm bg-slate-100 px-2 py-1 rounded">{user.referralCode}</span></InfoItem>
                        </div>
                    </DetailCard>

                    <div className="md:col-span-3">
                        <DetailCard title="Booking History" icon="calendar-clock">
                            {userData?.bookings && userData.bookings.length > 0 ? (
                                <table className="w-full text-sm">
                                    <thead className="text-left text-xs text-slate-500"><tr><th className="py-1">Car</th><th className="py-1">Dates</th><th className="py-1">Status</th></tr></thead>
                                    <tbody>{userData.bookings.map(b => <tr key={b.id} className="border-t border-slate-100"><td className="py-2 pr-2 font-semibold">{b.car.name}</td><td className="py-2 pr-2">{new Date(b.startDate).toLocaleDateString()}</td><td className="py-2"><BookingStatusBadge status={b.status} /></td></tr>)}</tbody>
                                </table>
                            ) : <p className="text-sm text-slate-500">No bookings found for this user.</p>}
                        </DetailCard>
                    </div>

                    <div className="md:col-span-3">
                        <DetailCard title="Fines & Tolls" icon="shield-exclamation">
                             {userData?.finesAndTolls && userData.finesAndTolls.length > 0 ? (
                                <table className="w-full text-sm">
                                    <thead className="text-left text-xs text-slate-500"><tr><th className="py-1">Description</th><th className="py-1">Amount</th><th className="py-1">Status</th></tr></thead>
                                    <tbody>{userData.finesAndTolls.map(f => <tr key={f.id} className="border-t border-slate-100"><td className="py-2 pr-2">{f.description}</td><td className="py-2 pr-2 font-semibold">AED {f.amount.toFixed(2)}</td><td className="py-2"><FineStatusBadge status={f.status} /></td></tr>)}</tbody>
                                </table>
                            ) : <p className="text-sm text-slate-500">No fines or tolls recorded.</p>}
                        </DetailCard>
                    </div>

                </div>
            </div>
        </Modal>
    );
};

export default AdminUserDetailModal;