import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from './Icons';
import FilterSheet from './FilterSheet';
import Button from './Button';

interface FilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    filterProps: React.ComponentProps<typeof FilterSheet>;
}

const FilterModal: React.FunctionComponent<FilterModalProps> = ({ isOpen, onClose, filterProps }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex flex-col bg-white"
                >
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: "0%" }}
                        exit={{ y: "100%" }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="flex flex-col h-full"
                    >
                        <header className="flex items-center justify-between p-4 border-b border-black/10">
                            <h2 className="text-xl font-bold">Filters</h2>
                            <button onClick={onClose} className="p-2">
                                <Icon name="x-mark" className="w-6 h-6" />
                            </button>
                        </header>
                        
                        <main className="flex-grow overflow-y-auto">
                           <FilterSheet {...filterProps} />
                        </main>

                        <footer className="p-4 border-t border-black/10">
                            <Button onClick={onClose} variant="primary" size="lg" className="w-full">
                                Apply Filters
                            </Button>
                        </footer>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default FilterModal;