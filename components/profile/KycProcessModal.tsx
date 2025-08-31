
import React, { useState, useRef, useEffect, useCallback } from 'react';
import Modal from '../Modal';
import Button from '../Button';
import { Icon } from '../Icons';
import { useApp } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';

interface KycProcessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Uploader: React.FC<{
    label: string;
    file: File | null;
    onFileChange: (file: File) => void;
}> = ({ label, file, onFileChange }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            onFileChange(e.target.files[0]);
        }
    };
    return (
        <div className="border border-slate-200 p-3 rounded-lg flex items-center justify-between bg-white">
            <div>
                <p className="font-semibold text-sm">{label}</p>
                <p className="text-xs text-slate-500">{file ? file.name : 'Not uploaded'}</p>
            </div>
            <input type="file" ref={inputRef} className="hidden" onChange={handleFileChange} accept="image/*,.pdf" />
            <Button variant={file ? 'dark' : 'outline'} size="sm" onClick={() => inputRef.current?.click()}>
                {file ? 'Change' : 'Upload'}
            </Button>
        </div>
    );
};

const KycProcessModal: React.FunctionComponent<KycProcessModalProps> = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1);
    const { updateDocument, updateFaceVerification } = useApp();
    const { showNotification } = useNotification();
    
    // State for files and captures
    const [eidFront, setEidFront] = useState<File | null>(null);
    const [eidBack, setEidBack] = useState<File | null>(null);
    const [dlFront, setDlFront] = useState<File | null>(null);
    const [dlBack, setDlBack] = useState<File | null>(null);
    const [selfie, setSelfie] = useState<string | null>(null);

    const [isCameraOn, setCameraOn] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setCameraOn(false);
    }, []);

    const startCamera = async () => {
        stopCamera();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;
            if (videoRef.current) videoRef.current.srcObject = stream;
            setCameraOn(true);
        } catch (e) {
            showNotification('Camera access denied. Please enable it in your browser settings.', 'error');
        }
    };

    const captureSelfie = () => {
        const video = videoRef.current;
        if (video) {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
            setSelfie(canvas.toDataURL('image/jpeg'));
            stopCamera();
        }
    };
    
    useEffect(() => {
        return () => stopCamera(); // Cleanup on unmount
    }, [stopCamera]);
    
    const handleSubmit = () => {
        if(eidFront) updateDocument('emiratesId', eidFront);
        if(dlFront) updateDocument('drivingLicense', dlFront);
        if(selfie) updateFaceVerification(selfie);
        showNotification('Documents submitted for verification.', 'success');
        onClose();
    };
    
    const steps = [
        { title: 'Emirates ID', fields: ['eidFront', 'eidBack'], isComplete: eidFront && eidBack },
        { title: 'Driving License', fields: ['dlFront', 'dlBack'], isComplete: dlFront && dlBack },
        { title: 'Face Verification', fields: ['selfie'], isComplete: !!selfie },
    ];
    
    const renderStepContent = () => {
        switch (step) {
            case 1: return (
                <div className="space-y-3">
                    <Uploader label="Emirates ID (Front)" file={eidFront} onFileChange={setEidFront} />
                    <Uploader label="Emirates ID (Back)" file={eidBack} onFileChange={setEidBack} />
                </div>
            );
            case 2: return (
                 <div className="space-y-3">
                    <Uploader label="License (Front)" file={dlFront} onFileChange={setDlFront} />
                    <Uploader label="License (Back)" file={dlBack} onFileChange={setDlBack} />
                </div>
            );
            case 3: return (
                <div>
                    {!selfie && !isCameraOn && (
                        <div className="text-center p-6 border-2 border-dashed rounded-lg">
                            <Icon name="camera" className="w-12 h-12 mx-auto text-slate-400"/>
                            <p className="text-slate-500 my-2">Live selfie for verification.</p>
                            <Button onClick={startCamera}>Start Camera</Button>
                        </div>
                    )}
                    {isCameraOn && (
                        <div className="text-center">
                            <video ref={videoRef} autoPlay playsInline muted className="w-full h-auto rounded-lg transform scale-x-[-1]"></video>
                            <Button onClick={captureSelfie} className="mt-4">Capture</Button>
                        </div>
                    )}
                    {selfie && (
                        <div className="text-center">
                            <img src={selfie} alt="selfie preview" className="w-48 h-48 rounded-full object-cover mx-auto" />
                            <Button variant="outline" size="sm" onClick={() => { setSelfie(null); startCamera(); }} className="mt-4">Retake</Button>
                        </div>
                    )}
                </div>
            );
            default: return null;
        }
    }
    
    const isStepComplete = steps[step-1]?.isComplete;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div>
                <h2 className="text-2xl font-bold text-center">KYC Verification</h2>
                <div className="flex justify-center my-4">
                    {steps.map((s, i) => (
                        <div key={s.title} className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i + 1 === step ? 'bg-brand-yellow' : 'bg-slate-200'}`}>
                                {i + 1}
                            </div>
                            {i < steps.length - 1 && <div className={`h-0.5 w-16 ${i + 1 < step ? 'bg-brand-yellow' : 'bg-slate-200'}`}></div>}
                        </div>
                    ))}
                </div>
                 <h3 className="text-lg font-semibold text-center mb-4">{steps[step-1].title}</h3>

                <div className="bg-slate-50 p-4 rounded-lg min-h-[12rem]">
                    {renderStepContent()}
                </div>
                
                <div className="mt-6 flex justify-between items-center">
                    <Button variant="outline" onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1}>Back</Button>
                    {step < steps.length ? (
                        <Button onClick={() => setStep(s => s + 1)} disabled={!isStepComplete}>Next</Button>
                    ) : (
                        <Button onClick={handleSubmit} disabled={!isStepComplete}>Submit Verification</Button>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default KycProcessModal;