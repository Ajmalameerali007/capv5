
import React, { useState } from 'react';
import { useApp } from '../hooks/useAuth';
import { View } from '../types';
import Button from '../components/Button';
import { Icon } from '../components/Icons';

interface RentalAgreementPageProps {
  bookingId: string;
  onNavigate: (view: View) => void;
}

const RentalAgreementPage: React.FunctionComponent<RentalAgreementPageProps> = ({ bookingId, onNavigate }) => {
    const { getBookingById, user, signAgreement } = useApp();
    const booking = getBookingById(bookingId);
    const [signature, setSignature] = useState(user?.name || '');
    const [isSigned, setIsSigned] = useState(booking?.isSigned || false);

    if (!booking || !user) {
        return <div className="p-8 text-center">Booking not found or user not logged in.</div>;
    }

    const { car, startDate, endDate } = booking;
    const rentalDays = Math.max(1, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)));
    const totalPrice = rentalDays * car.pricePerDay * 1.05; // Including 5% VAT

    const handleSign = async () => {
        if (!signature.trim()) {
            return;
        }
        await signAgreement(booking.id, signature);
        setIsSigned(true);
    };
    
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="max-w-4xl mx-auto px-6 md:px-10 py-16 md:py-24">
            <style>{`@media print { body * { visibility: hidden; } #print-section, #print-section * { visibility: visible; } #print-section { position: absolute; left: 0; top: 0; width: 100%; padding: 2rem; } .no-print { display: none !important; } }`}</style>
            
            <div id="print-section" className="bg-white p-8 sm:p-12 rounded-2xl border border-black/10">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-extrabold">Rental Agreement</h1>
                        <p className="text-black/70 font-mono">Booking ID: {booking.id}</p>
                    </div>
                    <div className="text-right">
                         <div className="flex items-center gap-2 font-extrabold text-lg">
                            <span className="inline-block h-2 w-2 rounded-full bg-brand-yellow"></span>
                            Capital Rental Cars
                        </div>
                    </div>
                </div>
                
                <div className="my-8 border-t border-black/10"></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="font-bold mb-2">Renter Details</h3>
                        <p><strong>Name:</strong> {user.name}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                    </div>
                     <div>
                        <h3 className="font-bold mb-2">Vehicle Details</h3>
                        <p><strong>Car:</strong> {car.name}</p>
                        <p><strong>Brand:</strong> {car.brand}</p>
                    </div>
                     <div>
                        <h3 className="font-bold mb-2">Rental Period</h3>
                        <p><strong>Start:</strong> {new Date(startDate).toLocaleString()}</p>
                        <p><strong>End:</strong> {new Date(endDate).toLocaleString()}</p>
                    </div>
                     <div>
                        <h3 className="font-bold mb-2">Total Cost</h3>
                        <p className="text-2xl font-bold">AED {totalPrice.toFixed(2)}</p>
                    </div>
                </div>

                <div className="my-8 border-t border-black/10"></div>
                
                <h3 className="font-bold mb-2">Terms & Conditions (Summary)</h3>
                <div className="text-xs text-black/70 prose prose-sm max-w-none">
                    <p>The Renter agrees to the terms outlined in the full Terms of Service. The vehicle must be returned in the same condition it was received, excluding normal wear and tear. Fuel policy is {car.policy.fuel}. Renter is responsible for all fines, tolls, and damages incurred during the rental period.</p>
                </div>
                
                <div className="my-8 border-t border-black/10"></div>

                <div>
                    <h3 className="font-bold mb-2">Signature</h3>
                    {isSigned ? (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <p className="font-serif italic text-3xl text-green-800">{signature}</p>
                            <p className="text-xs font-semibold text-green-700 mt-1">Signed on {new Date().toLocaleDateString()}</p>
                        </div>
                    ) : (
                        <div>
                            <p className="text-sm text-black/70 mb-2">By typing your full name below, you agree to all terms and conditions of this rental agreement.</p>
                            <input 
                                type="text"
                                value={signature}
                                onChange={(e) => setSignature(e.target.value)}
                                className="w-full sm:w-2/3 p-3 border border-black/20 rounded-lg font-serif italic text-3xl focus:ring-brand-yellow focus:border-brand-yellow"
                                placeholder="Type your full name"
                            />
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row justify-end gap-4 no-print">
                {isSigned ? (
                    <>
                        <Button variant="outline" onClick={handlePrint}>
                            <Icon name="file-text" className="w-5 h-5 mr-2" />
                            Print / Save as PDF
                        </Button>
                        <Button variant="primary" onClick={() => onNavigate('profile')}>
                            Go to My Rentals
                        </Button>
                    </>
                ) : (
                     <Button variant="primary" size="lg" onClick={handleSign} disabled={!signature.trim()}>
                        Sign & Confirm Agreement
                    </Button>
                )}
            </div>
        </div>
    );
};

export default RentalAgreementPage;
