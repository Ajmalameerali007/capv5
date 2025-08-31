import React, { createContext, useState, useCallback } from 'react';
import { Notification, NotificationType, NotificationContextType } from '../types';

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FunctionComponent<{ children: React.ReactNode }> = ({ children }) => {
    const [notification, setNotification] = useState<Notification | null>(null);

    const showNotification = useCallback((message: string, type: NotificationType) => {
        setNotification({ message, type });
        setTimeout(() => {
            setNotification(null);
        }, 3000);
    }, []);
    
    // We pass down the internal notification state as well for the Notification component to consume
    const value = { showNotification, notification };

    return (
        <NotificationContext.Provider value={value as any}>
            {children}
        </NotificationContext.Provider>
    );
};