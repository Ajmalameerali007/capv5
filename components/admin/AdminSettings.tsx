
import React, { useState, useEffect } from 'react';
import { useApp } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { AppSettings } from '../../types';
import Button from '../Button';
import { Icon } from '../Icons';

const AdminSettings: React.FunctionComponent = () => {
    const { settings, updateSettings } = useApp();
    const { showNotification } = useNotification();
    const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
    
    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        const isCheckbox = type === 'checkbox';
        if (isCheckbox) {
            const { checked } = e.target as HTMLInputElement;
            setLocalSettings(prev => ({ ...prev, [name]: checked }));
        } else if (type === 'number') {
            setLocalSettings(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
        } else {
            setLocalSettings(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSave = () => {
        updateSettings(localSettings);
        showNotification('Settings saved successfully!', 'success');
    };

    const isDirty = JSON.stringify(settings) !== JSON.stringify(localSettings);

    const SettingsCard = ({ title, icon, children }: {title: string, icon: string, children: React.ReactNode}) => (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3 mb-4">
                <Icon name={icon} className="w-6 h-6 text-slate-500" />
                <span>{title}</span>
            </h2>
            <div className="space-y-4">
                {children}
            </div>
        </div>
    );
    
    const Input = ({label, ...props}: React.InputHTMLAttributes<HTMLInputElement> & {label: string}) => (
        <div>
            <label className="block text-sm font-medium text-slate-700">{label}</label>
            <input {...props} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow" />
        </div>
    );
    
    const Textarea = ({label, ...props}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {label: string}) => (
        <div>
            <label className="block text-sm font-medium text-slate-700">{label}</label>
            <textarea {...props} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow" />
        </div>
    );

    return (
        <div className="flex-1 flex flex-col">
            <div className="flex-1 space-y-6 pb-24">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">App Settings</h1>

                <SettingsCard title="General Configuration" icon="wrench">
                    <Input label="Application Name" name="appName" value={localSettings.appName} onChange={handleChange} />
                    <Input label="Contact Email" name="contactEmail" type="email" value={localSettings.contactEmail} onChange={handleChange} />
                     <div className="flex items-center justify-between pt-2">
                        <span className="block text-sm font-medium text-slate-700">Maintenance Mode</span>
                        <label htmlFor="maintenance-toggle" className="flex items-center cursor-pointer">
                            <div className="relative">
                                <input type="checkbox" id="maintenance-toggle" name="maintenanceMode" checked={localSettings.maintenanceMode} onChange={handleChange} className="sr-only" />
                                <div className="block bg-slate-200 w-14 h-8 rounded-full"></div>
                                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform shadow-md ${localSettings.maintenanceMode ? 'translate-x-6 bg-brand-yellow' : ''}`}></div>
                            </div>
                        </label>
                    </div>
                </SettingsCard>

                <SettingsCard title="Pricing Rules" icon="star">
                    <Input label="Base Price Modifier (%)" name="basePriceModifier" type="number" value={localSettings.basePriceModifier} onChange={handleChange} />
                    <Input label="Weekend Surcharge (%)" name="weekendSurcharge" type="number" value={localSettings.weekendSurcharge} onChange={handleChange} />
                </SettingsCard>
                
                <SettingsCard title="Policy Management" icon="file-text">
                    <Textarea label="Privacy Policy (HTML/Markdown supported)" name="privacyPolicy" value={localSettings.privacyPolicy} onChange={handleChange} rows={20} />
                    <Textarea label="Terms of Service (HTML/Markdown supported)" name="termsOfService" value={localSettings.termsOfService} onChange={handleChange} rows={20} />
                </SettingsCard>
            </div>
             <div className="sticky bottom-0 bg-white/80 backdrop-blur-sm border-t border-slate-200/70 py-3 px-6 -mx-4 sm:-mx-6 lg:-mx-8">
                <div className="flex justify-end">
                    <Button variant="primary" onClick={handleSave} disabled={!isDirty} size="lg">
                        <Icon name="check" className="w-5 h-5 mr-2" />
                        {isDirty ? 'Save Changes' : 'All Changes Saved'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default AdminSettings;
