

import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { Icon } from './Icons';
import { getAIRecommendations } from '../services/geminiService';
import { Car, AIRecommendation } from '../types';
import { motion } from 'framer-motion';

interface AIRecommenderModalProps {
  isOpen: boolean;
  onClose: () => void;
  allCars: Car[];
  onViewCarDetails: (carId: string) => void;
}

const AIRecommenderModal: React.FunctionComponent<AIRecommenderModalProps> = ({ isOpen, onClose, allCars, onViewCarDetails }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setRecommendations([]);

    try {
      const results = await getAIRecommendations(prompt, allCars);
      if (results.length === 0) {
        setError("I couldn't find a perfect match. Try rephrasing your request!");
      } else {
        setRecommendations(results);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleClose = () => {
    // Reset state when modal is closed
    setPrompt('');
    setRecommendations([]);
    setError(null);
    setLoading(false);
    onClose();
  }

  const getCarById = (id: string): Car | undefined => {
    return allCars.find(car => car.id === id);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="flex flex-col">
        <div className="flex items-center gap-3 mb-4">
            <Icon name="sparkles" className="w-8 h-8 text-brand-yellow" />
            <h2 className="text-2xl font-bold">AI Car Assistant</h2>
        </div>
        <p className="text-black/70 mb-6">Describe your trip, and I'll find the perfect car for you.</p>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A luxury sedan for a business trip"
            className="flex-grow block w-full px-4 py-3 bg-white border border-black/10 rounded-xl text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !prompt.trim()} className="px-6 py-3">
            {loading ? 'Thinking...' : 'Find'}
          </Button>
        </form>

        <div className="mt-8 min-h-[200px]">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-yellow"></div>
              <p className="mt-4 text-black/70">Finding the best cars for you...</p>
            </div>
          )}
          {error && <p className="text-center text-red-600 p-4 bg-red-500/10 rounded-lg">{error}</p>}
          
          {!loading && recommendations.length > 0 && (
            <motion.div initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} className="space-y-4">
              <h3 className="font-semibold text-black">Here are my top recommendations:</h3>
              {recommendations.map(rec => {
                const car = getCarById(rec.carId);
                if (!car) return null;
                return (
                  <div key={rec.carId} className="p-4 border-2 border-transparent rounded-2xl bg-black/[.03] flex flex-col sm:flex-row gap-4 cursor-pointer hover:border-brand-yellow transition-all" onClick={() => onViewCarDetails(rec.carId)}>
                    <img src={car.images[0]} alt={car.name} className="w-full sm:w-40 h-32 sm:h-24 object-cover rounded-lg"/>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                         <h4 className="font-bold text-black">{car.name}</h4>
                         <p className="font-bold text-sm text-black whitespace-nowrap">AED {car.pricePerDay}<span className="font-normal text-black/70">/day</span></p>
                      </div>
                      <p className="text-sm text-black/70 mt-1">{rec.reason}</p>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default AIRecommenderModal;