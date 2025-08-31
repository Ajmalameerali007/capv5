
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../../hooks/useAuth';
import { Car, CarStatus } from '../../types';
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import { useGoogleMaps } from '../../hooks/useGoogleMaps';

// Declare google for TypeScript
declare global {
  interface Window {
    google: any;
  }
}

// Marker colors based on status
const STATUS_COLORS: Record<CarStatus, string> = {
    'Available': '#22c55e', // green-500
    'Booked': '#3b82f6', // blue-500
    'In Service': '#eab308', // yellow-500
};

const AdminCarMap: React.FunctionComponent = () => {
    const { cars } = useApp();
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any | null>(null);
    const infoWindowRef = useRef<any | null>(null);
    const clustererRef = useRef<any | null>(null);

    const isMapScriptLoaded = useGoogleMaps();
    const [activeFilters, setActiveFilters] = useState<CarStatus[]>(['Available', 'Booked', 'In Service']);

    const handleFilterChange = (status: CarStatus) => {
        setActiveFilters(prev => 
            prev.includes(status) 
                ? prev.filter(s => s !== status) 
                : [...prev, status]
        );
    };
    
    const filteredCars = useMemo(() => {
        return cars.filter(car => activeFilters.includes(car.status));
    }, [cars, activeFilters]);

    // Initialize map and info window
    useEffect(() => {
        if (isMapScriptLoaded && mapRef.current && !mapInstanceRef.current) {
            const map = new window.google.maps.Map(mapRef.current, {
                center: { lat: 24.466667, lng: 54.366669 }, // Abu Dhabi
                zoom: 12,
                disableDefaultUI: true,
                styles: [
                    { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
                    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
                    { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
                    { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
                    { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
                    { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
                    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dadada" }] },
                    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
                    { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] },
                ]
            });
            mapInstanceRef.current = map;
            infoWindowRef.current = new window.google.maps.InfoWindow();
        }
    }, [isMapScriptLoaded]);

    // Update markers and clusters on map when filteredCars changes
    useEffect(() => {
        if (!isMapScriptLoaded || !mapInstanceRef.current) return;
        
        const map = mapInstanceRef.current;
        
        // Clear previous clusterer
        if (clustererRef.current) {
            clustererRef.current.clearMarkers();
        }
        
        if (infoWindowRef.current) {
            infoWindowRef.current.close();
        }

        const bounds = new window.google.maps.LatLngBounds();

        const markers = filteredCars.map(car => {
            const position = { lat: car.location.lat, lng: car.location.lng };
            const marker = new window.google.maps.Marker({
                position,
                title: car.name,
                icon: {
                    path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z',
                    fillColor: STATUS_COLORS[car.status],
                    fillOpacity: 1,
                    strokeWeight: 1.5,
                    strokeColor: '#ffffff',
                    rotation: 0,
                    scale: 1.8,
                    anchor: new window.google.maps.Point(12, 24),
                },
            });

            marker.addListener('click', () => {
                const content = `
                    <div style="font-family: Poppins, sans-serif; width: 220px; font-size: 14px;">
                        <img src="${car.images[0]}" alt="${car.name}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px;" />
                        <h3 style="font-weight: 700; font-size: 1rem; margin: 8px 0 4px;">${car.name}</h3>
                        <p style="font-size: 0.8rem; color: #666; margin: 0 0 4px;">Status: <strong style="color: ${STATUS_COLORS[car.status]}">${car.status}</strong></p>
                        <p style="font-size: 0.8rem; color: #666; margin: 0;">${car.location.address}</p>
                    </div>
                `;
                infoWindowRef.current.setContent(content);
                infoWindowRef.current.open(map, marker);
            });
            
            bounds.extend(position);
            return marker;
        });

        clustererRef.current = new MarkerClusterer({ map, markers });

        if (filteredCars.length > 0) {
            map.fitBounds(bounds);
        }

    }, [isMapScriptLoaded, filteredCars]);


    return (
        <div className="flex flex-col h-full">
            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight mb-4">Fleet Geolocation</h1>
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-4 flex items-center gap-4 flex-wrap">
                <p className="font-semibold text-sm">Filter by status:</p>
                {(['Available', 'Booked', 'In Service'] as CarStatus[]).map(status => (
                    <label key={status} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input 
                            type="checkbox"
                            checked={activeFilters.includes(status)}
                            onChange={() => handleFilterChange(status)}
                            className="w-4 h-4 rounded"
                            style={{ accentColor: STATUS_COLORS[status] }}
                        />
                        <span style={{ color: STATUS_COLORS[status], fontWeight: 600 }}>{status}</span>
                    </label>
                ))}
            </div>
            {isMapScriptLoaded ? 
                <div ref={mapRef} className="flex-1 w-full h-full rounded-2xl bg-gray-200 shadow-inner" />
                :
                <div className="flex-1 w-full h-full rounded-2xl bg-gray-200 shadow-inner flex items-center justify-center">
                    <p className="text-gray-500">Loading map...</p>
                </div>
            }
        </div>
    );
};

export default AdminCarMap;
