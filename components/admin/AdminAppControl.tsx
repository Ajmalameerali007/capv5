
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { AppSettings, HowItWorksStep } from '../../types';
import Button from '../Button';
import { Icon } from '../Icons';

const AdminAppControl: React.FunctionComponent = () => {
    const { settings, updateSettings } = useApp();
    const { showNotification } = useNotification();
    const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setLocalSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleHowItWorksChange = (index: number, field: keyof HowItWorksStep, value: string) => {
        const newSteps = [...localSettings.howItWorksSteps];
        newSteps[index] = { ...newSteps[index], [field]: value };
        setLocalSettings(prev => ({ ...prev, howItWorksSteps: newSteps }));
    };

    const addHowItWorksStep = () => {
        const newSteps = [...localSettings.howItWorksSteps, { title: '', description: '' }];
        setLocalSettings(prev => ({ ...prev, howItWorksSteps: newSteps }));
    };

    const removeHowItWorksStep = (indexToRemove: number) => {
        const newSteps = localSettings.howItWorksSteps.filter((_, index) => index !== indexToRemove);
        setLocalSettings(prev => ({ ...prev, howItWorksSteps: newSteps }));
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setLocalSettings(prev => ({ ...prev, heroImageUrl: reader.result as string }));
        };
        reader.readAsDataURL(file);
    };
    
    const handleSave = () => {
        updateSettings(localSettings);
        showNotification('App settings updated successfully!', 'success');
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
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">App Control</h1>

                <SettingsCard title="Homepage Hero" icon="home">
                    <Textarea label="Hero Title (HTML allowed)" name="heroTitle" value={localSettings.heroTitle} onChange={handleChange} rows={3}/>
                    <Textarea label="Hero Subtitle" name="heroSubtitle" value={localSettings.heroSubtitle} onChange={handleChange} rows={3}/>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Hero Image</label>
                        <div className="mt-2 flex items-center gap-4">
                            <img src={localSettings.heroImageUrl} alt="Hero preview" className="w-48 h-28 object-cover rounded-md border bg-slate-100" />
                            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                <Icon name="upload" className="w-4 h-4 mr-2" />
                                Change Image
                            </Button>
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                        </div>
                    </div>
                </SettingsCard>

                <SettingsCard title="How It Works Section" icon="wrench">
                    {localSettings.howItWorksSteps.map((step, index) => (
                        <div key={index} className="p-4 rounded-lg border bg-slate-50/50 relative">
                            <h3 className="font-semibold mb-2">Step {index + 1}</h3>
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Input label="Title" value={step.title} onChange={e => handleHowItWorksChange(index, 'title', e.target.value)} />
                                <Input label="Description" value={step.description} onChange={e => handleHowItWorksChange(index, 'description', e.target.value)} />
                            </div>
                            <button
                                type="button"
                                onClick={() => removeHowItWorksStep(index)}
                                className="absolute top-3 right-3 p-1 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-100"
                                aria-label="Remove Step"
                            >
                                <Icon name="trash" className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                    <div className="pt-2">
                        <Button type="button" variant="outline" onClick={addHowItWorksStep}>
                            <Icon name="plus" className="w-4 h-4 mr-2" />
                            Add Step
                        </Button>
                    </div>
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

export default AdminAppControl;
