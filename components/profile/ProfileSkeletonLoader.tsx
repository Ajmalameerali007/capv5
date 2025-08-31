import React from 'react';

const ProfileSkeletonLoader: React.FunctionComponent = () => (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8 items-start">
            <aside className="md:col-span-1 lg:col-span-1 space-y-2">
                {/* Desktop Tabs Skeleton */}
                <div className="hidden md:block space-y-1 bg-white p-3 rounded-2xl border border-black/10">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-10 bg-gray-200 rounded-lg"></div>
                    ))}
                </div>
                {/* Mobile Dropdown Skeleton */}
                <div className="md:hidden h-16 bg-white rounded-xl border border-black/10"></div>
            </aside>

            <main className="md:col-span-3 lg:col-span-4 space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-black/10">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gray-200"></div>
                        <div className="flex-1 space-y-2">
                            <div className="h-6 w-3/4 bg-gray-300 rounded"></div>
                            <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl border border-black/10 min-h-[300px]">
                    <div className="h-8 w-1/3 bg-gray-300 rounded mb-6"></div>
                    <div className="space-y-4">
                        <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
                        <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
                        <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
                    </div>
                </div>
            </main>
        </div>
    </div>
);

export default ProfileSkeletonLoader;
