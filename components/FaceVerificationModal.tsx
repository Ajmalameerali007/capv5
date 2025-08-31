import React, { useState, useRef, useCallback, useEffect } from 'react';
import Modal from './Modal';
import Button from './Button';
import { Icon } from './Icons';
import { useApp } from '../hooks/useAuth';
import { useNotification } from '../hooks/useNotification';

interface FaceVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FaceVerificationModal: React.FunctionComponent<FaceVerificationModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'idle' | 'streaming' | 'captured' | 'submitting' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const { updateFaceVerification } = useApp();
  const { showNotification } = useNotification();

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setStep('streaming');
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        throw new Error('Camera access is not supported by your browser.');
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setErrorMsg('Could not access camera. Please check permissions and try again.');
      setStep('error');
    }
  }, [stopCamera]);


  useEffect(() => {
    if (isOpen) {
      setStep('idle');
      setCapturedImage(null);
      setErrorMsg('');
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, stopCamera]);


  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        setStep('captured');
        stopCamera();
      }
    }
  };
  
  const handleSubmit = async () => {
      if (!capturedImage) return;
      setStep('submitting');
      try {
          updateFaceVerification(capturedImage);
          showNotification('Verification submitted successfully!', 'success');
          onClose();
      } catch (err: any) {
          setErrorMsg(err.message || "An unexpected error occurred during submission.");
          setStep('error');
      }
  }

  const handleRetake = () => {
      setCapturedImage(null);
      startCamera();
  }

  const renderContent = () => {
    switch (step) {
      case 'idle':
        return (
          <div className="text-center">
            <h3 className="text-xl font-bold">Liveness Check</h3>
            <p className="text-black/70 mt-2 mb-6">Please position your face in the center of the frame.</p>
            <Button onClick={startCamera} size="lg">Start Camera</Button>
          </div>
        );

      case 'streaming':
        return (
          <div className="text-center">
            <div className="relative w-full aspect-square rounded-full overflow-hidden border-4 border-brand-yellow mx-auto max-w-sm">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]"></video>
            </div>
            <p className="text-black/70 my-4">Ensure your face is well-lit and clearly visible.</p>
            <Button onClick={handleCapture} size="lg">Capture Photo</Button>
          </div>
        );

      case 'captured':
        return (
          <div className="text-center">
              <h3 className="text-xl font-bold">Preview</h3>
              <img src={capturedImage!} alt="Captured face" className="w-full aspect-square rounded-full object-cover border-4 border-black/10 mx-auto max-w-sm mt-4" />
              <div className="flex justify-center gap-4 mt-6">
                <Button variant="outline" onClick={handleRetake}>Retake</Button>
                <Button onClick={handleSubmit}>Submit</Button>
              </div>
          </div>
        );

      case 'submitting':
        return (
          <div className="flex flex-col items-center justify-center h-48">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-yellow"></div>
             <p className="mt-4 text-black/70">Submitting for verification...</p>
          </div>
        )
        
      case 'error':
        return (
            <div className="text-center">
                <Icon name="shield-exclamation" className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-red-600">An Error Occurred</h3>
                <p className="text-black/70 my-4">{errorMsg}</p>
                <Button onClick={onClose}>Close</Button>
            </div>
        )
    }
  };


  return (
    <Modal isOpen={isOpen} onClose={onClose}>
        <div className="flex flex-col">
            <canvas ref={canvasRef} className="hidden"></canvas>
            {renderContent()}
        </div>
    </Modal>
  );
};

export default FaceVerificationModal;