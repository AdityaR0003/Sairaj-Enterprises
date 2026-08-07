import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { getStock, getBrands, placeOrder, getMyOrders, cancelOrder, getNotifications, markNotificationsRead, markSingleNotificationRead } from '../services/api';
import RealClock from '../components/RealClock';

import CataloguePage from './CataloguePage';

function StatCard({ icon, label, value, color }) {
  return (
    <motion.div className="glass-card-premium" initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
      whileHover={{ y:-4, borderTopColor: color, boxShadow: `0 20px 40px -15px ${color}33` }}
      style={{ padding:'20px', display:'flex', alignItems:'center', gap:'16px', borderTop: `4px solid ${color}aa` }}>
      <div style={{ width:'48px', height:'48px', borderRadius:'14px', background:`linear-gradient(135deg, ${color}33, ${color}11)`, border:`1px solid ${color}44`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px' }}>{icon}</div>
      <div>
        <p style={{ fontSize:'12px', color:'var(--text-muted)', fontWeight:600, textTransform: 'uppercase' }}>{label}</p>
        <p style={{ fontSize:'24px', fontWeight:'700', color: 'var(--text)' }}>{value}</p>
      </div>
    </motion.div>
  );
}

function ProductCard({ item, cart, onAdd, onRemove, idx }) {
  const inCart = cart.find(c => String(c.stock_id) === String(item.id));
  const isLow = item.quantity <= item.low_stock_threshold;

  return (
    <motion.div className="glass-card-premium" initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
      transition={{ delay: idx * 0.04, type:'spring', stiffness:150, damping:20 }} whileHover={{ y:-8, boxShadow:'var(--shadow-hover)' }}
      style={{ overflow:'hidden', cursor:'default' }}>
      <div style={{ position:'relative', height:'200px', overflow:'hidden' }}>
        {item.image_url ? (
          <img src={item.image_url} alt={item.model_name}
            style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.4s' }}
            onMouseEnter={e => e.target.style.transform='scale(1.08)'}
            onMouseLeave={e => e.target.style.transform='scale(1)'} />
        ) : (
          <div style={{ width:'100%', height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(244, 63, 94, 0.08))' }}>
            <span style={{ fontSize:'42px' }}>🕐</span>
            <span style={{ fontSize:'12px', color:'var(--text-muted)', marginTop:'6px', fontWeight:500 }}>No Image Available</span>
          </div>
        )}
        <div style={{ position:'absolute', top:'10px', left:'10px', background:'rgba(15, 23, 42, 0.75)', borderRadius:'8px', padding:'4px 10px', fontSize:'11px', fontWeight:600, color:'var(--gold)', backdropFilter:'blur(8px)' }}>
          {item.brand_name}
        </div>
        {isLow && <div style={{ position:'absolute', top:'10px', right:'10px', background:'rgba(244, 63, 94, 0.95)', borderRadius:'8px', padding:'4px 10px', fontSize:'11px', fontWeight:600, color:'#fff' }}>Low Stock</div>}
        {item.quantity === 0 && <div style={{ position:'absolute', inset:0, background:'rgba(15, 23, 42, 0.65)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'16px', fontWeight:700, color:'#fff' }}>Out of Stock</div>}
      </div>
      <div style={{ padding:'16px' }}>
        <h3 style={{ fontSize:'14px', fontWeight:600, marginBottom:'6px', lineHeight:'1.3' }}>{item.model_name}</h3>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px' }}>
          <span style={{ fontSize:'12px', color:'var(--text-muted)' }}>Price</span>
          <span style={{ fontSize:'20px', fontWeight:700, color:'var(--gold)' }}>₹{item.distributor_price?.toLocaleString()}</span>
        </div>
        <p style={{ fontSize:'11px', color:'var(--text-muted)', marginBottom:'14px' }}>Stock: {item.quantity} pcs</p>

        {!inCart ? (
          <motion.button onClick={() => onAdd(item)} whileTap={{ scale:0.95 }} className="btn-primary"
            style={{ width:'100%', padding:'10px', fontSize:'13px' }}>
            + Add to Cart
          </motion.button>
        ) : (
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <button onClick={() => onRemove(item.id)} style={{ width:'36px', height:'36px', borderRadius:'10px', background:'var(--glass)', border:'1px solid var(--glass-border)', color:'var(--text)', cursor:'pointer', fontSize:'18px' }}>−</button>
            <span style={{ flex:1, textAlign:'center', fontWeight:700, fontSize:'16px' }}>{inCart.quantity}</span>
            <button onClick={() => onAdd(item)} style={{ width:'36px', height:'36px', borderRadius:'10px', background:'linear-gradient(135deg, var(--accent), #4f46e5)', border:'none', color:'#fff', cursor:'pointer', fontSize:'18px' }}>+</button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function CartModal({ cart, stock, onClose, onConfirm, loading }) {
  const total = cart.reduce((s, c) => {
    const item = stock.find(x => String(x.id) === String(c.stock_id));
    return s + (item?.distributor_price || 0) * c.quantity;
  }, 0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div className="glass-card-premium" initial={{ scale:0.8, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.8, opacity:0 }}
        onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:'520px', padding:'28px', maxHeight:'80vh', display:'flex', flexDirection:'column' }}>
        <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'22px', marginBottom:'20px' }}>🛒 Your Cart</h2>
        <div style={{ flex:1, overflowY:'auto' }}>
          {cart.map(c => {
            const item = stock.find(x => String(x.id) === String(c.stock_id));
            return (
              <div key={c.stock_id} style={{ display:'flex', alignItems:'center', gap:'14px', padding:'12px 0', borderBottom:'1px solid var(--glass-border)' }}>
                {item?.image_url ? (
                  <img src={item.image_url} alt="" style={{ width:'52px', height:'52px', borderRadius:'12px', objectFit:'cover' }} />
                ) : (
                  <div style={{ width:'52px', height:'52px', borderRadius:'12px', background:'var(--glass)', border:'1px solid var(--glass-border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px' }}>🕐</div>
                )}
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:'13px', fontWeight:600 }}>{item?.model_name}</p>
                  <p style={{ fontSize:'11px', color:'var(--text-muted)' }}>{item?.brand_name} • ₹{item?.distributor_price?.toLocaleString()} each</p>
                </div>
                <div style={{ textAlign:'right' }}>
                  <p style={{ fontSize:'13px', color:'var(--text-muted)' }}>×{c.quantity}</p>
                  <p style={{ fontSize:'15px', fontWeight:700, color:'var(--gold)' }}>₹{((item?.distributor_price||0)*c.quantity).toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop:'20px', paddingTop:'16px', borderTop:'1px solid var(--glass-border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <p style={{ fontSize:'12px', color:'var(--text-muted)' }}>Total Amount</p>
            <p style={{ fontSize:'28px', fontWeight:800, color:'var(--gold)' }}>₹{total.toLocaleString()}</p>
          </div>
          <div style={{ display:'flex', gap:'10px' }}>
            <button onClick={onClose} className="btn-outline">Cancel</button>
            <motion.button onClick={onConfirm} disabled={loading} className="btn-primary" whileTap={{ scale:0.96 }}>
              {loading ? '...' : '✓ Place Order'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function ShopDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('products');
  const [stock, setStock] = useState([]);
  const [brands, setBrands] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [sRes, bRes] = await Promise.all([getStock(), getBrands()]);
      setStock(sRes.data.data);
      setBrands(bRes.data.data);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await getMyOrders();
      setOrders(res.data.data);
    } catch { toast.error('Failed to load orders'); }
  }, []);

  const fetchNotifs = useCallback(async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data.data);
    } catch (e) { console.error('Failed to load notifications'); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (tab === 'orders') fetchOrders(); }, [tab, fetchOrders]);
  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
  };

  const handleMarkAllRead = async () => {
    try {
      await markNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (e) { console.error(e); }
  };

  const handleNotifClick = async (n) => {
    if (!n.is_read) {
      try {
        await markSingleNotificationRead(n.id);
        setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, is_read: 1 } : item));
      } catch (e) { console.error(e); }
    }
    setTab('orders');
  };

  const addToCart = (item) => {
    setCart(c => {
      const ex = c.find(x => x.stock_id === item.id);
      if (ex) return c.map(x => x.stock_id === item.id ? { ...x, quantity: x.quantity + 1 } : x);
      return [...c, { stock_id: item.id, quantity: 1 }];
    });
    toast.success(`${item.model_name} added to cart!`, { duration:1500 });
  };

  const removeFromCart = (id) => {
    setCart(c => {
      const ex = c.find(x => x.stock_id === id);
      if (ex?.quantity === 1) return c.filter(x => x.stock_id !== id);
      return c.map(x => x.stock_id === id ? { ...x, quantity: x.quantity-1 } : x);
    });
  };

  const handlePlaceOrder = async () => {
    setOrderLoading(true);
    try {
      await placeOrder({ items: cart });
      toast.success('Order placed successfully! 🎉');
      setCart([]);
      setShowCart(false);
      fetchOrders();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to place order'); }
    finally { setOrderLoading(false); }
  };

  const handleCancel = async (id) => {
    try {
      await cancelOrder(id);
      toast.success('Order cancelled');
      fetchOrders();
    } catch { toast.error('Cannot cancel this order'); }
  };

  const filtered = stock.filter(s =>
    (!brandFilter || s.brand_id === parseInt(brandFilter)) &&
    (!search || s.model_name.toLowerCase().includes(search.toLowerCase()) || s.brand_name.toLowerCase().includes(search.toLowerCase()))
  );

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      {/* Header */}
      <motion.header initial={{ y:-60 }} animate={{ y:0 }} style={{ background:'var(--primary)', backdropFilter:'blur(16px)', borderBottom:'1px solid var(--glass-border)', padding:'0 16px', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ maxWidth:'1400px', margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', minHeight:'64px', py:'10px', flexWrap:'wrap', gap:'10px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <RealClock size={34} showDigital={false} />
            <div>
              <h1 style={{ fontSize:'16px', fontWeight:700, fontFamily:'Playfair Display, serif', margin:0 }}>Sairaj Enterprises</h1>
              <p style={{ fontSize:'11px', color:'var(--text-muted)', margin:0 }}>{user?.shop_name} • {user?.shop_location}</p>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
            <div style={{ position:'relative' }}>
              <button onClick={handleBellClick} className="btn-outline" style={{ padding:'8px 12px', fontSize:'16px', border:'none', position:'relative', cursor:'pointer' }}>
                🔔
                {notifications.some(n => !n.is_read) && (
                  <span style={{ position:'absolute', top:'4px', right:'4px', background:'var(--danger)', width:'10px', height:'10px', borderRadius:'50%' }} />
                )}
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:10 }}
                    className="glass-card-premium" style={{ position:'absolute', top:'46px', right:0, width:'min(320px, calc(100vw - 32px))', maxHeight:'380px', overflowY:'auto', zIndex:200, padding:'14px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px', borderBottom:'1px solid var(--glass-border)', paddingBottom:'8px' }}>
                      <h3 style={{ fontSize:'13px', margin:0, fontWeight:700 }}>Notifications</h3>
                      {notifications.some(n => !n.is_read) && (
                        <button onClick={handleMarkAllRead} style={{ background:'none', border:'none', color:'var(--gold)', cursor:'pointer', fontSize:'11px', fontWeight:600 }}>
                          Mark all as read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p style={{ fontSize:'12px', color:'var(--text-muted)', textAlign:'center', padding:'16px 0', margin:0 }}>No notifications</p>
                    ) : (
                      <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                        {notifications.map(n => (
                          <div
                            key={n.id}
                            onClick={() => handleNotifClick(n)}
                            style={{
                              padding:'10px 12px',
                              borderRadius:'10px',
                              background: !n.is_read ? 'rgba(217, 119, 6, 0.08)' : 'rgba(15, 23, 42, 0.02)',
                              borderLeft: !n.is_read ? '4px solid var(--gold)' : '4px solid transparent',
                              border: !n.is_read ? '1px solid rgba(217, 119, 6, 0.3)' : '1px solid var(--glass-border)',
                              cursor:'pointer',
                              transition:'all 0.2s'
                            }}
                          >
                            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                              <p style={{ fontSize:'12px', margin:0, fontWeight: !n.is_read ? 800 : 400, color: !n.is_read ? '#0f172a' : '#475569' }}>
                                {n.message}
                              </p>
                              {!n.is_read && <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:'var(--gold)', flexShrink:0, marginLeft:'6px' }} />}
                            </div>
                            <span style={{ fontSize:'10px', color:'var(--text-muted)', display:'block', marginTop:'4px' }}>
                              {new Date(n.created_at).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {cart.length > 0 && (
              <motion.button onClick={() => setShowCart(true)} whileTap={{ scale:0.96 }} className="btn-gold"
                style={{ padding:'8px 14px', position:'relative', fontSize:'13px' }}>
                🛒 Cart
                <span style={{ position:'absolute', top:'-6px', right:'-6px', background:'var(--accent)', borderRadius:'50%', width:'20px', height:'20px', fontSize:'11px', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>{cart.reduce((s,c)=>s+c.quantity,0)}</span>
              </motion.button>
            )}
            <button onClick={logout} className="btn-outline" style={{ padding:'8px 14px', fontSize:'12px' }}>Logout</button>
          </div>
        </div>
      </motion.header>

      <div style={{ maxWidth:'1400px', margin:'0 auto', padding:'16px min(24px, 4vw)', width:'100%' }}>
        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(130px,1fr))', gap:'12px', marginBottom:'20px' }}>
          <StatCard icon="📦" label="Total Orders" value={orders.length || '—'} color="#6366f1" />
          <StatCard icon="⏳" label="Pending" value={pendingCount || '—'} color="#f59e0b" />
          <StatCard icon="🛍️" label="Products" value={stock.length} color="#f43f5e" />
          <StatCard icon="🛒" label="Cart Items" value={cart.reduce((s,c)=>s+c.quantity,0)} color="#10b981" />
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:'4px', background:'rgba(15, 23, 42, 0.04)', borderRadius:'14px', padding:'4px', marginBottom:'20px', maxWidth:'100%', overflowX:'auto', border:'1px solid rgba(15, 23, 42, 0.02)', position: 'relative' }}>
          {[['products','🏪 Products'], ['orders','📋 My Orders'], ['catalogue','📚 Catalogue']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              style={{ position: 'relative', padding:'8px 16px', border:'none', background:'transparent', cursor:'pointer', fontFamily:'Outfit,sans-serif', fontWeight:600, fontSize:'13px', whiteSpace:'nowrap', transition:'color 0.3s',
                color: tab === key ? '#fff' : 'var(--text-muted)' }}>
              {tab === key && (
                <motion.div layoutId="activeShopTab" style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, var(--accent), #4f46e5)', borderRadius:'10px', zIndex: 0, boxShadow:'0 4px 12px rgba(99, 102, 241, 0.2)' }} transition={{ type:'spring', stiffness:300, damping:25 }} />
              )}
              <span style={{ position: 'relative', zIndex: 1 }}>{label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === 'products' && (
            <motion.div key="products" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
              {/* Filters */}
              <div style={{ display:'flex', gap:'10px', marginBottom:'20px', flexWrap:'wrap' }}>
                <input placeholder="🔍 Search clock model..." value={search} onChange={e => setSearch(e.target.value)} className="input-field" style={{ flex:1, minWidth:'180px', maxWidth:'280px' }} />
                <select value={brandFilter} onChange={e => setBrandFilter(e.target.value)} className="input-field" style={{ flex:1, minWidth:'140px', maxWidth:'200px' }}>
                  <option value="">All Brands</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                {(search||brandFilter) && <button onClick={() => { setSearch(''); setBrandFilter(''); }} className="btn-outline" style={{ padding:'8px 14px', fontSize:'12px' }}>Clear</button>}
              </div>

              {loading ? (
                <div style={{ display:'flex', justifyContent:'center', padding:'60px' }}><div className="spinner" /></div>
              ) : (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(min(100%, 200px), 1fr))', gap:'16px' }}>
                  {filtered.map((item, i) => (
                    <ProductCard key={item.id} item={item} cart={cart} onAdd={addToCart} onRemove={removeFromCart} idx={i} />
                  ))}
                  {filtered.length === 0 && (
                    <div style={{ gridColumn:'1/-1', textAlign:'center', padding:'60px', color:'var(--text-muted)' }}>
                      <p style={{ fontSize:'48px' }}>🔍</p>
                      <p style={{ marginTop:'12px' }}>No products found</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'orders' && (
            <motion.div key="orders" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
              {orders.length === 0 ? (
                <div style={{ textAlign:'center', padding:'60px', color:'var(--text-muted)' }}>
                  <p style={{ fontSize:'48px' }}>📋</p>
                  <p style={{ marginTop:'12px' }}>No orders yet. Start by adding products to cart!</p>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
                  {orders.map((order, i) => (
                    <motion.div key={order.id} className="glass-card-premium" initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.05, type:'spring', stiffness:150, damping:20 }} style={{ padding:'20px', marginBottom: '16px' }}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px', flexWrap:'wrap', gap:'10px' }}>
                        <div>
                          <h3 style={{ fontSize:'16px', fontWeight:700 }}>Order #{order.order_number || order.display_id || order.id}</h3>
                          <p style={{ fontSize:'12px', color:'var(--text-muted)' }}>{new Date(order.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</p>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                          <span className={`badge badge-${order.status}`}>{order.status}</span>
                          <span style={{ fontSize:'18px', fontWeight:800, color:'var(--gold)' }}>₹{parseFloat(order.total_amount||0).toLocaleString()}</span>
                          {order.status === 'pending' && (
                            <button onClick={() => handleCancel(order.id)} className="btn-danger" style={{ padding:'6px 14px', fontSize:'12px' }}>Cancel</button>
                          )}
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                        {(order.items||[]).map(item => (
                          <div key={item.id} style={{ display:'flex', alignItems:'center', gap:'8px', background:'var(--glass-hover)', borderRadius:'10px', padding:'8px 12px' }}>
                            {item.image_url ? (
                              <img src={item.image_url} alt="" style={{ width:'32px', height:'32px', borderRadius:'8px', objectFit:'cover' }} />
                            ) : (
                              <div style={{ width:'32px', height:'32px', borderRadius:'8px', background:'var(--glass)', border:'1px solid var(--glass-border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'16px' }}>🕐</div>
                            )}
                            <div>
                              <p style={{ fontSize:'12px', fontWeight:600 }}>{item.model_name}</p>
                              <p style={{ fontSize:'11px', color:'var(--text-muted)' }}>×{item.quantity} • ₹{parseFloat(item.total_price).toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'catalogue' && (
            <motion.div key="catalogue" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
              <CataloguePage />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showCart && <CartModal cart={cart} stock={stock} onClose={() => setShowCart(false)} onConfirm={handlePlaceOrder} loading={orderLoading} />}
      </AnimatePresence>
    </div>
  );
}
