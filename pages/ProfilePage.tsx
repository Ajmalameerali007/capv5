
import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../hooks/useAuth';
import { View, OverallVerificationStatus } from '../types';
import Button from '../components/Button';
import KycProcessModal from '../components/profile/KycProcessModal';
import { Icon } from '../components/Icons';

const ProfilePage: React.FunctionComponent<{ onNavigate: (view: View) => void }> = ({ onNavigate }) => {
  // FIX: Destructure walletBalance and referralCode from the user object, not directly from the context.
  const { user, bookings, finesAndTolls, verificationStatus } = useApp();
  const walletBalance = user?.walletBalance ?? 0;
  const referralCode = user?.referralCode ?? '';

  const [activeTab, setActiveTab] = useState<'dashboard' | 'profile'>('dashboard');
  const [editMode, setEditMode] = useState(false);
  const [isKycModalOpen, setKycModalOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });
  
  const [formData, setFormData] = useState({
    fullName: '', email: '',
  });
  
  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 1600);
  };

  useEffect(() => {
    if (user) {
        setFormData({ fullName: user.name, email: user.email });
    }
  }, [user]);

  const KycStatusWidget: React.FC = () => {
    const statusInfo = {
        [OverallVerificationStatus.Verified]: {
            icon: 'shield-check', color: 'green', title: 'You are Verified!',
            text: 'You can now book any car from our fleet instantly.',
            action: null,
        },
        [OverallVerificationStatus.Pending]: {
            icon: 'clock', color: 'yellow', title: 'Verification in Review',
            text: 'Our team is reviewing your documents. This usually takes 1-2 hours.',
            action: null,
        },
        [OverallVerificationStatus.Unverified]: {
            icon: 'shield-exclamation', color: 'red', title: 'Verification Required',
            text: 'Please complete your verification to start booking cars.',
            action: () => setKycModalOpen(true),
        },
    };
    const currentStatus = statusInfo[verificationStatus];
    const colorClasses = { green: 'bg-green-50 border-green-200 text-green-900', yellow: 'bg-yellow-50 border-yellow-200 text-yellow-900', red: 'bg-red-50 border-red-200 text-red-900' };
    const iconColor = { green: 'text-green-600', yellow: 'text-yellow-600', red: 'text-red-600' };

    return (
        <div className={`p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 ${colorClasses[currentStatus.color]}`}>
            <div className={`p-3 bg-white/50 rounded-full ${iconColor[currentStatus.color]}`}>
                <Icon name={currentStatus.icon} className="w-8 h-8"/>
            </div>
            <div className="flex-1 text-center md:text-left">
                <h3 className="font-bold text-lg">{currentStatus.title}</h3>
                <p className="text-sm opacity-80">{currentStatus.text}</p>
            </div>
            {currentStatus.action && (
                <Button variant='dark' onClick={currentStatus.action} className="flex-shrink-0">Start Verification</Button>
            )}
        </div>
    );
  };
  
  const WalletWidget: React.FC = () => (
    <div className="bg-slate-900 text-white p-6 rounded-2xl">
        <div className="flex justify-between items-center">
            <span className="text-sm opacity-70">Wallet Balance</span>
            <button onClick={() => showToast('Top-up coming soon!')} className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full hover:bg-white/30">Top up</button>
        </div>
        <p className="text-4xl font-bold mt-2">AED {walletBalance.toFixed(2)}</p>
        <div className="mt-4 pt-4 border-t border-white/20 text-sm flex justify-between items-center">
            <span className="opacity-70">Referral Code: <b className="font-mono">{referralCode}</b></span>
            <button onClick={() => { navigator.clipboard.writeText(referralCode); showToast('Code copied!'); }} className="font-semibold opacity-70 hover:opacity-100">Copy</button>
        </div>
    </div>
  );

  return (
    <>
      <style>{`
        .container{max-width:1120px;margin:32px auto;padding:0 20px}
        .hero{background:white;border:1px solid #e5e7eb;border-radius:14px;padding:16px 20px;box-shadow: 0 12px 24px rgba(0,0,0,.06);display:flex;flex-wrap: wrap; align-items:center;justify-content:space-between;gap:16px}
        .hero-left{display:flex;align-items:center;gap:14px}
        .avatar{width:56px;height:56px;border-radius:50%;background:#f3f4f6;display:grid;place-items:center;font-weight:600;color:#9ca3af;overflow:hidden; flex-shrink: 0;}
        .title h1{margin:0;font-size:20px} .title p{margin:2px 0 0;color:#6b7280;font-size:13px}
        .tabs{display:flex;gap:8px}
        .tab{padding:8px 12px;border:1px solid #e5e7eb;border-radius:999px;font-size:13px;cursor:pointer;background:#fff; font-family: 'Poppins', sans-serif; font-weight: 500;}
        .tab.active{background:#111827;color:#fff;border-color:#111827}
        .grid{display:grid;gap:20px;grid-template-columns:repeat(12,1fr);margin-top:20px}
        .card{background:white;border:1px solid #e5e7eb;border-radius:14px;box-shadow: 0 12px 24px rgba(0,0,0,.06);padding:18px}
        .span-12{grid-column:span 12}.span-7{grid-column:span 7}.span-5{grid-column:span 5}
        @media (max-width:980px){.span-7,.span-5{grid-column:span 12}}
        h2{font-size:16px;margin:0 0 14px}
        .field{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
        .field label{font-size:13px;color:#374151}
        .input,select{padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;background:#fff}
        .input[disabled]{background:#f9fafb;color:#9ca3af}
        .list{margin:0;padding:0;list-style:none}
        .list li{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px dashed #e5e7eb}
        .toast{position:fixed;right:20px;bottom:20px;background:#111827;color:#fff;padding:12px 16px;border-radius:12px;box-shadow:0 12px 24px rgba(0,0,0,.06);opacity:0;transform:translateY(8px);transition:all .25s ease; z-index: 1000;}
        .toast.show{opacity:1;transform:translateY(0)}
      `}</style>
      <div className="container">
        <header className="hero">
          <div className="hero-left">
            <div className="avatar">{user?.picture ? <img src={user.picture} alt="avatar" style={{width: '100%', height: '100%', objectFit: 'cover'}}/> : user?.name.charAt(0).toUpperCase()}</div>
            <div className="title">
              <h1>{user?.name || 'Capital Cars'}</h1><p>Profile & Dashboard</p>
            </div>
          </div>
          <div style={{display:'flex', gap:'12px', alignItems:'center', flexWrap: 'wrap'}}>
            <div className="tabs">
              <button className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
              <button className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>Profile</button>
            </div>
            <Button variant="primary" onClick={() => showToast('Changes Saved!')}>Save</Button>
          </div>
        </header>

        <div id="dashboardView" style={{display: activeTab === 'dashboard' ? 'block' : 'none'}}>
            <div className="grid">
                 <div className="span-12">
                    <KycStatusWidget />
                 </div>
                 <section className="card span-7">
                    <h2>Bookings</h2>
                    {bookings.length === 0 ? <div className="text-sm text-slate-500">No bookings yet.</div> :
                        <table style={{width:'100%', borderCollapse:'collapse'}}>
                        <thead><tr style={{textAlign:'left', borderBottom:'1px solid #e5e7eb'}}>
                            <th className="py-2 text-xs font-semibold text-slate-500">Car</th><th className="py-2 text-xs font-semibold text-slate-500">Dates</th><th className="py-2 text-xs font-semibold text-slate-500">Status</th>
                        </tr></thead>
                        <tbody>
                            {bookings.map(b => (
                                <tr key={b.id}><td className="py-2">{b.car.name}</td><td className="py-2">{new Date(b.startDate).toLocaleDateString()}</td><td className="py-2">{b.status}</td></tr>
                            ))}
                        </tbody>
                        </table>
                    }
                </section>
                <div className="span-5">
                    <WalletWidget />
                </div>
                <section className="card span-12">
                    <h2>Salik / Darb</h2>
                    <ul className="list">
                        {finesAndTolls.length > 0 ? finesAndTolls.map(f => <li key={f.id}><span>{f.description}</span><span>{f.amount}</span></li>) : <li><span className="text-sm text-slate-500">No charges yet.</span></li>}
                    </ul>
                </section>
            </div>
        </div>
        
        <div id="profileView" style={{display: activeTab === 'profile' ? 'block' : 'none'}}>
          <div className="grid">
            <section className="card span-12">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'10px'}}>
                <h2>Personal Details</h2>
                <Button variant="outline" onClick={() => setEditMode(!editMode)}>{editMode ? 'Disable Edit' : 'Enable Edit'}</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="field"><label>Full name</label><input className="input" name="fullName" value={formData.fullName} onChange={e => setFormData(p=>({...p, fullName: e.target.value}))} disabled={!editMode} /></div>
                <div className="field"><label>Email</label><input className="input" name="email" type="email" value={formData.email} onChange={e => setFormData(p=>({...p, email: e.target.value}))} disabled={!editMode} /></div>
              </div>
            </section>
          </div>
        </div>
      </div>
      
      <KycProcessModal isOpen={isKycModalOpen} onClose={() => setKycModalOpen(false)} />
      <div className={`toast ${toast.show ? 'show' : ''}`}>{toast.message}</div>
    </>
  );
};

export default ProfilePage;
