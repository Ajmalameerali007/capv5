
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Button from '../components/Button';
import { Icon } from '../components/Icons';
import Modal from '../components/Modal';
import { useApp } from '../hooks/useAuth';
import { OverallVerificationStatus, CarStatus, Booking } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotification } from '../hooks/useNotification';
import { VAT_RATE } from '../constants';
import { useGoogleMaps } from '../hooks/useGoogleMaps';
import { createPaymentIntent } from '../services/paymentService';

// Declare the google object on the window to resolve TypeScript errors for Google Maps API.
declare global {
  interface Window {
    google: any;
  }
}

interface CarDetailPageProps {
  carId: string;
  onBack: () => void;
  onSignInClick: () => void;
  onNavigateToProfile: () => void;
  onProceedToAgreement: (booking: Booking) => void;
}

const SpecItem: React.FunctionComponent<{ icon: string; label: string; value: string | number }> = ({ icon, label, value }) => (
  <div className={`flex flex-col items-center justify-center p-4 rounded-xl bg-slate-100 ring-1 ring-slate-200/70`}>
    <Icon name={icon} className="w-7 h-7 text-slate-500 mb-2" />
    <span className={`text-xs text-slate-500`}>{label}</span>
    <span className={`font-semibold text-slate-800 mt-1 text-center text-sm`}>{value}</span>
  </div>
);

const StatusBadge: React.FC<{ status: CarStatus }> = ({ status }) => {
    const statusStyles: Record<CarStatus, string> = {
        'Available': 'bg-green-100 text-green-800',
        'Booked': 'bg-blue-100 text-blue-800',
        'In Service': 'bg-yellow-100 text-yellow-800',
    };
    return (
        <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};

const KycStatusBadge: React.FC<{ status: OverallVerificationStatus }> = ({ status }) => {
    const statusStyles: Record<OverallVerificationStatus, string> = {
        [OverallVerificationStatus.Verified]: 'bg-green-100 text-green-800',
        [OverallVerificationStatus.Pending]: 'bg-yellow-100 text-yellow-800',
        [OverallVerificationStatus.Unverified]: 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};


export const CarDetailPage: React.FunctionComponent<CarDetailPageProps> = ({ carId, onBack, onSignInClick, onNavigateToProfile }) => {
  const { getCarById, isAuthenticated, user, addBooking, verificationStatus, favoriteCarIds, toggleFavoriteCar } = useApp();
  const { showNotification } = useNotification();
  
  const car = getCarById(carId);
  const [[imageIndex, direction], setImageIndex] = useState([0, 0]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<'confirm' | 'pay'>('confirm');
  const [isPaying, setIsPaying] = useState(false);
  
  const [rentalType, setRentalType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [rentalUnits, setRentalUnits] = useState(1);

  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isBreakdownOpen, setBreakdownOpen] = useState(false);

  const mapRef = useRef<HTMLDivElement>(null);
  const isMapScriptLoaded = useGoogleMaps();

  // Effect to initialize the map
  useEffect(() => {
    if (isMapScriptLoaded && mapRef.current && car) {
      const mapOptions = {
        center: { lat: car.location.lat, lng: car.location.lng },
        zoom: 15,
        disableDefaultUI: true,
        styles: [
            { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
            { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
            { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
            { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
            { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
            { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
            { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
            { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
            { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
            { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
            { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
            { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
            { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dadada" }] },
            { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
            { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
            { featureType: "transit.line", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
            { featureType: "transit.station", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
            { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] },
            { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
        ]
      };
      
      const map = new window.google.maps.Map(mapRef.current, mapOptions);
      
      new window.google.maps.Marker({
        position: { lat: car.location.lat, lng: car.location.lng },
        map: map,
        title: car.name,
        icon: {
            path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
            fillColor: '#FFD43B',
            fillOpacity: 1,
            strokeWeight: 1,
            strokeColor: '#0A0A0A',
            rotation: 0,
            scale: 1.5,
            anchor: new window.google.maps.Point(12, 24),
        }
      });
    }
  }, [isMapScriptLoaded, car]);

  const { price, rentalDurationString, endDate } = useMemo(() => {
    if (!car) return { price: 0, rentalDurationString: '', endDate: '' };
    let basePrice = 0;
    let durationString = '';
    const end = new Date(startDate);

    switch (rentalType) {
        case 'daily':
            basePrice = rentalUnits * car.pricePerDay;
            durationString = `${rentalUnits} Day${rentalUnits > 1 ? 's' : ''}`;
            end.setDate(end.getDate() + rentalUnits);
            break;
        case 'weekly':
            basePrice = rentalUnits * car.pricePerWeek;
            durationString = `${rentalUnits} Week${rentalUnits > 1 ? 's' : ''}`;
            end.setDate(end.getDate() + rentalUnits * 7);
            break;
        case 'monthly':
            basePrice = rentalUnits * car.pricePerMonth;
            durationString = `${rentalUnits} Month${rentalUnits > 1 ? 's' : ''}`;
            end.setMonth(end.getMonth() + rentalUnits);
            break;
    }
    const vat = basePrice * VAT_RATE;
    return {
        price: basePrice + vat,
        rentalDurationString: durationString,
        endDate: end.toISOString().split('T')[0]
    };
}, [car, rentalType, rentalUnits, startDate]);


  if (!car) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">Car not found</h2>
        <Button onClick={onBack} className="mt-4">Go Back</Button>
      </div>
    );
  }
  
  const activeImage = car.images[imageIndex];
  const isFavorite = favoriteCarIds.includes(car.id);

  const paginate = (newDirection: number) => {
    let newIndex = imageIndex + newDirection;
    if (newIndex < 0) {
      newIndex = car.images.length - 1;
    } else if (newIndex >= car.images.length) {
      newIndex = 0;
    }
    setImageIndex([newIndex, newDirection]);
  };
  
  const handleBookNowClick = () => {
    if (!isAuthenticated) {
      onSignInClick();
    } else {
      setIsModalOpen(true);
    }
  }

  const handleBookingConfirm = () => {
    setBookingStep('pay');
  };

  const toFils = (aedFloat: number): number => Math.round(aedFloat * 100);

  const handlePay = async () => {
    if(!car) return;
    setIsPaying(true);
    try {
        const DEPOSIT_AED = 1000;
        const amountFils = toFils(DEPOSIT_AED);
        const message = `Deposit for ${car.name} (${rentalDurationString})`;

        await addBooking({ 
          car, 
          bookingDate: new Date().toISOString(),
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
        });

        const data = await createPaymentIntent(amountFils, "AED", message);
        window.location.href = data.redirect_url;

    } catch (error: any) {
        showNotification(error.message || "Failed to initiate payment.", 'error');
        setIsPaying(false);
    }
  };
  
  const resetBooking = () => {
    setIsModalOpen(false);
    setIsPaying(false);
    setTimeout(() => {
        setBookingStep('confirm');
    }, 300)
  }
  
  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 500 : -500,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 500 : -500,
      opacity: 0,
    }),
  };

  const getButtonText = () => {
    if (!isAuthenticated) return 'Sign In to Book';
    if (car.status !== 'Available') return car.status;
    return 'Book Now';
  }

  const DurationButton: React.FC<{ type: typeof rentalType, label: string }> = ({ type, label }) => (
    <button
        onClick={() => { setRentalType(type); setRentalUnits(1); }}
        className={`w-full py-2 text-sm font-semibold rounded-full transition-colors ${rentalType === type ? 'bg-brand-yellow text-slate-900' : 'bg-slate-100 hover:bg-slate-200'}`}
    >{label}</button>
  );

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 md:px-10 pt-16 md:pt-24 pb-28 md:pb-16">
         <button onClick={onBack} className={`mb-8 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors`}>&larr; Back to Catalogue</button>

        <div className="bg-green-50 border border-green-200 text-green-900 rounded-2xl p-4 text-sm mb-8 flex items-center gap-4">
            <Icon name="shield-check" className="w-8 h-8 flex-shrink-0 text-green-600" />
            <div>
                <span className="font-semibold">Free cancellation up to 24 hours before pickup.</span>
                <span className="opacity-80"> Deposit-free options available on select models.</span>
            </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl shadow-xl ring-1 ring-slate-200/70">
              <AnimatePresence initial={false} custom={direction}>
                  <motion.img
                      key={imageIndex}
                      src={activeImage}
                      custom={direction}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                          x: { type: 'spring', stiffness: 300, damping: 30 },
                          opacity: { duration: 0.2 },
                      }}
                      className="absolute w-full h-full object-cover"
                  />
              </AnimatePresence>
              <div className="absolute top-1/2 left-4 transform -translate-y-1/2">
                  <button onClick={() => paginate(-1)} className="bg-white/70 hover:bg-white text-black p-2 rounded-full transition-colors shadow-md">
                      <Icon name="chevron-left" className="w-6 h-6" />
                  </button>
              </div>
              <div className="absolute top-1/2 right-4 transform -translate-y-1/2">
                  <button onClick={() => paginate(1)} className="bg-white/70 hover:bg-white text-black p-2 rounded-full transition-colors shadow-md">
                      <Icon name="chevron-right" className="w-6 h-6" />
                  </button>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-4 mt-4">
              {car.images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`${car.name} view ${index + 1}`}
                  onClick={() => setImageIndex([index, index > imageIndex ? 1 : -1])}
                  className={`w-full h-24 object-cover rounded-xl cursor-pointer transition-all ring-4 ${imageIndex === index ? 'ring-brand-yellow' : `ring-transparent opacity-60 hover:opacity-100`}`}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-24 space-y-6">
                <div className={`bg-white ring-1 ring-slate-200/70 p-8 rounded-2xl shadow-lg`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{car.name}</h1>
                            <p className={`text-slate-500`}>{car.brand}</p>
                        </div>
                        {isAuthenticated && (
                            <button
                                onClick={() => toggleFavoriteCar(car.id)}
                                className="p-1.5 text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
                                aria-label={isFavorite ? 'Remove from wishlist' : 'Add to wishlist'}
                            >
                                <Icon name="heart" className={`w-7 h-7 ${isFavorite ? 'fill-red-500 text-red-500' : 'fill-none'}`} />
                            </button>
                        )}
                    </div>
                    
                    <div className="mt-6 space-y-4">
                        <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-full">
                            <DurationButton type="daily" label="Daily" />
                            <DurationButton type="weekly" label="Weekly" />
                            <DurationButton type="monthly" label="Monthly" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600">Start Date</label>
                                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="mt-1 w-full p-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-slate-600">Duration</label>
                                <input type="number" value={rentalUnits} onChange={e => setRentalUnits(Math.max(1, parseInt(e.target.value) || 1))} min="1" className="mt-1 w-full p-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow" />
                            </div>
                        </div>
                    </div>

                     <div className="mt-4 flex justify-between items-center border-t pt-4 border-slate-200/80">
                        <div>
                          <p className="text-sm text-slate-600">Total Price for {rentalDurationString}</p>
                          <p className="text-3xl font-bold text-slate-900">AED {price.toFixed(2)}</p>
                        </div>
                        <StatusBadge status={car.status} />
                     </div>
                     <div className="mt-6">
                        <Button 
                          className="w-full text-base py-4"
                          variant="primary"
                          onClick={handleBookNowClick}
                          disabled={car.status !== 'Available'}
                        >
                          {getButtonText()}
                        </Button>
                     </div>
                </div>

                <div className={`bg-white ring-1 ring-slate-200/70 p-6 rounded-2xl`}>
                    <h2 className="text-lg font-bold mb-4 text-slate-900">Specifications</h2>
                    <div className="grid grid-cols-3 gap-3">
                        <SpecItem icon="horsepower" label="HP" value={car.specs.horsepower} />
                        <SpecItem icon="drivetrain" label="Drivetrain" value={car.specs.drivetrain} />
                        <SpecItem icon="gearbox" label="Gearbox" value={car.specs.gearbox} />
                        <SpecItem icon="seat" label="Seats" value={car.specs.seats} />
                        <SpecItem icon="luggage" label="Luggage" value={car.specs.luggage} />
                        <SpecItem icon="check" label="CarPlay" value={car.specs.hasCarPlay ? 'Yes' : 'No'} />
                    </div>
                </div>
            </div>
          </div>
        </div>
        
         <div className={`mt-12 bg-white ring-1 ring-slate-200/70 p-8 rounded-2xl`}>
          <h2 className="text-2xl font-bold mb-6 text-slate-900">Policies & Inclusions</h2>
          <dl className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 text-slate-600">
            <div>
              <dt className="font-semibold text-slate-800">Mileage</dt>
              <dd className="mt-1">{car.policy.mileage}</dd>
            </div>
             <div>
              <dt className="font-semibold text-slate-800">Fuel Policy</dt>
              <dd className="mt-1">{car.policy.fuel}</dd>
            </div>
             <div>
              <dt className="font-semibold text-slate-800">Age Requirement</dt>
              <dd className="mt-1">{car.policy.age}</dd>
            </div>
             <div>
              <dt className="font-semibold text-slate-800">Required Documents</dt>
              <dd className="mt-1">{car.policy.documents}</dd>
            </div>
             <div>
              <dt className="font-semibold text-slate-800">Cancellation</dt>
              <dd className="mt-1">{car.policy.cancellation}</dd>
            </div>
          </dl>
         </div>

         <div className={`mt-12 bg-white ring-1 ring-slate-200/70 p-8 rounded-2xl`}>
          <h2 className="text-2xl font-bold mb-2 text-slate-900">Pickup Location</h2>
          <p className="text-slate-600 mb-4">{car.location.address}</p>
          {isMapScriptLoaded ? 
            <div ref={mapRef} className="w-full h-80 rounded-xl bg-slate-200" />
            :
            <div className="w-full h-80 rounded-xl bg-slate-200 animate-pulse flex items-center justify-center">
                <p className="text-slate-500">Loading map...</p>
            </div>
          }
         </div>
      </div>
      
       <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-slate-200/80 p-4 flex justify-between items-center z-40 lg:hidden">
          <div>
              <span className="text-xl font-bold text-slate-900">AED {price.toFixed(2)}</span>
              <span className="text-sm text-slate-600">/total</span>
          </div>
          <Button 
            variant="primary"
            onClick={handleBookNowClick}
            disabled={car.status !== 'Available'}
            className="px-8"
          >
            {getButtonText()}
          </Button>
      </div>

        <Modal isOpen={isModalOpen} onClose={resetBooking}>
          {bookingStep === 'confirm' && (
            <div>
              <h2 className="text-2xl font-bold text-center">Confirm Your Booking</h2>
              <p className="text-center text-slate-600 mt-2">You are booking the <span className="font-bold">{car.name}</span>.</p>
              
              <div className="mt-6 p-4 bg-slate-100 rounded-lg ring-1 ring-slate-200/70 space-y-3">
                <div className="flex justify-between items-center text-sm border-b pb-3 border-slate-200/80">
                    <div>
                        <span className="text-slate-600 block">Renter</span>
                        <span className="font-medium text-slate-800">{user?.name}</span>
                    </div>
                    <div>
                        <span className="text-slate-600 block text-right">KYC Status</span>
                        <KycStatusBadge status={verificationStatus} />
                    </div>
                </div>
                 <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Dates</span>
                    <span className="font-medium text-slate-800">{new Date(startDate).toLocaleDateString()} &rarr; {new Date(endDate).toLocaleDateString()}</span>
                  </div>
                <div className="pt-2">
                    <div className="w-full flex justify-between items-center">
                        <span className="font-semibold">Total Price</span>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-slate-900">AED {price.toFixed(2)}</span>
                        </div>
                    </div>
                     <p className="text-xs text-slate-500 text-right">Includes VAT</p>
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-4">
                <Button variant="outline" onClick={resetBooking}>Cancel</Button>
                <Button onClick={handleBookingConfirm}>Proceed to Payment</Button>
              </div>
            </div>
          )}
          {bookingStep === 'pay' && (
              <div>
                <h2 className="text-2xl font-bold text-center">Final Step: Payment</h2>
                <p className="text-center text-slate-600 mt-2">You will be redirected to our secure payment partner, Ziina, to complete your deposit.</p>
                <div className="mt-6 p-4 bg-slate-100 rounded-lg text-center">
                    <p className="text-sm text-slate-600">Amount to Pay</p>
                    <p className="text-4xl font-extrabold text-slate-900">AED 1,000.00</p>
                    <p className="text-xs text-slate-500">Refundable Security Deposit</p>
                </div>
                <div className="mt-8 flex justify-end space-x-4">
                    <Button variant="outline" onClick={() => setBookingStep('confirm')} disabled={isPaying}>Back</Button>
                    <Button onClick={handlePay} disabled={isPaying}>
                        {isPaying ? 'Redirecting...' : 'Pay with Ziina'}
                    </Button>
                </div>
            </div>
          )}
        </Modal>

    </>
  );
};