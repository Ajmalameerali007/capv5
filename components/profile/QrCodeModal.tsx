

import React from 'react';
import Modal from '../Modal';
import Button from '../Button';
import { useApp } from '../../hooks/useAuth';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrCodeModal: React.FunctionComponent<QrCodeModalProps> = ({ isOpen, onClose }) => {
    const { user } = useApp();

    if (!user) {
        return null;
    }

    return (
    <Modal isOpen={isOpen} onClose={onClose}>
        <div className="text-center p-4">
            <h2 className="text-2xl font-bold">Your Pickup QR Code</h2>
            <p className="text-black/70 mt-2 mb-6">Present this at the counter to collect your vehicle.</p>
            <div className="bg-white p-6 inline-block rounded-2xl ring-1 ring-black/10">
                <svg className="w-48 h-48 mx-auto" viewBox="0 0 256 256">
                    <path fill="#000" d="M128,43.2a84.8,84.8,0,1,0,84.8,84.8A84.9,84.9,0,0,0,128,43.2Zm0,153.6a68.8,68.8,0,1,1,68.8-68.8A68.9,68.9,0,0,1,128,196.8Z"/>
                    <path fill="#000" d="M176,112H160V96h16Zm-16,32h16V128H160Zm16,16H160V160h16Zm-16,16h16V176H160Zm-16-16H128V128h16Zm-16-16H96v16h16Zm0,32h16V160H112Zm0-48H96v16h16Zm16,0h16V112H128Zm16-16h16V96H144Zm-16,0V96h16V80H128Zm-16,0V80H96V96h16Zm-16-16h16V64H96Zm0,16H80V96H96Zm16,48h16V144H112Zm-32,0H96v16H80Zm-16-16v16H48V144Zm16-16v16H80V128Zm0-16v16H80V112Z"/>
                    <path fill="#000" d="M80,80H48V48H80ZM64,64H48V48H64Z"/><path d="M112,48h32v32H112Z"/>
                    <rect fill="#000" x="48" y="176" width="32" height="32"/>
                    <path fill="#000" d="M176,48h32v32H176Zm16,16h16V48H192Z"/><path d="M48,112h32v32H48Z"/>
                    <rect fill="#000" x="176" y="176" width="32" height="32"/>
                    <path fill="#000" d="M112,176h32v32H112Z"/>
                </svg>
                <div className="mt-4 text-center">
                    <p className="font-bold text-lg">{user.name}</p>
                    <p className="text-sm text-black/60 font-mono">ID: {user.id.substring(0, 8).toUpperCase()}</p>
                </div>
            </div>
             <div className="mt-8">
                <Button onClick={onClose} variant="primary">Done</Button>
            </div>
        </div>
    </Modal>
)};