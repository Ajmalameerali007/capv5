import React from 'react';

const SkeletonCarCard: React.FunctionComponent = () => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden flex flex-col md:flex-row border border-black/10">
      <div className="md:w-2/5 w-full bg-gray-200 animate-pulse h-56 md:h-auto"></div>
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <div className="h-6 bg-gray-300 rounded w-3/4 animate-pulse"></div>
            <div className="h-6 bg-gray-300 rounded w-1/6 animate-pulse"></div>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <div className="h-4 bg-gray-200 rounded-full w-20 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded-full w-24 animate-pulse"></div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-black/10 pt-4">
            <div className="h-5 bg-gray-200 rounded w-28 animate-pulse"></div>
            <div className="h-5 bg-gray-200 rounded w-28 animate-pulse"></div>
            <div className="h-5 bg-gray-200 rounded w-28 animate-pulse"></div>
            <div className="h-5 bg-gray-200 rounded w-28 animate-pulse"></div>
          </div>
        </div>
        <div className="mt-8 flex justify-between items-end">
          <div className="space-y-2">
            <div className="h-7 bg-gray-300 rounded w-32 animate-pulse"></div>
          </div>
          <div className="h-10 bg-gray-300 rounded-lg w-28 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCarCard;
