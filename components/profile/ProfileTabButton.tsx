
import React from 'react';
import { Icon } from '../Icons';

interface ProfileTabButtonProps {
  icon: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

export const ProfileTabButton: React.FunctionComponent<ProfileTabButtonProps> = ({ icon, label, isActive, onClick }) => (
    <button onClick={onClick} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold w-full text-left transition-all duration-200 ${isActive ? 'bg-brand-yellow text-black shadow-md' : 'text-black/70 hover:bg-black/[.03]'}`}>
        <Icon name={icon} className="w-5 h-5" />
        <span>{label}</span>
    </button>
);