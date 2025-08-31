import { ZiinaPaymentIntent } from "../types";

const createPaymentIntent = async (amountFils: number, currency: string, message: string): Promise<{ payment_intent_id: string; redirect_url: string; }> => {
    const response = await fetch('/api/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountFils, currency, message }),
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Failed to create payment intent.');
    }
    return data;
};

const getPaymentIntent = async (id: string): Promise<ZiinaPaymentIntent> => {
    // The endpoint is just `/api/get-intent/` followed by the ID.
    const response = await fetch(`/api/get-intent/${id}`);
    
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch payment intent status.');
    }
    return data;
};

export { createPaymentIntent, getPaymentIntent };
