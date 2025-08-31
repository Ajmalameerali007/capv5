

import React from 'react';
import { Car, CarStatus } from '../types';
import { Icon } from './Icons';
import Button from './Button';
import { useApp } from '../hooks/useAuth';
import { useNotification } from '../hooks/useNotification';

interface CarCardProps {
  car: Car;
  onClick: () => void;
}

const StatusBadge: React.FC<{ status: CarStatus }> = ({ status }) => {
    if (status === 'Available') return null;
    const statusStyles: Record<CarStatus, string> = {
        'Available': 'bg-green-100 text-green-800',
        'Booked': 'bg-blue-100 text-blue-800',
        'In Service': 'bg-yellow-100 text-yellow-800',
    };
    return (
        <span className={`absolute top-4 left-4 px-2.5 py-1 text-xs font-semibold rounded-full ${statusStyles[status]} z-10`}>
            {status}
        </span>
    );
};

const CarCard: React.FunctionComponent<CarCardProps> = ({ car, onClick }) => {
  const { isAuthenticated, favoriteCarIds, toggleFavoriteCar, compareCarIds, toggleCompareCar } = useApp();
  const { showNotification } = useNotification();
  const isFavorite = favoriteCarIds.includes(car.id);
  const isCompared = compareCarIds.includes(car.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAuthenticated) {
        toggleFavoriteCar(car.id);
    } else {
        showNotification('Please sign in to add to wishlist.', 'error');
    }
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
        showNotification('Please sign in to compare cars.', 'error');
        return;
    }
    if (!isCompared && compareCarIds.length >= 3) {
        showNotification('You can only compare up to 3 cars.', 'error');
        return;
    }
    toggleCompareCar(car.id);
  };


  return (
    <div
      className="bg-white rounded-2xl overflow-hidden flex flex-col md:flex-row ring-1 ring-slate-200/70 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
      onClick={onClick}
    >
      <div className="md:w-2/5 w-full relative">
        <StatusBadge status={car.status} />
        <img src={car.images[0]} alt={car.name} className="w-full h-56 md:h-full object-cover" loading="lazy" />
      </div>
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold text-slate-900">{car.name}</h3>
            <div className="flex items-center gap-1">
                <button
                    onClick={handleCompareClick}
                    className="p-2.5 text-slate-400 hover:text-blue-500 rounded-full hover:bg-blue-50 transition-colors"
                    aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
                >
                    <Icon name="compare" className={`w-6 h-6 ${isCompared ? 'text-blue-500' : ''}`} />
                </button>
                <button
                    onClick={handleFavoriteClick}
                    className="p-2.5 text-slate-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors"
                    aria-label={isFavorite ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                    <Icon name="heart" className={`w-6 h-6 ${isFavorite ? 'fill-red-500 text-red-500' : 'fill-none'}`} />
                </button>
                <div className="flex items-center gap-1 text-amber-400">
                    <Icon name="star" className="w-5 h-5 fill-current" />
                    <span className="font-bold text-slate-900">{car.rating}</span>
                </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {car.tags.map(tag => (
              <span key={tag} className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">{tag}</span>
            ))}
             <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">{car.bodyType}</span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 text-slate-600 text-sm border-t border-slate-200/80 pt-4">
            <div className="flex items-center gap-2"><Icon name="gearbox" className="w-5 h-5 text-slate-400"/><span>{car.specs.gearbox}</span></div>
            <div className="flex items-center gap-2"><Icon name="seat" className="w-5 h-5 text-slate-400"/><span>{car.specs.seats} Seats</span></div>
            <div className="flex items-center gap-2"><Icon name="luggage" className="w-5 h-5 text-slate-400"/><span>{car.specs.luggage} Luggage</span></div>
             <div className="flex items-center gap-2"><Icon name="fuel" className="w-5 h-5 text-slate-400"/><span>{car.policy.fuel}</span></div>
          </div>
        </div>
        <div className="mt-8 flex justify-between items-end">
            <p className="text-slate-900">
                <span className="text-3xl font-extrabold">AED {car.pricePerDay}</span>
                <span className="text-sm text-slate-600">/day</span>
            </p>
            <Button variant="dark" size="sm">View Details</Button>
        </div>
      </div>
    </div>
  );
};

export default CarCard;