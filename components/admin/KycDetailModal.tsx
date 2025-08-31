
import React, { useState, useEffect } from 'react';
import Modal from '../Modal';
import Button from '../Button';
import { useApp } from '../../hooks/useAuth';
import { DocumentType, UserDocument, User } from '../../types';
import { Icon } from '../Icons';

interface KycDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: {
    user: User;
    docType: DocumentType;
    document: UserDocument;
  };
}

const KycDetailModal: React.FunctionComponent<KycDetailModalProps> = ({ isOpen, onClose, item }) => {
  const { adminApproveDocument, adminRejectDocument } = useApp();
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (item.document.file) {
      const url = URL.createObjectURL(item.document.file);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [item.document.file]);

  const handleApprove = () => {
    adminApproveDocument(item.user.id, item.docType);
    onClose();
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) return;
    adminRejectDocument(item.user.id, item.docType, rejectionReason);
    onClose();
  };
  
  const handleClose = () => {
      setIsRejecting(false);
      setRejectionReason('');
      onClose();
  }

  const docTypeLabels: Record<DocumentType, string> = {
    emiratesId: "Emirates ID",
    drivingLicense: "Driving License",
    faceVerification: "Face Verification"
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div>
        <h2 className="text-2xl font-bold mb-1">Review Document</h2>
        <p className="text-slate-600 mb-4">
          <span className="font-semibold">{item.user.name}</span> - {docTypeLabels[item.docType]}
        </p>

        {item.document.aiVerificationResult && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-sm text-blue-800 flex items-center gap-2">
              <Icon name="sparkles" className="w-5 h-5" />
              AI Suggestion
            </h4>
            <p className={`font-bold text-lg my-1 ${item.document.aiVerificationResult.isVerified ? 'text-green-600' : 'text-red-600'}`}>
              {item.document.aiVerificationResult.isVerified ? 'Approve' : 'Reject'}
            </p>
            <p className="text-xs text-slate-700">{item.document.aiVerificationResult.reason}</p>
          </div>
        )}

        <div className="bg-slate-100 p-4 rounded-lg border border-slate-200">
          {imageUrl ? (
            <img src={imageUrl} alt="Document for review" className="w-full h-auto max-h-80 object-contain rounded" />
          ) : (
            <div className="text-center py-10">No image submitted</div>
          )}
        </div>

        {isRejecting ? (
            <div className="mt-6">
                <label htmlFor="rejectionReason" className="block text-sm font-medium text-slate-700">Reason for Rejection</label>
                <textarea
                    id="rejectionReason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow"
                    placeholder="e.g., Image is blurry, ID is expired..."
                />
                 <div className="mt-4 flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsRejecting(false)}>Cancel</Button>
                    <Button variant="dark" onClick={handleReject} disabled={!rejectionReason.trim()}>Confirm Rejection</Button>
                 </div>
            </div>
        ) : (
            <div className="mt-6 flex justify-end space-x-4">
                <Button variant="dark" onClick={() => setIsRejecting(true)}>
                    <Icon name="x-mark" className="w-4 h-4 mr-2" />
                    Reject
                </Button>
                <Button variant="primary" onClick={handleApprove}>
                    <Icon name="check" className="w-4 h-4 mr-2" />
                    Approve
                </Button>
            </div>
        )}

      </div>
    </Modal>
  );
};

export default KycDetailModal;
