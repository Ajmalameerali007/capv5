
import React, { useState, useEffect, useMemo } from 'react';
import { useCars } from '../hooks/useCars';
import { Car, CarBodyType } from '../types';
import CarCard from '../components/CarCard';
import FilterSheet from '../components/FilterSheet';
import { Icon } from '../components/Icons';
import Button from '../components/Button';
import FilterModal from '../components/FilterModal';
import SkeletonCarCard from '../components/SkeletonCarCard';
import CompareDrawer from '../components/CompareDrawer';
import CompareModal from '../components/CompareModal';
import { useApp } from '../hooks/useAuth';

interface CataloguePageProps {
  onViewCarDetails: (carId: string) => void;
  initialFilter?: { bodyTypes?: CarBodyType[]; minPrice?: number, minSeats?: number };
}

const emptyStateSvg = `<svg width="160" height="120" viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M36.8,93.6c-4.8,0-8.8,4-8.8,8.8s4,8.8,8.8,8.8s8.8-4,8.8-8.8S41.6,93.6,36.8,93.6z" fill="#E0E0E0"/>
<path d="M116.8,93.6c-4.8,0-8.8,4-8.8,8.8s4,8.8,8.8,8.8s8.8-4,8.8-8.8S121.6,93.6,116.8,93.6z" fill="#E0E0E0"/>
<path d="M148.8,64.8c-0.8-2.4-3.2-4-5.6-4h-121.6c-2.4,0-4.8,1.6-5.6,4L8,82.4v20.8c0,2.4,2.4,4.8,4.8,4.8h4.8c2.4,0,4.8-2.4,4.8-4.8V98.4h99.2v4.8c0,2.4,2.4,4.8,4.8,4.8h4.8c2.4,0,4.8-2.4,4.8-4.8V82.4L148.8,64.8z" fill="#F5F5F5"/>
<path d="M138.4,48H16.8c-2.4,0-4.8,1.6-5.6,4L2.4,72h150.4l-8.8-19.2C143.2,49.6,140.8,48,138.4,48z" fill="#E0E0E0"/>
<path d="M112.8,31.2c-0.8-2.4-3.2-4-5.6-4H47.2c-2.4,0-4.8,1.6-5.6,4l-7.2,16.8h81.6L112.8,31.2z" fill="#BDBDBD"/>
<path d="M129.5,22.3l-6-6c-1.2-1.2-3.1-1.2-4.2,0l-18.4,18.4c-0.6,0.6-0.6,1.5,0,2.1l6,6c1.2,1.2,3.1,1.2,4.2,0l18.4-18.4C130.7,25.4,130.7,23.5,129.5,22.3z" fill="#BDBDBD"/>
<circle cx="106" cy="18" r="14" fill="none" stroke="#BDBDBD" stroke-width="4"/>
</svg>`;

const CataloguePage: React.FunctionComponent<CataloguePageProps> = ({ onViewCarDetails, initialFilter }) => {
  const { getCars } = useCars();
  const { cars: allCarsFromContext, compareCarIds } = useApp();
  const allCars = useMemo(() => getCars(), [getCars]);

  const [selectedBodyTypes, setSelectedBodyTypes] = useState<CarBodyType[]>([]);
  const [minPrice, setMinPrice] = useState<number>(100);
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [minSeats, setMinSeats] = useState<number>(0);
  const [isFilterModalOpen, setFilterModalOpen] = useState(false);
  const [isCompareModalOpen, setCompareModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    if(initialFilter) {
        setSelectedBodyTypes(initialFilter.bodyTypes || []);
        setMinPrice(initialFilter.minPrice || 100);
        setMinSeats(initialFilter.minSeats || 0);
    }
  }, [initialFilter]);
  
  const filterTriggers = [selectedBodyTypes, minPrice, maxPrice, minSeats];

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 500); // Simulate network/filtering delay
    return () => clearTimeout(timer);
  }, [JSON.stringify(filterTriggers)]);

  const availableBodyTypes = useMemo<CarBodyType[]>(() => {
    return Array.from(new Set(allCars.map(car => car.bodyType)));
  }, [allCars]);

  const handleBodyTypeChange = (bodyType: CarBodyType) => {
    setSelectedBodyTypes(prev =>
      prev.includes(bodyType)
        ? prev.filter(bt => bt !== bodyType)
        : [...prev, bodyType]
    );
  };
  
  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if(value < maxPrice) {
        setMinPrice(value);
    }
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if(value > minPrice) {
      setMaxPrice(value);
    }
  };
  
  const resetFilters = () => {
      setSelectedBodyTypes([]);
      setMinPrice(100);
      setMaxPrice(1000);
      setMinSeats(0);
  };

  const filteredCars = useMemo(() => {
    return allCars.filter(car => {
      const bodyTypeMatch = selectedBodyTypes.length === 0 || selectedBodyTypes.includes(car.bodyType);
      const priceMatch = car.pricePerDay >= minPrice && car.pricePerDay <= maxPrice;
      const seatsMatch = minSeats === 0 || car.specs.seats >= minSeats;
      return bodyTypeMatch && priceMatch && seatsMatch;
    });
  }, [allCars, ...filterTriggers]);

  const filterProps = {
    bodyTypes: availableBodyTypes,
    selectedBodyTypes,
    onBodyTypeChange: handleBodyTypeChange,
    minPrice,
    maxPrice,
    onMinPriceChange: handleMinPriceChange,
    onMaxPriceChange: handleMaxPriceChange,
    onReset: resetFilters,
  };

  const carsToCompare = allCarsFromContext.filter(car => compareCarIds.includes(car.id));

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 md:px-10 py-16 md:py-24">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Our Fleet</h1>
            <p className="text-lg text-slate-600 mt-2">Find the perfect vehicle for your journey in Abu Dhabi.</p>
          </div>
          <div className="flex items-center gap-2">
              <Button variant="outline" className="lg:hidden" onClick={() => setFilterModalOpen(true)}>
                  <Icon name="filter" className="w-5 h-5 mr-2" />
                  Filters
              </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-1">
            <FilterSheet {...filterProps} />
          </aside>
          <div className="lg:col-span-3">
            <div className="transition-opacity duration-300 space-y-8">
              {isLoading ? (
                  Array.from({ length: 3 }).map((_, index) => <SkeletonCarCard key={index} />)
              ) : filteredCars.length > 0 ? (
                  filteredCars.map(car => (
                    <CarCard key={car.id} car={car} onClick={() => onViewCarDetails(car.id)} />
                  ))
              ) : (
                <div className={`flex flex-col items-center justify-center h-full min-h-[30rem] p-10 rounded-2xl ring-1 ring-slate-200/70 bg-white`}>
                    <div dangerouslySetInnerHTML={{ __html: emptyStateSvg }} className="mb-4 opacity-70" />
                    <h3 className="text-xl font-bold text-slate-800">No Cars Found</h3>
                    <p className={`text-slate-500 mt-2`}>Try adjusting your filters to find your perfect car.</p>
                    <Button onClick={resetFilters} variant="outline" className="mt-6">Reset Filters</Button>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <FilterModal 
          isOpen={isFilterModalOpen} 
          onClose={() => setFilterModalOpen(false)}
          filterProps={filterProps}
        />
      </div>
      <CompareDrawer onCompareClick={() => setCompareModalOpen(true)} />
      <CompareModal 
        isOpen={isCompareModalOpen} 
        onClose={() => setCompareModalOpen(false)}
        carsToCompare={carsToCompare}
      />
    </>
  );
};

export default CataloguePage;
