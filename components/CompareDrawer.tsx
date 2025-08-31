
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../hooks/useAuth';
import { Car } from '../types';
import { Icon } from './Icons';
import Button from './Button';

interface CompareDrawerProps {
  onCompareClick: () => void;
}

const CompareDrawer: React.FunctionComponent<CompareDrawerProps> = ({ onCompareClick }) => {
    const { cars, compareCarIds, toggleCompareCar, clearCompareList } = useApp();

    const comparedCars = cars.filter(car => compareCarIds.includes(car.id));

    return (
        <AnimatePresence>
            {comparedCars.length > 0 && (
                <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-brand-yellow shadow-[0_-4px_20px_rgba(0,0,0,0.1)]"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {comparedCars.map(car => (
                                    <div key={car.id} className="relative">
                                        <img src={car.images[0]} alt={car.name} className="w-20 h-14 object-cover rounded-md" />
                                        <button 
                                            onClick={() => toggleCompareCar(car.id)}
                                            className="absolute -top-2 -right-2 bg-black text-white rounded-full p-0.5"
                                            aria-label={`Remove ${car.name}`}
                                        >
                                            <Icon name="x-mark" className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                                {Array.from({ length: 3 - comparedCars.length }).map((_, i) => (
                                    <div key={`placeholder-${i}`} className="w-20 h-14 rounded-md bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                                        <span className="text-gray-400 text-xs font-semibold">Add car</span>
                                    </div>
                                ))}
                            </div>
                             <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" onClick={clearCompareList}>Clear</Button>
                                <Button variant="primary" size="sm" onClick={onCompareClick} disabled={comparedCars.length < 2}>
                                    Compare ({comparedCars.length})
                                </Button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CompareDrawer;
