import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { adminLogin, shopLogin, shopRegister } from '../services/api';
import RealClock from '../components/RealClock';

const CLOCK_BRANDS = ['Solar', 'Solace', 'Sage', 'Sage Plastic', 'Jupiter', 'Wellgain'];

const BRAND_BADGES = {
  'Solar': { bg: '#fffbeb', border: '#fde68a', text: '#b45309', shadow: 'rgba(245, 158, 11, 0.15)' },
  'Solace': { bg: '#fff1f2', border: '#fecdd3', text: '#be123c', shadow: 'rgba(244, 63, 94, 0.15)' },
  'Sage': { bg: '#ecfdf5', border: '#a7f3d0', text: '#047857', shadow: 'rgba(16, 185, 129, 0.15)' },
  'Sage Plastic': { bg: '#f0f9ff', border: '#bae6fd', text: '#0369a1', shadow: 'rgba(6, 182, 212, 0.15)' },
  'Jupiter': { bg: '#f5f3ff', border: '#ddd6fe', text: '#6d28d9', shadow: 'rgba(139, 92, 246, 0.15)' },
  'Wellgain': { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8', shadow: 'rgba(59, 130, 246, 0.15)' }
};

export default function LoginPage() {
  const [tab, setTab] = useState('shop'); // 'shop' | 'admin' | 'register'
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let res;
      if (tab === 'admin') {
        res = await adminLogin({ username: form.username, password: form.password });
        login(res.data.token, res.data.user);
        toast.success(`Welcome back, ${res.data.user.username}!`);
        navigate('/admin');
      } else if (tab === 'shop') {
        res = await shopLogin({ shop_name: form.shop_name, password: form.password });
        login(res.data.token, res.data.user);
        toast.success(`Welcome, ${res.data.user.shop_name}!`);
        navigate('/shop');
      } else {
        await shopRegister({ shop_name: form.shop_name, owner_name: form.owner_name, password: form.password, shop_location: form.shop_location, phone: form.phone });
        toast.success('Shop registered! You can now login.');
        setTab('shop');
        setForm({});
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative', overflow: 'hidden' }}>

      <motion.div initial={{ opacity:0, y:40 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6, type: 'spring', damping: 25 }}
        style={{ width:'100%', maxWidth:'490px', position: 'relative', zIndex: 1 }}>

        {/* Logo / Header */}
        <div style={{ textAlign:'center', marginBottom:'32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <RealClock size={130} showDigital={true} />
          </div>
          <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'36px', fontWeight:'800', letterSpacing:'-0.5px', color:'#0f172a' }}>
            <span className="gradient-text">Sairaj</span> Enterprises
          </h1>
          <p style={{ color:'#475569', marginTop:'8px', fontSize:'15px', fontWeight: 600, letterSpacing:'0.2px' }}>Wall Clock Distributor</p>
          
          {/* Rich Colorful Brand Pills */}
          <div style={{ display:'flex', gap:'8px', justifyContent:'center', marginTop:'18px', flexWrap:'wrap' }}>
            {CLOCK_BRANDS.map(b => {
              const badge = BRAND_BADGES[b] || { bg: '#f8fafc', border: '#e2e8f0', text: '#0f172a', shadow: 'rgba(0,0,0,0.05)' };
              return (
                <motion.span 
                  key={b} 
                  whileHover={{ scale: 1.08, y: -2 }}
                  style={{ 
                    background: badge.bg, 
                    border: `1.5px solid ${badge.border}`, 
                    borderRadius: '20px', 
                    padding: '6px 14px', 
                    fontSize: '12px', 
                    color: badge.text, 
                    fontWeight: 700,
                    boxShadow: `0 4px 12px ${badge.shadow}`,
                    cursor: 'default',
                    letterSpacing: '0.3px'
                  }}
                >
                  {b}
                </motion.span>
              );
            })}
          </div>
        </div>

        {/* Card */}
        <div className="glass-card-premium" style={{ padding:'32px' }}>
          <div style={{ marginBottom:'24px', textAlign:'center' }}>
            <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'22px', fontWeight:700, margin:0 }}>
              {tab === 'shop' ? '🏪 Shop Owner Login' : tab === 'admin' ? '🔑 Administrator Login' : '📝 Register New Shop'}
            </h2>
            <p style={{ fontSize:'12px', color:'var(--text-muted)', marginTop:'4px' }}>
              {tab === 'shop' ? 'Enter your shop details to access your dashboard' : tab === 'admin' ? 'Administrative access and management portal' : 'Fill details below to register your shop'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.form key={tab} initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-15 }}
              transition={{ duration:0.25, ease: 'easeOut' }} onSubmit={submit}>

              {tab === 'admin' && (<>
                <div style={{ marginBottom:'16px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Username</label>
                  <input name="username" value={form.username||''} onChange={handle} className="input-field" required />
                </div>
                <div style={{ marginBottom:'24px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Password</label>
                  <input name="password" type="password" value={form.password||''} onChange={handle} className="input-field" required />
                </div>
              </>)}

              {tab === 'shop' && (<>
                <div style={{ marginBottom:'16px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Shop or Owner Name</label>
                  <input name="shop_name" value={form.shop_name||''} onChange={handle} className="input-field" required />
                </div>
                <div style={{ marginBottom:'24px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Password</label>
                  <input name="password" type="password" value={form.password||''} onChange={handle} className="input-field" required />
                </div>
              </>)}

              {tab === 'register' && (<>
                <div style={{ marginBottom:'14px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Owner Name *</label>
                  <input name="owner_name" value={form.owner_name||''} onChange={handle} className="input-field" required />
                </div>
                <div style={{ marginBottom:'14px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Shop Name *</label>
                  <input name="shop_name" value={form.shop_name||''} onChange={handle} className="input-field" required />
                </div>
                <div style={{ marginBottom:'14px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Password *</label>
                  <input name="password" type="password" value={form.password||''} onChange={handle} className="input-field" required />
                </div>
                <div style={{ marginBottom:'14px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Location</label>
                  <input name="shop_location" value={form.shop_location||''} onChange={handle} className="input-field" />
                </div>
                <div style={{ marginBottom:'24px' }}>
                  <label style={{ display:'block', fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px', fontWeight:500 }}>Phone</label>
                  <input name="phone" value={form.phone||''} onChange={handle} className="input-field" />
                </div>
              </>)}

              <motion.button type="submit" className="btn-primary" disabled={loading} whileTap={{ scale:0.97 }}
                style={{ width:'100%', padding:'15px', fontSize:'16px', position:'relative' }}>
                {loading ? <span className="spinner" style={{ width:'20px', height:'20px', borderWidth:'2px', margin:'0 auto', display:'block' }} /> :
                  tab === 'register' ? '📝 Register Shop' : tab === 'admin' ? '🔑 Admin Login' : '🏪 Shop Login'}
              </motion.button>

              {/* Bottom Navigation Buttons */}
              <div style={{ display:'flex', gap:'10px', marginTop:'24px', paddingTop:'20px', borderTop:'1px solid var(--glass-border)' }}>
                {tab !== 'shop' && (
                  <button 
                    type="button" 
                    onClick={() => { setTab('shop'); setForm({}); }} 
                    className="btn-outline" 
                    style={{ flex:1, padding:'10px 12px', fontSize:'13px', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}
                  >
                    🏪 Shop Login
                  </button>
                )}
                {tab !== 'admin' && (
                  <button 
                    type="button" 
                    onClick={() => { setTab('admin'); setForm({}); }} 
                    className="btn-outline" 
                    style={{ flex:1, padding:'10px 12px', fontSize:'13px', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}
                  >
                    🔑 Admin Login
                  </button>
                )}
                {tab === 'admin' && (
                  <button 
                    type="button" 
                    onClick={() => { setTab('register'); setForm({}); }} 
                    className="btn-outline" 
                    style={{ flex:1, padding:'10px 12px', fontSize:'13px', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}
                  >
                    📝 Register Shop
                  </button>
                )}
              </div>
            </motion.form>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
