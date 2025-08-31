
import React from 'react';
import Modal from './Modal';
import { Car } from '../types';
import { Icon } from './Icons';
import Button from './Button';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  carsToCompare: Car[];
}

const CompareModal: React.FunctionComponent<CompareModalProps> = ({ isOpen, onClose, carsToCompare }) => {
    if (carsToCompare.length === 0) return null;

    const specsToCompare = [
        { key: 'pricePerDay', label: 'Price/Day', format: (val: number) => `AED ${val}` },
        { key: 'bodyType', label: 'Body Type' },
        { key: 'horsepower', label: 'Horsepower', spec: 'specs' },
        { key: 'seats', label: 'Seats', spec: 'specs' },
        { key: 'luggage', label: 'Luggage', spec: 'specs' },
        { key: 'gearbox', label: 'Gearbox', spec: 'specs' },
        { key: 'fuel', label: 'Fuel Policy', spec: 'policy' },
    ];
    
    // Find best value for numeric specs
    const bestValues: Record<string, number | null> = {};
    specsToCompare.forEach(spec => {
        const firstCarSpec = spec.spec ? carsToCompare[0][spec.spec as keyof Car] : null;
        const firstCarValue = firstCarSpec ? firstCarSpec[spec.key as never] : carsToCompare[0][spec.key as keyof Car];

        if (typeof firstCarValue === 'number') {
            const values = carsToCompare.map(car => spec.spec ? car[spec.spec as keyof Car][spec.key as never] : car[spec.key as keyof Car]);
            // FIX: Cast `values` to `number[]` as the type guard ensures it only contains numbers.
            bestValues[spec.key] = spec.key === 'pricePerDay' ? Math.min(...(values as number[])) : Math.max(...(values as number[]));
        }
    });

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div className="p-2">
                <h2 className="text-2xl font-bold text-center mb-6">Compare Cars</h2>
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left min-w-[600px]">
                        <thead>
                            <tr className="border-b-2 border-slate-200">
                                <th className="p-3 align-bottom">Feature</th>
                                {carsToCompare.map(car => (
                                    <th key={car.id} className="p-3 text-center border-l border-slate-200 w-1/4">
                                        <img src={car.images[0]} alt={car.name} className="w-24 h-16 object-cover rounded-md mx-auto" />
                                        <p className="font-bold mt-2 text-sm">{car.name}</p>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {specsToCompare.map(spec => {
                                const getValue = (car: Car) => spec.spec ? car[spec.spec as keyof Car][spec.key as never] : car[spec.key as keyof Car];
                                return (
                                <tr key={spec.key}>
                                    <td className="p-3 font-semibold text-sm">{spec.label}</td>
                                    {carsToCompare.map(car => {
                                        const value = getValue(car);
                                        const isBest = bestValues[spec.key] === value;
                                        return (
                                            <td key={car.id} className={`p-3 text-center border-l border-slate-200 text-sm ${isBest ? 'bg-green-50 font-bold text-green-700' : ''}`}>
                                                {spec.format ? spec.format(value as number) : String(value)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
                <div className="mt-8 flex justify-end">
                    <Button variant="primary" onClick={onClose}>Done</Button>
                </div>
            </div>
        </Modal>
    );
};

export default CompareModal;
