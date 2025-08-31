
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useCars } from '../hooks/useCars';
import { Icon } from './Icons';
import { Car, CarBodyType } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchBarProps {
    onViewCarDetails: (carId: string) => void;
    onNavigateToCatalogueWithFilter: (filter: { bodyTypes?: CarBodyType[] }) => void;
}

const SearchBar: React.FunctionComponent<SearchBarProps> = ({ onViewCarDetails, onNavigateToCatalogueWithFilter }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Car[]>([]);
    const [isFocused, setIsFocused] = useState(false);
    const { getCars } = useCars();
    const allCars = useMemo(() => getCars(), [getCars]);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (query.trim().length > 1) {
            const lowerCaseQuery = query.toLowerCase();
            const filtered = allCars.filter(car => 
                car.name.toLowerCase().includes(lowerCaseQuery) ||
                car.brand.toLowerCase().includes(lowerCaseQuery) ||
                car.bodyType.toLowerCase().includes(lowerCaseQuery) ||
                car.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery))
            );
            setResults(filtered.slice(0, 5)); // Limit results
        } else {
            setResults([]);
        }
    }, [query, allCars]);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectCar = (carId: string) => {
        onViewCarDetails(carId);
        setQuery('');
        setResults([]);
        setIsFocused(false);
    };

    return (
        <div className="relative w-full max-w-lg" ref={searchRef}>
             <div className="flex items-center gap-3 bg-white ring-1 ring-slate-200 rounded-full px-4 py-2 shadow-sm focus-within:ring-slate-300 transition-all">
                <Icon name="search" className="size-5 text-slate-400 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Search car, brand or feature…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    className="w-full bg-transparent outline-none text-slate-800 placeholder:text-slate-400 text-sm"
                />
                <button onClick={() => onNavigateToCatalogueWithFilter({ bodyTypes: [CarBodyType.SUV] })} className="hidden md:inline-flex text-sm px-3 py-1 rounded-full bg-slate-100 ring-1 ring-slate-200 hover:bg-slate-200 font-semibold text-slate-600 transition-colors">SUV</button>
            </div>
            <AnimatePresence>
                {isFocused && results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-lg border border-slate-100 z-50 overflow-hidden"
                    >
                        <ul className="divide-y divide-slate-100">
                            {results.map(car => (
                                <li key={car.id}>
                                    <button
                                        onClick={() => handleSelectCar(car.id)}
                                        className="w-full text-left flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors"
                                    >
                                        <img src={car.images[0]} alt={car.name} className="w-16 h-10 object-cover rounded-md" />
                                        <div>
                                            <p className="font-semibold text-slate-800">{car.name}</p>
                                            <p className="text-xs text-slate-500">{car.brand}</p>
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SearchBar;