

import React, { useState, useEffect, useRef } from 'react';
import Button from '../Button';
import { useApp } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { Car, CarBodyType, Gearbox, FuelPolicy, CarStatus } from '../../types';
import { Icon } from '../Icons';
import { motion, AnimatePresence } from 'framer-motion';

interface AdminCarFormProps {
    isOpen: boolean;
    onClose: () => void;
    carToEdit: Car | null;
}

// FIX: Add missing pricePerWeek and pricePerMonth properties to satisfy the Car type.
const initialCarState: Omit<Car, 'id'> = {
    name: '', brand: '', pricePerDay: 100, pricePerWeek: 600, pricePerMonth: 2500, mileageCap: 250, rating: 4.5,
    tags: [], images: [], status: 'Available',
    location: {
        address: 'Marina Square, Reem Island, Abu Dhabi, UAE',
        lat: 24.5002,
        lng: 54.3835,
    },
    specs: {
        horsepower: 120, drivetrain: 'FWD', seats: 5, luggage: 2,
        gearbox: Gearbox.Automatic, hasCarPlay: true, hasAndroidAuto: true,
    },
    policy: {
        mileage: '250 km/day included. AED 0.40 per extra km.',
        fuel: FuelPolicy.SameToSame,
        age: 'Minimum 21 years old.',
        documents: 'Valid Emirates ID, UAE/International License.',
        cancellation: 'Free cancellation up to 24 hours before pickup.',
    },
    bodyType: CarBodyType.Sedan,
};

const FormSection: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/70">
        <h3 className="text-lg font-bold text-slate-900 mb-4">{title}</h3>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const AdminCarForm: React.FunctionComponent<AdminCarFormProps> = ({ isOpen, onClose, carToEdit }) => {
    const { addCar, updateCar } = useApp();
    const { showNotification } = useNotification();
    const [carData, setCarData] = useState<Omit<Car, 'id' | 'specs' | 'policy'> & { specs: Car['specs'], policy: Car['policy'] }>(initialCarState);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (carToEdit) {
            setCarData(carToEdit);
        } else {
            setCarData(initialCarState);
        }
    }, [carToEdit, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const parsedValue = type === 'number' ? parseFloat(value) : value;
        setCarData(prev => ({ ...prev, [name]: parsedValue }));
    };

    const handleSpecChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        let parsedValue: string | number | boolean = value;
        if(type === 'number') parsedValue = parseFloat(value);
        if(name === 'hasCarPlay' || name === 'hasAndroidAuto') parsedValue = value === 'true';
        
        setCarData(prev => ({ ...prev, specs: { ...prev.specs, [name]: parsedValue } }));
    };

    const handlePolicyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCarData(prev => ({ ...prev, policy: { ...prev.policy, [name]: value } }));
    };
    
    const handleTagChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const tags = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
        setCarData(prev => ({ ...prev, tags }));
    };

    const handleFileSelect = (files: FileList | null) => {
        if (!files) return;
        const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
        if (imageFiles.length > 0) {
            const imagePromises = imageFiles.map(file => new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            }));
            Promise.all(imagePromises).then(base64Images => {
                setCarData(prev => ({ ...prev, images: [...prev.images, ...base64Images] }));
            });
        }
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault(); setIsDragging(false); handleFileSelect(e.dataTransfer.files);
    };
    
    const handleRemoveImage = (indexToRemove: number) => {
        setCarData(prev => ({ ...prev, images: prev.images.filter((_, index) => index !== indexToRemove) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (carToEdit) {
                updateCar({ ...carData, id: carToEdit.id });
                showNotification(`"${carData.name}" was updated successfully.`, 'success');
            } else {
                addCar(carData);
                showNotification(`"${carData.name}" was added successfully.`, 'success');
            }
            onClose();
        } catch(error) { showNotification('An error occurred.', 'error'); console.error(error); }
    };
    
    const Input = ({label, ...props}: React.InputHTMLAttributes<HTMLInputElement> & {label: string}) => (
        <div>
            <label className="block text-sm font-medium text-slate-700">{label}</label>
            <input {...props} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow" />
        </div>
    );
    
    const Select = ({label, children, ...props}: React.SelectHTMLAttributes<HTMLSelectElement> & {label: string, children: React.ReactNode}) => (
        <div>
            <label className="block text-sm font-medium text-slate-700">{label}</label>
            <select {...props} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow">
                {children}
            </select>
        </div>
    )

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        className="fixed inset-0 bg-black/60 z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        aria-hidden="true"
                    />
                    <motion.div
                        className="fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-slate-50 shadow-xl z-50 flex flex-col"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="form-title"
                    >
                        <header className="p-4 bg-white border-b border-slate-200/70 flex justify-between items-center flex-shrink-0 sticky top-0">
                            <h2 id="form-title" className="text-xl font-bold text-slate-900">{carToEdit ? 'Edit Car' : 'Add New Car'}</h2>
                            <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100">
                                <Icon name="x-mark" className="w-6 h-6" />
                            </button>
                        </header>
                        <div className="flex-1 overflow-y-auto p-6">
                            <form id="admin-car-form" onSubmit={handleSubmit} className="space-y-6">
                                <FormSection title="Basic Information">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Input label="Name" name="name" value={carData.name} onChange={handleChange} required />
                                        <Input label="Brand" name="brand" value={carData.brand} onChange={handleChange} required />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <Input label="Price/Day (AED)" name="pricePerDay" type="number" value={carData.pricePerDay} onChange={handleChange} required />
                                        <Input label="Price/Week (AED)" name="pricePerWeek" type="number" value={carData.pricePerWeek} onChange={handleChange} required />
                                        <Input label="Price/Month (AED)" name="pricePerMonth" type="number" value={carData.pricePerMonth} onChange={handleChange} required />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Select label="Status" name="status" value={carData.status} onChange={handleChange}>
                                            {['Available', 'Booked', 'In Service'].map(s => <option key={s} value={s}>{s}</option>)}
                                        </Select>
                                        <Select label="Body Type" name="bodyType" value={carData.bodyType} onChange={handleChange}>
                                            {Object.values(CarBodyType).map(bt => <option key={bt} value={bt}>{bt}</option>)}
                                        </Select>
                                    </div>
                                    <Input label="Tags (comma-separated)" name="tags" value={carData.tags.join(', ')} onChange={handleTagChange} />
                                </FormSection>
                                
                                <FormSection title="Images (First image is primary)">
                                    <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                                        {carData.images.map((img, index) => (
                                            <div key={index} className="relative group aspect-video">
                                                <img src={img} alt={`Car image ${index + 1}`} className="w-full h-full object-cover rounded-md border" />
                                                <button type="button" onClick={() => handleRemoveImage(index)} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Remove image">
                                                    <Icon name="x-mark" className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className={`mt-2 flex justify-center px-6 pt-5 pb-6 border-2 ${isDragging ? 'border-brand-yellow' : 'border-slate-300'} border-dashed rounded-md cursor-pointer`} onClick={() => fileInputRef.current?.click()} onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}>
                                        <div className="space-y-1 text-center">
                                            <Icon name="upload" className="mx-auto h-12 w-12 text-slate-400" />
                                            <p className="text-sm text-slate-600"><span className="font-semibold text-brand-yellow">Upload files</span> or drag and drop</p>
                                            <input ref={fileInputRef} type="file" className="sr-only" multiple accept="image/*" onChange={e => handleFileSelect(e.target.files)} />
                                        </div>
                                    </div>
                                </FormSection>

                                <FormSection title="Specifications">
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        <Input label="Horsepower" name="horsepower" type="number" value={carData.specs.horsepower} onChange={handleSpecChange} />
                                        <Input label="Drivetrain" name="drivetrain" value={carData.specs.drivetrain} onChange={handleSpecChange} />
                                        <Input label="Seats" name="seats" type="number" value={carData.specs.seats} onChange={handleSpecChange} />
                                        <Input label="Luggage" name="luggage" type="number" value={carData.specs.luggage} onChange={handleSpecChange} />
                                        <Select label="Gearbox" name="gearbox" value={carData.specs.gearbox} onChange={handleSpecChange}>
                                            {Object.values(Gearbox).map(g => <option key={g} value={g}>{g}</option>)}
                                        </Select>
                                        <Select label="Apple CarPlay" name="hasCarPlay" value={String(carData.specs.hasCarPlay)} onChange={handleSpecChange}>
                                            <option value="true">Yes</option><option value="false">No</option>
                                        </Select>
                                        <Select label="Android Auto" name="hasAndroidAuto" value={String(carData.specs.hasAndroidAuto)} onChange={handleSpecChange}>
                                            <option value="true">Yes</option><option value="false">No</option>
                                        </Select>
                                    </div>
                                </FormSection>
                                
                                <FormSection title="Policies">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Input label="Mileage Policy" name="mileage" value={carData.policy.mileage} onChange={handlePolicyChange} />
                                        <Select label="Fuel Policy" name="fuel" value={carData.policy.fuel} onChange={handlePolicyChange}>
                                            {Object.values(FuelPolicy).map(fp => <option key={fp} value={fp}>{fp}</option>)}
                                        </Select>
                                        <Input label="Age Requirement" name="age" value={carData.policy.age} onChange={handlePolicyChange} />
                                        <Input label="Documents Policy" name="documents" value={carData.policy.documents} onChange={handlePolicyChange} />
                                        <Input label="Cancellation Policy" name="cancellation" value={carData.policy.cancellation} onChange={handlePolicyChange} />
                                    </div>
                                </FormSection>
                            </form>
                        </div>
                        <footer className="p-4 bg-white border-t border-slate-200/70 flex justify-end space-x-4 flex-shrink-0 sticky bottom-0">
                            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                            <Button type="submit" form="admin-car-form" variant="primary">Save Car</Button>
                        </footer>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default AdminCarForm;
