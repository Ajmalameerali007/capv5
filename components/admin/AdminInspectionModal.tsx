
import React, { useState, useEffect, useRef } from 'react';
import Modal from '../Modal';
import Button from '../Button';
import { useApp } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { VehicleInspection } from '../../types';
import { Icon } from '../Icons';

interface AdminInspectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    inspectionToView: VehicleInspection | null;
}

const initialRemark = { item: '', description: '' };

const AdminInspectionModal: React.FunctionComponent<AdminInspectionModalProps> = ({ isOpen, onClose, inspectionToView }) => {
    const { addInspection, getAllBookings, getCarById } = useApp();
    const { showNotification } = useNotification();

    const [bookingId, setBookingId] = useState('');
    const [type, setType] = useState<'pre-rental' | 'post-rental'>('post-rental');
    const [photos, setPhotos] = useState<string[]>([]);
    const [remarks, setRemarks] = useState([{ ...initialRemark }]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isViewMode = !!inspectionToView;

    useEffect(() => {
        if (inspectionToView) {
            setBookingId(inspectionToView.bookingId);
            setType(inspectionToView.type);
            setPhotos(inspectionToView.photos);
            setRemarks(inspectionToView.remarks.length > 0 ? inspectionToView.remarks : [{ ...initialRemark }]);
        } else {
            // Reset form for creation
            setBookingId('');
            setType('post-rental');
            setPhotos([]);
            setRemarks([{ ...initialRemark }]);
        }
    }, [inspectionToView, isOpen]);

    const handleRemarkChange = (index: number, field: 'item' | 'description', value: string) => {
        const newRemarks = [...remarks];
        newRemarks[index][field] = value;
        setRemarks(newRemarks);
    };

    const addRemarkField = () => setRemarks([...remarks, { ...initialRemark }]);
    const removeRemarkField = (index: number) => setRemarks(remarks.filter((_, i) => i !== index));

    const handleFileSelect = (files: FileList | null) => {
        if (!files) return;
        const imagePromises = Array.from(files).map(file => {
            return new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        });
        Promise.all(imagePromises).then(base64Images => setPhotos(prev => [...prev, ...base64Images]));
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileSelect(e.dataTransfer.files);
    };
    
    const handleRemoveImage = (indexToRemove: number) => {
        setPhotos(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookingId) {
            showNotification('Please select a booking.', 'error');
            return;
        }
        addInspection({
            bookingId,
            type,
            photos,
            remarks: remarks.filter(r => r.item && r.description), // Filter out empty remarks
        });
        showNotification('Inspection report created successfully.', 'success');
        onClose();
    };
    
    const allBookings = getAllBookings();

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div>
                <h2 className="text-2xl font-bold">{isViewMode ? 'Inspection Report' : 'Create Inspection Report'}</h2>
                <p className="text-slate-600 mb-4">{isViewMode ? `Booking ID: ${inspectionToView.bookingId}` : 'Fill out the details below.'}</p>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Booking and Type */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Booking</label>
                            {isViewMode ? (
                                <p className="mt-1 font-semibold">{getCarById(allBookings.find(b=>b.id === bookingId)?.car.id || '')?.name} ({bookingId})</p>
                            ) : (
                                <select value={bookingId} onChange={e => setBookingId(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow">
                                    <option value="" disabled>Select a booking</option>
                                    {allBookings.map(b => <option key={b.id} value={b.id}>{getCarById(b.car.id)?.name} ({b.id})</option>)}
                                </select>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Type</label>
                            {isViewMode ? (
                                <p className="mt-1 font-semibold capitalize">{type.replace('-', ' ')}</p>
                            ) : (
                                <select value={type} onChange={e => setType(e.target.value as any)} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-yellow focus:border-brand-yellow">
                                    <option value="pre-rental">Pre-rental</option>
                                    <option value="post-rental">Post-rental</option>
                                </select>
                            )}
                        </div>
                    </div>

                    {/* Photos */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Photos</label>
                         <div className="mt-2 p-2 bg-slate-50 border rounded-lg min-h-[8rem]">
                            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                                {photos.map((img, index) => (
                                    <div key={index} className="relative group aspect-video">
                                        <a href={img} target="_blank" rel="noopener noreferrer">
                                            <img src={img} alt={`Inspection ${index + 1}`} className="w-full h-full object-cover rounded-md border" />
                                        </a>
                                        {!isViewMode && (
                                            <button type="button" onClick={() => handleRemoveImage(index)} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Remove image">
                                                <Icon name="x-mark" className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            {photos.length === 0 && <div className="text-center py-8 text-slate-500 text-sm">No photos.</div>}
                        </div>
                        {!isViewMode && (
                             <div className={`mt-2 flex justify-center px-6 pt-5 pb-6 border-2 ${isDragging ? 'border-brand-yellow' : 'border-slate-300'} border-dashed rounded-md cursor-pointer`} onClick={() => fileInputRef.current?.click()} onDragOver={e => {e.preventDefault(); setIsDragging(true);}} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}>
                                <div className="space-y-1 text-center">
                                    <Icon name="upload" className="mx-auto h-12 w-12 text-slate-400" />
                                    <p className="text-sm text-slate-600"><span className="font-semibold text-brand-yellow">Upload files</span> or drag and drop</p>
                                    <input ref={fileInputRef} type="file" className="sr-only" multiple accept="image/*" onChange={e => handleFileSelect(e.target.files)} />
                                </div>
                            </div>
                        )}
                    </div>
                    
                    {/* Remarks */}
                    <div>
                         <label className="block text-sm font-medium text-slate-700">Remarks</label>
                         <div className="mt-2 space-y-3">
                            {remarks.map((remark, index) => (
                                <div key={index} className="flex items-start gap-2">
                                    {isViewMode ? (
                                        <div className="flex-1 flex gap-2 p-2 bg-slate-50 rounded-md border">
                                            <p className="font-semibold text-sm w-1/3">{remark.item}:</p>
                                            <p className="text-sm w-2/3">{remark.description}</p>
                                        </div>
                                    ) : (
                                        <>
                                            <input type="text" placeholder="Item (e.g., Bumper)" value={remark.item} onChange={e => handleRemarkChange(index, 'item', e.target.value)} className="flex-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm text-sm" />
                                            <input type="text" placeholder="Description" value={remark.description} onChange={e => handleRemarkChange(index, 'description', e.target.value)} className="flex-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm text-sm" />
                                            <button type="button" onClick={() => removeRemarkField(index)} className="p-2 text-slate-400 hover:text-red-500" aria-label="Remove remark"><Icon name="trash" className="w-5 h-5"/></button>
                                        </>
                                    )}
                                </div>
                            ))}
                         </div>
                         {!isViewMode && (
                             <Button type="button" variant="outline" size="sm" className="mt-3" onClick={addRemarkField}><Icon name="plus" className="w-4 h-4 mr-2"/>Add Remark</Button>
                         )}
                    </div>
                    
                    <div className="pt-4 flex justify-end">
                        {isViewMode ? (
                            <Button type="button" variant="primary" onClick={onClose}>Close</Button>
                        ) : (
                            <Button type="submit" variant="primary">Save Report</Button>
                        )}
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default AdminInspectionModal;
