

import React, { useState } from 'react';
import { useApp } from '../../hooks/useAuth';
import { Icon } from '../Icons';
import Button from '../Button';
import AdminCarForm from './AdminCarForm';
import { Car, CarStatus } from '../../types';
import { useNotification } from '../../hooks/useNotification';

const CarStatusBadge: React.FC<{ status: CarStatus }> = ({ status }) => {
    const statusStyles: Record<CarStatus, string> = {
        'Available': 'bg-green-100 text-green-800',
        'Booked': 'bg-blue-100 text-blue-800',
        'In Service': 'bg-yellow-100 text-yellow-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};


const AdminCarManagement: React.FunctionComponent = () => {
    const { cars, deleteCar } = useApp();
    const { showNotification } = useNotification();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [carToEdit, setCarToEdit] = useState<Car | null>(null);

    const handleOpenForm = (car?: Car) => {
        setCarToEdit(car || null);
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setCarToEdit(null);
        setIsFormOpen(false);
    };
    
    const handleDeleteCar = (carId: string, carName: string) => {
        if (window.confirm(`Are you sure you want to delete "${carName}"? This action cannot be undone.`)) {
            deleteCar(carId);
            showNotification(`"${carName}" was deleted successfully.`, 'success');
        }
    }

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Car Fleet Management</h1>
                <Button variant="primary" onClick={() => handleOpenForm()}>
                    <Icon name="plus" className="w-5 h-5 mr-2" />
                    Add New Car
                </Button>
            </div>
            
            {/* Desktop Table */}
            <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hidden md:block">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200/70 text-xs text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium">Car</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium">Price/Day</th>
                            <th className="p-4 font-medium">Body Type</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                        {cars.length > 0 ? cars.map((car) => (
                            <tr key={car.id}>
                                <td className="p-4">
                                    <div className="font-semibold text-slate-800">{car.name}</div>
                                    <div className="text-sm text-slate-500">{car.brand}</div>
                                </td>
                                <td className="p-4">
                                    <CarStatusBadge status={car.status} />
                                </td>
                                <td className="p-4 text-sm text-slate-700 font-semibold">AED {car.pricePerDay}</td>
                                <td className="p-4 text-sm text-slate-700">{car.bodyType}</td>
                                <td className="p-4 text-right space-x-2">
                                    <Button size="sm" variant="outline" onClick={() => handleOpenForm(car)}>
                                        <Icon name="edit" className="w-4 h-4" />
                                    </Button>
                                     <Button size="sm" variant="dark" onClick={() => handleDeleteCar(car.id, car.name)}>
                                        <Icon name="trash" className="w-4 h-4" />
                                    </Button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="text-center p-12 text-slate-500">
                                    <Icon name="car" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                                    No cars in the fleet. Add one to get started.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
                {cars.length > 0 ? cars.map(car => (
                    <div key={car.id} className="bg-white p-4 rounded-xl border border-slate-200/70 shadow-sm">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold text-slate-800">{car.name}</p>
                                <p className="text-sm text-slate-500">{car.brand}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button size="sm" variant="outline" onClick={() => handleOpenForm(car)}><Icon name="edit" className="w-4 h-4"/></Button>
                                <Button size="sm" variant="dark" onClick={() => handleDeleteCar(car.id, car.name)}><Icon name="trash" className="w-4 h-4"/></Button>
                            </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-sm">
                            <CarStatusBadge status={car.status} />
                            <p className="font-semibold text-slate-800">AED {car.pricePerDay} <span className="font-normal text-slate-500">/day</span></p>
                        </div>
                    </div>
                )) : (
                    <div className="text-center p-12 text-slate-500 bg-white rounded-xl">
                        <Icon name="car" className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                        No cars in the fleet. Add one to get started.
                    </div>
                )}
            </div>

            <AdminCarForm
                isOpen={isFormOpen}
                onClose={handleCloseForm}
                carToEdit={carToEdit}
            />
        </div>
    );
};

export default AdminCarManagement;