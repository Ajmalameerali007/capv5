import React, { useContext } from 'react';
import { NotificationContext } from '../contexts/NotificationContext';
import { Icon } from './Icons';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationComponent: React.FunctionComponent = () => {
    // We need to access the internal notification state, not just the function
    const context = useContext(NotificationContext) as any;
    if (!context || !context.notification) {
        return null;
    }

    const { message, type } = context.notification;
    
    const isSuccess = type === 'success';
    const bgColor = isSuccess ? 'bg-green-600' : 'bg-red-600';
    const iconName = isSuccess ? 'check' : 'shield-exclamation';

    // FIX: The component was truncated. Completing it with framer-motion for animations.
    return (
        <div className="fixed bottom-24 md:bottom-10 right-4 md:right-10 z-[200]">
            <AnimatePresence>
                {context.notification && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className={`flex items-center gap-4 py-3 px-5 rounded-xl text-white shadow-lg ${bgColor}`}
                        role="alert"
                    >
                        <Icon name={iconName} className="w-6 h-6" />
                        <p className="font-semibold text-sm">{message}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// FIX: Add default export for the component.
export default NotificationComponent;
