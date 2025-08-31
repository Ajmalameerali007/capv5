import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { useApp } from '../hooks/useAuth';
import { useNotification } from '../hooks/useNotification';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EditProfileModal: React.FunctionComponent<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, updateProfile, changePassword } = useApp();
  const { showNotification } = useNotification();
  
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await updateProfile(name);
      showNotification('Profile updated successfully!', 'success');
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (newPassword !== confirmPassword) {
      setError("New passwords don't match.");
      setLoading(false);
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      await changePassword(currentPassword, newPassword);
      showNotification('Password changed successfully!', 'success');
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div>
        <h2 className="text-2xl font-bold text-center mb-6">Edit Profile</h2>

        <form onSubmit={handleSaveDetails} className="space-y-4">
           <h3 className="font-semibold text-black">Personal Details</h3>
            <div>
              <label htmlFor="edit-name" className="block text-sm font-medium text-black/70">Full Name</label>
              <input 
                type="text" 
                id="edit-name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="mt-1 block w-full px-3 py-2 bg-white border border-black/10 rounded-lg text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
                required 
              />
            </div>
            <div className="pt-2 flex justify-end">
                <Button type="submit" size="md" disabled={loading || name === user?.name}>
                    {loading ? 'Saving...' : 'Save Details'}
                </Button>
            </div>
        </form>

        {user?.provider === 'email' && (
          <form onSubmit={handleChangePassword} className="space-y-4 pt-6 mt-6 border-t border-black/10">
              <h3 className="font-semibold text-black">Change Password</h3>
              <div>
                <label className="block text-sm font-medium text-black/70">Current Password</label>
                <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-black/10 rounded-lg text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow" required />
              </div>
               <div>
                <label className="block text-sm font-medium text-black/70">New Password</label>
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-black/10 rounded-lg text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow" required />
              </div>
               <div>
                <label className="block text-sm font-medium text-black/70">Confirm New Password</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-black/10 rounded-lg text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow" required />
              </div>

              {error && <p className="text-xs text-red-600 text-center">{error}</p>}
              
              <div className="pt-2 flex justify-end">
                  <Button type="submit" size="md" disabled={loading}>
                       {loading ? 'Saving...' : 'Change Password'}
                  </Button>
              </div>
          </form>
        )}
        
      </div>
    </Modal>
  );
};

export default EditProfileModal;