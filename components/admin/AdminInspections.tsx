

import React, { useState } from 'react';
import { useApp } from '../../hooks/useAuth';
import { Icon } from '../Icons';
import Button from '../Button';
import { VehicleInspection } from '../../types';
import AdminInspectionModal from './AdminInspectionModal';

const AdminInspections: React.FunctionComponent = () => {
    const { inspections, getBookingById } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInspection, setSelectedInspection] = useState<VehicleInspection | null>(null);

    const handleOpenModal = (inspection?: VehicleInspection) => {
        setSelectedInspection(inspection || null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedInspection(null);
        setIsModalOpen(false);
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Damage &amp; Inspections</h1>
                <Button variant="primary" onClick={() => handleOpenModal()}>
                    <Icon name="plus" className="w-5 h-5 mr-2" />
                    Create New Report
                </Button>
            </div>
            
            {/* Desktop Table */}
            <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hidden md:block">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200/70 text-xs text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium">Booking ID</th>
                            <th className="p-4 font-medium">Car</th>
                            <th className="p-4 font-medium">Type</th>
                            <th className="p-4 font-medium">Date</th>
                            <th className="p-4 font-medium">Remarks</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                        {inspections.length > 0 ? inspections.map((inspection, index) => {
                            const booking = getBookingById(inspection.bookingId);
                            return (
                                <tr key={`${inspection.bookingId}-${index}`}>
                                    <td className="p-4 font-mono text-xs text-slate-600">{inspection.bookingId}</td>
                                    <td className="p-4 text-sm font-semibold text-slate-800">{booking?.car.name || 'N/A'}</td>
                                    <td className="p-4 text-sm text-slate-700 capitalize">{inspection.type.replace('-', ' ')}</td>
                                    <td className="p-4 text-sm text-slate-700">{new Date(inspection.timestamp).toLocaleString()}</td>
                                    <td className="p-4 text-sm text-slate-700">{inspection.remarks.length}</td>
                                    <td className="p-4 text-right">
                                        <Button size="sm" variant="outline" onClick={() => handleOpenModal(inspection)}>
                                            View Report
                                        </Button>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan={6} className="text-center p-12 text-slate-500">
                                    <Icon name="clipboard-document-check" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                                    No inspection reports found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
                {inspections.length > 0 ? inspections.map((inspection, index) => {
                    const booking = getBookingById(inspection.bookingId);
                    return (
                        <div key={`${inspection.bookingId}-${index}`} className="bg-white p-4 rounded-xl border border-slate-200/70 shadow-sm">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-slate-800">{booking?.car.name || 'N/A'}</p>
                                    <p className="font-mono text-xs text-slate-400">{inspection.bookingId}</p>
                                </div>
                                <Button size="sm" variant="outline" onClick={() => handleOpenModal(inspection)}>View</Button>
                            </div>
                            <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-sm">
                                <p><span className="text-slate-500">Type:</span> <span className="font-semibold capitalize">{inspection.type.replace('-', ' ')}</span></p>
                                <p><span className="text-slate-500">Remarks:</span> <span className="font-semibold">{inspection.remarks.length}</span></p>
                            </div>
                        </div>
                    );
                }) : (
                    <div className="text-center p-12 text-slate-500 bg-white rounded-xl">
                        <Icon name="clipboard-document-check" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                        No inspection reports found.
                    </div>
                )}
            </div>

            <AdminInspectionModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                inspectionToView={selectedInspection}
            />
        </div>
    );
};

export default AdminInspections;