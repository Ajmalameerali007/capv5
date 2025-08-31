

import React, { useState } from 'react';
import { useApp } from '../../hooks/useAuth';
import { Icon } from '../Icons';
import { DocumentType, UserDocument, User } from '../../types';
import Button from '../Button';
import KycDetailModal from './KycDetailModal';

type PendingItem = {
    user: User;
    docType: DocumentType;
    document: UserDocument;
};

const AdminKycQueue: React.FunctionComponent = () => {
    const { getUsersWithPendingKyc } = useApp();
    const pendingItems = getUsersWithPendingKyc();
    const [selectedItem, setSelectedItem] = useState<PendingItem | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const docTypeLabels: Record<DocumentType, string> = {
        emiratesId: "Emirates ID",
        drivingLicense: "Driving License",
        faceVerification: "Face Verification"
    };

    const filteredItems = pendingItems.filter(item => 
        item.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-6">KYC Verification Queue</h1>
            
            <div className="mb-4">
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icon name="search" className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full max-w-sm pl-10 pr-3 py-2 border border-slate-300 rounded-md leading-5 bg-white placeholder-slate-500 focus:outline-none focus:placeholder-slate-400 focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow sm:text-sm"
                    />
                </div>
            </div>

            {/* Desktop Table */}
            <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hidden md:block">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200/70 text-xs text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium">User</th>
                            <th className="p-4 font-medium">Document Type</th>
                            <th className="p-4 font-medium">Submitted</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                        {filteredItems.length > 0 ? filteredItems.map((item, index) => (
                            <tr key={`${item.user.id}-${item.docType}-${index}`}>
                                <td className="p-4">
                                    <div className="font-semibold text-slate-800">{item.user.name}</div>
                                    <div className="text-sm text-slate-500">{item.user.email}</div>
                                </td>
                                <td className="p-4 text-sm text-slate-700">{docTypeLabels[item.docType]}</td>
                                <td className="p-4 text-sm text-slate-700">
                                    {new Date().toLocaleDateString()}
                                </td>
                                <td className="p-4 text-right">
                                    <Button size="sm" variant="outline" onClick={() => setSelectedItem(item)}>
                                        <Icon name="edit" className="w-4 h-4 mr-2" />
                                        Review
                                    </Button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={4} className="text-center p-12 text-slate-500">
                                    <Icon name={searchTerm ? 'search-off' : 'check'} className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                                    {searchTerm ? 'No matching users found.' : 'The queue is empty.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
                 {filteredItems.length > 0 ? filteredItems.map((item, index) => (
                     <div key={`${item.user.id}-${item.docType}-${index}`} className="bg-white rounded-xl border border-slate-200/70 shadow-sm p-4">
                         <div className="flex justify-between items-start">
                             <div>
                                <p className="font-bold text-slate-800">{item.user.name}</p>
                                <p className="text-sm text-slate-500">{item.user.email}</p>
                             </div>
                             <Button size="sm" variant="outline" onClick={() => setSelectedItem(item)}>
                                Review
                            </Button>
                         </div>
                         <div className="mt-3 pt-3 border-t border-slate-100 text-sm">
                            <p><span className="text-slate-500">Document:</span> <span className="font-semibold">{docTypeLabels[item.docType]}</span></p>
                            <p><span className="text-slate-500">Submitted:</span> <span className="font-semibold">{new Date().toLocaleDateString()}</span></p>
                         </div>
                     </div>
                 )) : (
                     <div className="text-center p-12 text-slate-500 bg-white rounded-xl">
                        <Icon name={searchTerm ? 'search-off' : 'check'} className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                        {searchTerm ? 'No matching users found.' : 'The queue is empty.'}
                    </div>
                 )}
            </div>

            {selectedItem && (
                <KycDetailModal 
                    isOpen={!!selectedItem}
                    onClose={() => setSelectedItem(null)}
                    item={selectedItem}
                />
            )}
        </div>
    );
};

export default AdminKycQueue;