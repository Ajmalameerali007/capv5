
import React, { useRef } from 'react';
import { Icon } from '../Icons';
import { DocumentStatus, UserDocument } from '../../types';
import Button from '../Button';

interface DocumentUploadCardProps {
  title: string;
  doc: UserDocument;
  onFileSelect: (file: File) => void;
  icon: string;
  expiry?: string;
}

const statusColors: Record<DocumentStatus, string> = {
  [DocumentStatus.NotSubmitted]: 'bg-gray-200 text-gray-800',
  [DocumentStatus.Pending]: 'bg-yellow-200 text-yellow-800',
  [DocumentStatus.Verified]: 'bg-green-200 text-green-800',
  [DocumentStatus.Rejected]: 'bg-red-200 text-red-800',
};

export const DocumentUploadCard: React.FunctionComponent<DocumentUploadCardProps> = ({ title, doc, onFileSelect, icon, expiry }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileSelect(event.target.files[0]);
    }
  };

  return (
    <div className="bg-gray-50/80 p-4 rounded-xl border border-black/[.05] flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Icon name={icon} className="w-6 h-6 text-black/60" />
        <div>
          <h4 className="font-semibold text-black">{title}</h4>
          <div className="flex items-center gap-2 mt-1">
            <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[doc.status]}`}>
              {doc.status}
            </div>
            {expiry && <p className="text-xs text-black/60">Expires: {expiry}</p>}
          </div>
          {doc.status === DocumentStatus.Rejected && doc.rejectionReason && (
              <p className="text-xs text-red-600 mt-1.5 max-w-xs">{doc.rejectionReason}</p>
          )}
        </div>
      </div>
      <input type="file" ref={inputRef} onChange={handleFileChange} className="hidden" accept="image/*,.pdf"/>
      <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
        {doc.status === DocumentStatus.Verified ? 'Renew' : 'Upload'}
      </Button>
    </div>
  );
}