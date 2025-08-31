

import React from 'react';
import { useApp } from '../../hooks/useAuth';
import { Icon } from '../Icons';
import Button from '../Button';
import { Invoice, InvoiceStatus } from '../../types';

const StatusBadge: React.FC<{ status: InvoiceStatus }> = ({ status }) => {
    const statusStyles: Record<InvoiceStatus, string> = {
        'Pending Approval': 'bg-yellow-100 text-yellow-800',
        'Approved': 'bg-blue-100 text-blue-800',
        'Paid': 'bg-green-100 text-green-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};

const AdminInvoices: React.FunctionComponent = () => {
    const { invoices, getAllUsers, approveInvoice } = useApp();
    const users = getAllUsers();
    const getUserName = (userId: string) => users.find(u => u.id === userId)?.name || 'Unknown User';

    return (
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-6">Invoice Management</h1>
            
            {/* Desktop Table */}
            <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hidden md:block">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200/70 text-xs text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium">Invoice ID</th>
                            <th className="p-4 font-medium">Customer</th>
                            <th className="p-4 font-medium">Amount</th>
                            <th className="p-4 font-medium">Date</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                        {invoices.length > 0 ? invoices.map((invoice) => (
                            <tr key={invoice.id}>
                                <td className="p-4 font-mono text-xs text-slate-600">{invoice.id}</td>
                                <td className="p-4 text-sm font-semibold text-slate-800">{getUserName(invoice.userId)}</td>
                                <td className="p-4 text-sm text-slate-700">AED {invoice.amount.toFixed(2)}</td>
                                <td className="p-4 text-sm text-slate-700">{new Date(invoice.issueDate).toLocaleDateString()}</td>
                                <td className="p-4"><StatusBadge status={invoice.status} /></td>
                                <td className="p-4 text-right">
                                    {invoice.status === 'Pending Approval' && (
                                        <Button size="sm" variant="primary" onClick={() => approveInvoice(invoice.id)}>
                                            <Icon name="check" className="w-4 h-4 mr-2" />
                                            Approve
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={6} className="text-center p-12 text-slate-500">
                                    <Icon name="file-text" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                                    No invoices have been generated yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
                 {invoices.length > 0 ? invoices.map((invoice) => (
                     <div key={invoice.id} className="bg-white p-4 rounded-xl border border-slate-200/70 shadow-sm">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold text-slate-800">{getUserName(invoice.userId)}</p>
                                <p className="font-mono text-xs text-slate-400">{invoice.id}</p>
                            </div>
                            <StatusBadge status={invoice.status} />
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center">
                            <p className="text-lg font-bold text-slate-800">AED {invoice.amount.toFixed(2)}</p>
                             {invoice.status === 'Pending Approval' && (
                                <Button size="sm" variant="primary" onClick={() => approveInvoice(invoice.id)}>
                                    Approve
                                </Button>
                            )}
                        </div>
                    </div>
                 )) : (
                    <div className="text-center p-12 text-slate-500 bg-white rounded-xl">
                        <Icon name="file-text" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                        No invoices have been generated yet.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminInvoices;