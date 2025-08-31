import React, { useState } from 'react';
import Modal from '../Modal';
import Button from '../Button';
import { useApp } from '../../hooks/useAuth';
import { Icon } from '../Icons';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AdminAuthModal: React.FunctionComponent<AdminAuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signInAsAdmin } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Pass a dummy username as this modal is likely deprecated in favor of AdminLoginPage
      const result = await signInAsAdmin('', password);
      if (result) {
        onSuccess();
      } else {
        setError("Invalid password.");
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPassword('');
    setError('');
    setLoading(false);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div>
        <h2 className="text-2xl font-bold text-center mb-2">
          Admin Access
        </h2>
        <p className="text-center text-black/70 mb-6">
          Enter the administrator password to continue.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-black/70">Password</label>
            <input 
              type="password" 
              id="admin-password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="mt-1 block w-full px-3 py-2 bg-white border border-black/10 rounded-lg text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
              required
            />
          </div>
          
          {error && <p className="text-xs text-red-600 text-center">{error}</p>}

          <div className="pt-4">
            <Button type="submit" className="w-full" disabled={loading} size="lg">
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default AdminAuthModal;