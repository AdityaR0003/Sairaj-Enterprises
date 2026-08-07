import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getDashboard, shopRegister, deleteShop } from '../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];

function DeleteShopModal({ shop, onClose, onDelete }) {
  const [loading, setLoading] = useState(false);

  const confirmDelete = async () => {
    setLoading(true);
    try {
      await deleteShop(shop.id);
      toast.success(`Shop "${shop.shop_name}" deleted successfully!`);
      onDelete();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete shop');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div initial={{ scale:0.9, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.9, opacity:0 }}
        className="glass-card-premium" onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:'420px', padding:'28px' }}>
        <div style={{ textAlign:'center', marginBottom:'20px' }}>
          <div style={{ width:'56px', height:'56px', borderRadius:'50%', background:'rgba(239, 68, 68, 0.1)', color:'#ef4444', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'28px', margin:'0 auto 14px' }}>
            🗑️
          </div>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'20px', margin:0 }}>Delete Registered Shop?</h2>
          <p style={{ fontSize:'13px', color:'var(--text-muted)', marginTop:'8px' }}>
            Are you sure you want to delete <strong style={{ color:'var(--text)' }}>{shop?.shop_name}</strong> (Owner: {shop?.owner_name})?
          </p>
          <p style={{ fontSize:'12px', color:'var(--danger)', marginTop:'6px', fontWeight:500 }}>
            This action will revoke shop access and login credentials.
          </p>
        </div>
        <div style={{ display:'flex', gap:'10px' }}>
          <button type="button" onClick={onClose} className="btn-outline" style={{ flex:1 }}>Cancel</button>
          <button type="button" onClick={confirmDelete} className="btn-danger" style={{ flex:1 }} disabled={loading}>
            {loading ? 'Deleting...' : 'Yes, Delete Shop'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function RegisterShopModal({ onClose, onSave }) {
  const [form, setForm] = useState({ shop_name:'', password:'', owner_name:'', shop_location:'', phone:'' });
  const [loading, setLoading] = useState(false);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await shopRegister(form);
      toast.success(`Shop "${form.shop_name}" registered successfully!`);
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register shop');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass-card-premium" onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:'460px', padding:'28px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'20px', margin:0 }}>Register New Shop</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'20px' }}>✕</button>
        </div>
        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Shop Name *</label>
            <input name="shop_name" value={form.shop_name} onChange={handle} className="input-field" required />
          </div>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Password *</label>
            <input name="password" type="password" value={form.password} onChange={handle} className="input-field" required />
          </div>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Owner Name *</label>
            <input name="owner_name" value={form.owner_name} onChange={handle} className="input-field" required />
          </div>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Location</label>
            <input name="shop_location" value={form.shop_location} onChange={handle} className="input-field" />
          </div>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Phone</label>
            <input name="phone" value={form.phone} onChange={handle} className="input-field" />
          </div>
          <div style={{ display:'flex', gap:'10px', marginTop:'10px' }}>
            <button type="button" onClick={onClose} className="btn-outline" style={{ flex:1 }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex:1 }} disabled={loading}>
              {loading ? 'Registering...' : 'Register Shop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, delay }) {
  return (
    <motion.div className="glass-card-premium" initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ delay, type:'spring', stiffness:150, damping:20 }}
      whileHover={{ y:-6, borderTopColor: color, boxShadow: `0 20px 40px -15px ${color}44` }}
      style={{ padding:'24px', borderTop: `4px solid ${color}aa`, display:'flex', flexDirection:'column', justifyContent:'space-between', height: '100%' }}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
        <div>
          <p style={{ fontSize:'13px', color:'var(--text-muted)', fontWeight:600, marginBottom:'8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</p>
          <p style={{ fontSize:'36px', fontWeight:800, lineHeight:1, color: 'var(--text)' }}>{value}</p>
          {sub && <p style={{ fontSize:'12px', color:'var(--text-muted)', marginTop:'6px', fontWeight: 500 }}>{sub}</p>}
        </div>
        <motion.div whileHover={{ rotate: 15, scale: 1.1 }}
          style={{ width:'52px', height:'52px', borderRadius:'16px', background:`linear-gradient(135deg, ${color}22, ${color}08)`, border:`1px solid ${color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'24px' }}>
          {icon}
        </motion.div>
      </div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div style={{ background:'var(--secondary)', border:'1px solid var(--glass-border)', borderRadius:'10px', padding:'12px 16px' }}>
      <p style={{ fontSize:'13px', fontWeight:600, marginBottom:'6px', color:'var(--text)' }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ fontSize:'12px', color: p.color }}>Stock: {p.value}</p>)}
    </div>
  );
  return null;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [deletingShop, setDeletingShop] = useState(null);
  const [shopSearch, setShopSearch] = useState('');

  const fetchStats = () => {
    setLoading(true);
    getDashboard()
      .then(res => setStats(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <div style={{ display:'flex', justifyContent:'center', padding:'80px' }}><div className="spinner" /></div>;
  if (!stats) return null;

  const brandStats = stats.brandStats || [];
  const pieData = brandStats.map((b, i) => ({ name: b.name, value: parseInt(b.total_stock) || 0 }));
  const barData = brandStats.map(b => ({ name: b.name, stock: parseInt(b.total_stock) || 0, products: parseInt(b.products) || 0 }));
  const recentOrders = stats.recentOrders || [];

  const filteredShops = (stats.shops || []).filter(s =>
    !shopSearch ||
    (s.shop_name && s.shop_name.toLowerCase().includes(shopSearch.toLowerCase())) ||
    (s.owner_name && s.owner_name.toLowerCase().includes(shopSearch.toLowerCase())) ||
    (s.shop_location && s.shop_location.toLowerCase().includes(shopSearch.toLowerCase()))
  );

  return (
    <div>
      <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} style={{ marginBottom:'28px' }}>
        <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'28px', fontWeight:800 }}>
          <span className="gradient-text">Dashboard</span>
        </h1>
        <p style={{ color:'var(--text-muted)', fontSize:'14px', marginTop:'4px' }}>Welcome back! Here's your business overview.</p>
      </motion.div>

      {/* Stats Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'16px', marginBottom:'28px' }}>
        <StatCard icon="📋" label="Total Orders" value={stats.totalOrders} color="#6366f1" delay={0} />
        <StatCard icon="⏳" label="Pending Orders" value={stats.pendingOrders} sub="Awaiting approval" color="#f59e0b" delay={0.1} />
        <StatCard icon="✅" label="Approved Orders" value={stats.approvedOrders} color="#10b981" delay={0.2} />
        <StatCard icon="🏪" label="Active Shops" value={stats.totalShops} color="#3b82f6" delay={0.3} />
        <StatCard icon="⚠️" label="Low Stock Items" value={stats.lowStockItems} sub="Need restocking" color="#f43f5e" delay={0.4} />
      </div>

      {/* Charts */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(380px, 1fr))', gap:'20px', marginBottom:'28px' }}>
        <motion.div className="glass-card-premium" initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.3 }} style={{ padding:'24px' }}>
          <h2 style={{ fontSize:'16px', fontWeight:700, marginBottom:'20px' }}>📊 Brand-wise Stock</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData} margin={{ top:5, right:10, bottom:5, left:0 }}>
              <XAxis dataKey="name" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="stock" radius={[6,6,0,0]}>
                {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="glass-card-premium" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.4 }} style={{ padding:'24px' }}>
          <h2 style={{ fontSize:'16px', fontWeight:700, marginBottom:'20px' }}>🥧 Stock Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => [v, 'Units']} contentStyle={{ background:'var(--secondary)', border:'1px solid var(--glass-border)', borderRadius:'10px', fontFamily:'Outfit,sans-serif', color:'var(--text)' }} itemStyle={{ color:'var(--text)' }} />
              <Legend formatter={(v) => <span style={{ fontSize:'12px', color:'var(--text-muted)' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(380px, 1fr))', gap:'20px', marginBottom:'28px' }}>
        {/* Recent Orders */}
        <motion.div className="glass-card-premium" initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5 }} style={{ padding:'24px' }}>
          <h2 style={{ fontSize:'16px', fontWeight:700, marginBottom:'20px' }}>🕐 Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <p style={{ color:'var(--text-muted)', textAlign:'center', padding:'30px' }}>No orders yet</p>
          ) : (
            <div style={{ overflowX:'auto', maxHeight: '400px' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Shop</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(o => (
                    <tr key={o.id} className="table-row-lift">
                      <td style={{ fontWeight:600 }}>#{o.order_number || o.display_id || o.id}</td>
                      <td>{o.shop_name}</td>
                      <td style={{ color:'var(--gold)', fontWeight:600 }}>₹{parseFloat(o.total_amount||0).toLocaleString()}</td>
                      <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                      <td style={{ color:'var(--text-muted)', fontSize:'12px' }}>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* Registered Shops */}
        <motion.div className="glass-card-premium" initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.6 }} style={{ padding:'24px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px', flexWrap:'wrap', gap:'10px' }}>
            <h2 style={{ fontSize:'16px', fontWeight:700, margin:0 }}>
              🏪 Registered Shops ({filteredShops.length}{shopSearch ? ` of ${stats.totalShops}` : ''})
            </h2>
            <button onClick={() => setShowRegisterModal(true)} className="btn-primary" style={{ padding:'6px 12px', fontSize:'12px' }}>
              ＋ Register New Shop
            </button>
          </div>

          {/* Search Input Bar */}
          <div style={{ marginBottom:'16px', position:'relative' }}>
            <input
              type="text"
              placeholder="🔍 Search registered shops by name, owner, or location..."
              value={shopSearch}
              onChange={(e) => setShopSearch(e.target.value)}
              className="input-field"
              style={{ padding:'10px 14px', fontSize:'13px', borderRadius:'12px', width:'100%' }}
            />
            {shopSearch && (
              <button
                onClick={() => setShopSearch('')}
                style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'14px' }}
              >
                ✕
              </button>
            )}
          </div>

          {!stats.shops || stats.shops.length === 0 ? (
            <p style={{ color:'var(--text-muted)', textAlign:'center', padding:'30px' }}>No shops registered yet</p>
          ) : filteredShops.length === 0 ? (
            <p style={{ color:'var(--text-muted)', textAlign:'center', padding:'30px' }}>No shops match "{shopSearch}"</p>
          ) : (
            <div style={{ overflowX:'auto', maxHeight: '400px' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Shop Name</th>
                    <th>Owner</th>
                    <th>Location</th>
                    <th style={{ textAlign:'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShops.map(s => (
                    <tr key={s.id} className="table-row-lift">
                      <td style={{ fontWeight:600, color: 'var(--text)' }}>{s.shop_name}</td>
                      <td>{s.owner_name}</td>
                      <td style={{ color:'var(--text-muted)', fontSize:'13px' }}>{s.shop_location}</td>
                      <td style={{ textAlign:'right' }}>
                        <button
                          onClick={() => setDeletingShop(s)}
                          className="btn-danger"
                          style={{ padding:'5px 10px', fontSize:'12px', borderRadius:'8px' }}
                          title="Delete Registered Shop"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {showRegisterModal && (
          <RegisterShopModal 
            onClose={() => setShowRegisterModal(false)}
            onSave={() => { setShowRegisterModal(false); fetchStats(); }}
          />
        )}
        {deletingShop && (
          <DeleteShopModal
            shop={deletingShop}
            onClose={() => setDeletingShop(null)}
            onDelete={() => { setDeletingShop(null); fetchStats(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
