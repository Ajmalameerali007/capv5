
import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import Button from './Button';
import { useApp } from '../hooks/useAuth';
import { View } from '../types';
import { useNotification } from '../hooks/useNotification';

declare const google: any;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: View) => void;
}

const AuthModal: React.FunctionComponent<AuthModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [isSigningIn, setIsSigningIn] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp, signInWithGoogle } = useApp();
  const { showNotification } = useNotification();
  
  const googleClientId = '920475484591-8rv43ug238829hla1vlh531qnsbe7etk.apps.googleusercontent.com';

  useEffect(() => {
    if (isOpen) {
      const handleGoogleSignIn = async (res: any) => {
        setLoading(true);
        setError('');
        try {
          const user = await signInWithGoogle(res.credential);
          if (user) {
            onClose();
            showNotification(`Welcome, ${user.name}!`, 'success');
          } else {
            throw new Error("Could not sign in with Google.");
          }
        } catch (err: any) {
          setError(err.message || 'An unexpected error occurred during Google Sign-In.');
        } finally {
          setLoading(false);
        }
      };
      
      try {
        if (typeof google !== 'undefined' && googleClientId) {
            google.accounts.id.initialize({
              client_id: googleClientId,
              callback: handleGoogleSignIn,
            });
      
            const signInButton = document.getElementById('google-signin-button');
            if(signInButton) {
                signInButton.innerHTML = '';
                google.accounts.id.renderButton(
                  signInButton,
                  { theme: 'outline', size: 'large', type: 'standard', shape: 'pill', width: '320' }
                );
            }
        }
      } catch (e) {
          console.error("Google Sign-In initialization error", e);
      }
    }
  }, [isOpen, signInWithGoogle, onClose, googleClientId, showNotification]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let result;
      if (isSigningIn) {
        result = await signIn(email, password);
        if (!result) throw new Error("Invalid email or password.");
        showNotification(`Welcome back, ${result.name.split(' ')[0]}!`, 'success');
      } else {
        if (!name) throw new Error("Name is required.");
        if (password.length < 6) throw new Error("Password must be at least 6 characters long.");
        result = await signUp(name, email, password);
        if (!result) throw new Error("An account with this email already exists.");
        showNotification(`Welcome, ${result.name}! Your account has been created.`, 'success');
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSigningIn(!isSigningIn);
    setError('');
    setEmail('');
    setPassword('');
    setName('');
  }

  const handleAdminLoginClick = () => {
    onNavigate('admin-login');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div>
        <h2 className="text-2xl font-bold text-center mb-2">
          {isSigningIn ? 'Welcome Back' : 'Create an Account'}
        </h2>
        <p className="text-center text-slate-600 mb-6">
          {isSigningIn ? "Sign in to continue." : "To book your first car."}
        </p>
        
        <div className="flex justify-center mb-4" id="google-signin-button"></div>
        
        <div className="flex items-center my-4">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-slate-400 text-sm">OR</span>
            <div className="flex-grow border-t border-slate-200"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isSigningIn && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
              <input 
                type="text" 
                id="name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
                required 
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
            <input 
              type="email" 
              id="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
            <input 
              type="password" 
              id="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
              required 
            />
          </div>
          
          {error && <p className="text-xs text-red-600 text-center">{error}</p>}

          <div className="pt-4">
            <Button type="submit" className="w-full" disabled={loading} size="lg">
              {loading ? 'Processing...' : (isSigningIn ? 'Sign In' : 'Sign Up')}
            </Button>
          </div>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          {isSigningIn ? "Don't have an account?" : "Already have an account?"}
          <button onClick={toggleMode} className="font-semibold text-brand-yellow hover:opacity-80 ml-1">
            {isSigningIn ? 'Sign Up' : 'Sign In'}
          </button>
        </p>

        <div className="text-center mt-4 pt-4 border-t border-slate-200">
            <button onClick={handleAdminLoginClick} className="text-xs text-slate-500 hover:text-slate-800 transition-colors font-semibold">
                Are you an employee? Log in here.
            </button>
        </div>

      </div>
    </Modal>
  );
};

export default AuthModal;