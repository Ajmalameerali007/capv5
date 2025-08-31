
import React from 'react';
import { CarBodyType } from '../types';

interface FilterSheetProps {
  bodyTypes: CarBodyType[];
  selectedBodyTypes: CarBodyType[];
  onBodyTypeChange: (bodyType: CarBodyType) => void;
  minPrice: number;
  maxPrice: number;
  onMinPriceChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onMaxPriceChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onReset: () => void;
}

const FilterSheet: React.FunctionComponent<FilterSheetProps> = ({
  bodyTypes,
  selectedBodyTypes,
  onBodyTypeChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onReset
}) => {
  return (
    <div className="bg-white rounded-2xl ring-1 ring-slate-200/70 shadow-sm p-6 h-full">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900">Filters</h3>
        <button onClick={onReset} className={`text-sm text-slate-500 hover:text-slate-800 font-semibold hover:bg-slate-100 px-3 py-1 rounded-full transition-colors`}>Reset</button>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-200/70">
        <h4 className="font-semibold text-sm text-slate-800">Body Type</h4>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {bodyTypes.map(type => (
            <button
              key={type}
              onClick={() => onBodyTypeChange(type)}
              className={`px-3 py-2 text-xs rounded-lg border transition-colors font-semibold ${
                selectedBodyTypes.includes(type) ? 'bg-brand-yellow text-slate-900 border-brand-yellow' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>
      
      <div className="mt-6 pt-6 border-t border-slate-200/70">
        <h4 className="font-semibold text-sm text-slate-800">Price / Day</h4>
        <div className="mt-4 space-y-4">
            <div>
                <label className="text-xs text-slate-500">Min Price: <span className="font-bold text-slate-800">AED {minPrice}</span></label>
                 <input
                    type="range"
                    min="100"
                    max="1000"
                    step="10"
                    value={minPrice}
                    onChange={onMinPriceChange}
                    className={`w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-yellow`}
                />
            </div>
            <div>
                <label className="text-xs text-slate-500">Max Price: <span className="font-bold text-slate-800">AED {maxPrice}</span></label>
                <input
                    type="range"
                    min="100"
                    max="1000"
                    step="10"
                    value={maxPrice}
                    onChange={onMaxPriceChange}
                    className={`w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-yellow`}
                />
            </div>
        </div>
      </div>
    </div>
  );
};

export default FilterSheet;
