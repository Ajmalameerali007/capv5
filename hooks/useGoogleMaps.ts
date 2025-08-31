
import { useState, useEffect } from 'react';

// A simple in-memory flag to prevent multiple simultaneous script loads
let isScriptLoading = false;
const SCRIPT_ID = 'google-maps-api-script';

export const useGoogleMaps = () => {
    // Check if the script is already loaded by checking the window object
    const [isLoaded, setIsLoaded] = useState(!!(window.google && window.google.maps));

    useEffect(() => {
        // If script is already loaded, or another component is already loading it, or the script tag exists, do nothing.
        if (isLoaded || isScriptLoading || document.getElementById(SCRIPT_ID)) {
            if (window.google && window.google.maps && !isLoaded) {
                setIsLoaded(true); // Sync state if script was loaded by another instance
            }
            return;
        }

        const apiKey = process.env.API_KEY;
        if (!apiKey) {
            console.error("Google Maps API Key is missing. Please set the API_KEY environment variable.");
            return;
        }

        isScriptLoading = true;
        const script = document.createElement('script');
        script.id = SCRIPT_ID;
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
        script.async = true;
        script.defer = true;

        const onScriptLoad = () => {
            setIsLoaded(true);
            isScriptLoading = false;
            script.removeEventListener('load', onScriptLoad);
        };

        const onScriptError = (error: Event | string) => {
            console.error('Google Maps script could not be loaded.', error);
            isScriptLoading = false;
            // Clean up the failed script tag
            document.head.removeChild(script);
        };
        
        script.addEventListener('load', onScriptLoad);
        script.addEventListener('error', onScriptError);

        document.head.appendChild(script);

        // Cleanup function
        return () => {
            script.removeEventListener('load', onScriptLoad);
            script.removeEventListener('error', onScriptError);
        };
    }, [isLoaded]);

    return isLoaded;
};
