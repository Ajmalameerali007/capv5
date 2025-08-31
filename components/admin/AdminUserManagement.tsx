

import React, { useState } from 'react';
import { useApp } from '../../hooks/useAuth';
import { OverallVerificationStatus, User } from '../../types';
import Button from '../Button';
import { Icon } from '../Icons';
import { useNotification } from '../../hooks/useNotification';
import { AdminUserDetailModal } from './AdminUserDetailModal';

const KycStatusBadge: React.FC<{ status: OverallVerificationStatus }> = ({ status }) => {
    const statusStyles: Record<OverallVerificationStatus, string> = {
        [OverallVerificationStatus.Verified]: 'bg-green-100 text-green-800',
        [OverallVerificationStatus.Pending]: 'bg-yellow-100 text-yellow-800',
        [OverallVerificationStatus.Unverified]: 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};

const RiskStatusBadge: React.FC<{ status: User['riskStatus'] }> = ({ status }) => {
    const statusStyles: Record<User['riskStatus'], string> = {
        'Normal': 'bg-blue-100 text-blue-800',
        'Flagged': 'bg-yellow-100 text-yellow-800',
        'Blacklisted': 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
}


const AdminUserManagement: React.FunctionComponent = () => {
    const { getAllUsers, getDataForUser, updateUserRiskStatus } = useApp();
    const { showNotification } = useNotification();
    const allUsers = getAllUsers();
    const [_, forceRender] = useState(0);
    const [viewingUser, setViewingUser] = useState<User | null>(null);

    const getVerificationStatusForUser = (userId: string): OverallVerificationStatus => {
        const userData = getDataForUser(userId);
        if (!userData) return OverallVerificationStatus.Unverified;
        
        const { emiratesId, drivingLicense, faceVerification } = userData.documents;
        if (emiratesId.status === 'Verified' && drivingLicense.status === 'Verified' && faceVerification.status === 'Verified') {
            return OverallVerificationStatus.Verified;
        }
        if (emiratesId.status === 'Pending Review' || drivingLicense.status === 'Pending Review' || faceVerification.status === 'Pending Review') {
            return OverallVerificationStatus.Pending;
        }
        return OverallVerificationStatus.Unverified;
    };
    
    const handleStatusChange = (userId: string, status: User['riskStatus']) => {
        updateUserRiskStatus(userId, status);
        showNotification(`User status updated to ${status}.`, 'success');
        forceRender(n => n + 1); // Trigger re-render
    };

    return (
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-6">User Management</h1>
            {/* Desktop Table */}
             <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-x-auto hidden md:block">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200/70 text-xs text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium">Name</th>
                            <th className="p-4 font-medium">Email</th>
                            <th className="p-4 font-medium">Signed Up</th>
                             <th className="p-4 font-medium">KYC Status</th>
                             <th className="p-4 font-medium">Risk Status</th>
                             <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                        {allUsers.map((user) => (
                            <tr key={user.id}>
                                <td className="p-4 font-semibold text-slate-800">{user.name}</td>
                                <td className="p-4 text-sm text-slate-700">{user.email}</td>
                                <td className="p-4 text-sm text-slate-700">{new Date(user.signupDate).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <KycStatusBadge status={getVerificationStatusForUser(user.id)} />
                                </td>
                                 <td className="p-4">
                                    <RiskStatusBadge status={user.riskStatus} />
                                </td>
                                <td className="p-4 text-right flex justify-end items-center gap-2">
                                    <Button size="sm" variant="outline" onClick={() => setViewingUser(user)}>
                                        View Profile
                                    </Button>
                                    <select 
                                        value={user.riskStatus} 
                                        onChange={(e) => handleStatusChange(user.id, e.target.value as User['riskStatus'])}
                                        className="text-xs p-1 rounded border-slate-300 focus:ring-brand-yellow focus:border-brand-yellow"
                                    >
                                        <option value="Normal">Normal</option>
                                        <option value="Flagged">Flagged</option>
                                        <option value="Blacklisted">Blacklisted</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
                {allUsers.map(user => (
                    <div key={user.id} className="bg-white p-4 rounded-xl border border-slate-200/70 shadow-sm">
                        <div className="flex justify-between items-start">
                             <div>
                                <p className="font-bold text-slate-800">{user.name}</p>
                                <p className="text-sm text-slate-500">{user.email}</p>
                             </div>
                             <Button size="sm" variant="outline" onClick={() => setViewingUser(user)}>
                                View
                            </Button>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 text-sm">
                            <p><span className="text-slate-500">KYC:</span> <KycStatusBadge status={getVerificationStatusForUser(user.id)} /></p>
                            <div className="flex items-center gap-2">
                                <span className="text-slate-500">Risk:</span>
                                <select 
                                    value={user.riskStatus} 
                                    onChange={(e) => handleStatusChange(user.id, e.target.value as User['riskStatus'])}
                                    className="text-xs p-1 rounded border-slate-300 focus:ring-brand-yellow focus:border-brand-yellow w-full"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <option value="Normal">Normal</option>
                                    <option value="Flagged">Flagged</option>
                                    <option value="Blacklisted">Blacklisted</option>
                                </select>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {viewingUser && (
                <AdminUserDetailModal
                    isOpen={!!viewingUser}
                    onClose={() => setViewingUser(null)}
                    user={viewingUser}
                />
            )}
        </div>
    );
};

export default AdminUserManagement;