import React, { useState, useEffect } from 'react';
import { View, ZiinaPaymentIntent } from '../types';
import { getPaymentIntent } from '../services/paymentService';
import Button from '../components/Button';
import { Icon } from '../components/Icons';

interface PaymentStatusPageProps {
  intentId: string;
  stateHint: 'success' | 'cancel' | 'failure' | string;
  onNavigate: (view: View) => void;
}

const PaymentStatusPage: React.FC<PaymentStatusPageProps> = ({ intentId, stateHint, onNavigate }) => {
    const [intent, setIntent] = useState<ZiinaPaymentIntent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                setLoading(true);
                const fetchedIntent = await getPaymentIntent(intentId);
                setIntent(fetchedIntent);
            } catch (err: any) {
                setError(err.message || 'Could not retrieve payment status.');
            } finally {
                setLoading(false);
            }
        };
        // Add a small delay to allow webhook processing to potentially complete
        const timer = setTimeout(fetchStatus, 500);
        return () => clearTimeout(timer);
    }, [intentId]);
    
    const statusMap: Record<string, { icon: string; title: string; message: string; color: string; }> = {
        completed: { icon: 'check', title: 'Payment Confirmed', message: 'Your booking deposit has been paid! You can view your rental details in your profile.', color: 'text-green-500' },
        failed: { icon: 'shield-exclamation', title: 'Payment Failed', message: intent?.latest_error?.message || 'There was an issue with your payment. Please try again.', color: 'text-red-500' },
        cancel: { icon: 'x-mark', title: 'Payment Cancelled', message: 'Your payment was cancelled. You can try booking again from our catalogue.', color: 'text-slate-500' },
        pending: { icon: 'sparkles', title: 'Payment Processing', message: 'Your payment is being processed. This may take a moment. We will update you shortly.', color: 'text-blue-500' },
    };
    
    const getStatusDetails = () => {
        if (!intent) return statusMap.pending;
        if (intent.status === 'completed') return statusMap.completed;
        if (intent.status === 'failed') return statusMap.failed;
        if (stateHint === 'cancel') return statusMap.cancel;
        return statusMap.pending;
    };

    if (loading) {
        return (
             <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-yellow"></div>
                <p className="mt-4 text-slate-600">Confirming payment status...</p>
            </div>
        );
    }
    
    if (error) {
         return (
             <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
                <Icon name="shield-exclamation" className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-800">Error</h2>
                <p className="text-slate-600 mt-2">{error}</p>
                <Button onClick={() => onNavigate('catalogue')} className="mt-6">Back to Catalogue</Button>
            </div>
        );
    }
    
    const details = getStatusDetails();

    return (
        <div className="max-w-2xl mx-auto px-6 md:px-10 py-16 md:py-24 text-center">
            <div className="bg-white p-8 sm:p-12 rounded-2xl ring-1 ring-slate-200/70">
                <Icon name={details.icon} className={`w-20 h-20 mx-auto ${details.color}`} />
                <h1 className="text-3xl font-extrabold text-slate-900 mt-6">{details.title}</h1>
                <p className="text-slate-600 mt-2">{details.message}</p>
                <div className="mt-8">
                {intent?.status === 'completed' ? (
                    <Button onClick={() => onNavigate('profile')}>View My Bookings</Button>
                ) : (
                    <Button onClick={() => onNavigate('catalogue')}>Try Again</Button>
                )}
                </div>
            </div>
        </div>
    );
};

export default PaymentStatusPage;