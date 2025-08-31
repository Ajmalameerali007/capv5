import React from 'react';
import Modal from '../Modal';
import { VehicleInspection } from '../../types';
import Button from '../Button';
import { Icon } from '../Icons';

interface VehicleConditionModalProps {
    isOpen: boolean;
    onClose: () => void;
    inspection: VehicleInspection;
}

export const VehicleConditionModal: React.FunctionComponent<VehicleConditionModalProps> = ({ isOpen, onClose, inspection }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div>
                <h2 className="text-2xl font-bold">Vehicle Condition Report</h2>
                <p className="text-sm text-black/60">
                    Pre-rental inspection conducted on: {new Date(inspection.timestamp).toLocaleString()}
                </p>

                <div className="mt-6">
                    <h3 className="font-semibold text-lg mb-2">Inspection Photos</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {inspection.photos.map((photo, index) => (
                            <a href={photo} target="_blank" rel="noopener noreferrer" key={index}>
                                <img 
                                    src={photo} 
                                    alt={`Inspection photo ${index + 1}`}
                                    className="w-full h-28 object-cover rounded-lg border-2 border-transparent hover:border-brand-yellow transition-all"
                                />
                            </a>
                        ))}
                    </div>
                </div>

                <div className="mt-6">
                    <h3 className="font-semibold text-lg mb-2">Remarks</h3>
                    <ul className="space-y-3 bg-black/[.03] p-4 rounded-lg border border-black/10">
                        {inspection.remarks.map((remark, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <Icon name="shield-exclamation" className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0"/>
                                <div>
                                    <p className="font-semibold text-sm">{remark.item}</p>
                                    <p className="text-sm text-black/70">{remark.description}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-8 flex justify-end">
                    <Button onClick={onClose} variant="primary">Close</Button>
                </div>
            </div>
        </Modal>
    );
};
