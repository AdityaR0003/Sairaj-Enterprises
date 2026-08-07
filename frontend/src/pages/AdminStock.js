import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getStock, getBrands, addStock, updateStock, deleteStock } from '../services/api';

const CLOCK_IMAGES = [
  'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=80',
  'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=400&q=80',
  'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80',
  'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80',
  'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400&q=80',
  'https://images.unsplash.com/photo-1524678516056-4a21bbed8f6f?w=400&q=80',
];

const EMPTY_FORM = { brand_id:'', model_name:'', mrp:'', distributor_price:'', quantity:'', low_stock_threshold:'10', image_url:'', description:'', colours:'' };

function StockModal({ item, brands, onClose, onSave }) {
  const [form, setForm] = useState(item ? { ...item, brand_id: item.brand_id?.toString() } : EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setForm(f => ({ ...f, image_url: dataUrl }));
        toast.success('Image selected from PC!');
      };
    };
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (item) await updateStock(item.id, form);
      else await addStock(form);
      toast.success(item ? 'Stock updated!' : 'Stock item added!');
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div className="glass-card-premium" initial={{ scale:0.85, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.85, opacity:0 }}
        onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:'540px', padding:'28px', maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'20px' }}>{item ? 'Edit Stock Item' : 'Add Stock Item'}</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'22px' }}>✕</button>
        </div>
        <form onSubmit={submit}>
          <div style={{ display:'grid', gap:'14px' }}>
            <div>
              <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Brand *</label>
              <select name="brand_id" value={form.brand_id} onChange={handle} className="input-field" required>
                <option value="">Select Brand</option>
                {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Model Name *</label>
              <input name="model_name" value={form.model_name} onChange={handle} className="input-field" required />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
              <div>
                <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>MRP (₹) *</label>
                <input name="mrp" type="number" value={form.mrp} onChange={handle} className="input-field" required />
              </div>
              <div>
                <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Dist. Price (₹)</label>
                <input name="distributor_price" type="number" value={form.distributor_price} onChange={handle} className="input-field" />
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
              <div>
                <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Quantity</label>
                <input name="quantity" type="number" value={form.quantity} onChange={handle} className="input-field" />
              </div>
              <div>
                <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Low Stock Alert</label>
                <input name="low_stock_threshold" type="number" value={form.low_stock_threshold} onChange={handle} className="input-field" />
              </div>
            </div>

            {/* Desktop / PC Image Upload */}
            <div>
              <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Product Image (Add from Desktop/PC)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                {form.image_url ? (
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img 
                      src={form.image_url} 
                      alt="Preview" 
                      style={{ width: '70px', height: '70px', borderRadius: '10px', objectFit: 'cover', border: '1px solid var(--glass-border)' }} 
                    />
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, image_url: '' }))}
                      style={{ position: 'absolute', top: '-6px', right: '-6px', background: 'var(--danger)', color: '#fff', border: 'none', borderRadius: '50%', width: '22px', height: '22px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title="Remove Image"
                    >
                      ✕
                    </button>
                  </div>
                ) : null}

                <label 
                  htmlFor="pc-stock-image" 
                  className="btn-outline" 
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '10px', fontSize: '13px' }}
                >
                  📁 Choose Image from PC / Desktop
                </label>
                <input 
                  id="pc-stock-image" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange} 
                  style={{ display: 'none' }} 
                />
              </div>
              
              <div style={{ marginTop: '8px' }}>
                <details style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  <summary style={{ cursor: 'pointer' }}>Or enter Image Web URL</summary>
                  <input 
                    name="image_url" 
                    value={form.image_url} 
                    onChange={handle} 
                    className="input-field" 
                    style={{ marginTop: '6px', fontSize: '12px' }} 
                  />
                </details>
              </div>
            </div>

            <div>
              <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Colours (Comma separated)</label>
              <input name="colours" value={form.colours} onChange={handle} className="input-field" />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Description</label>
              <textarea name="description" value={form.description} onChange={handle} className="input-field" rows="2" style={{ resize:'vertical' }} />
            </div>
          </div>
          <div style={{ display:'flex', gap:'10px', marginTop:'20px' }}>
            <button type="button" onClick={onClose} className="btn-outline" style={{ flex:1 }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex:1 }} disabled={loading}>
              {loading ? '...' : item ? 'Update Stock' : 'Add Stock'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminStock() {
  const [stock, setStock] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | item
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [view, setView] = useState('grid'); // 'grid' | 'table'

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (brandFilter) params.brand_id = brandFilter;
      if (search) params.search = search;
      if (lowOnly) params.low_stock = 'true';
      const [sRes, bRes] = await Promise.all([getStock(params), getBrands()]);
      setStock(sRes.data.data);
      setBrands(bRes.data.data);
    } catch { toast.error('Failed to load stock'); }
    finally { setLoading(false); }
  }, [search, brandFilter, lowOnly]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from stock?`)) return;
    try {
      await deleteStock(id);
      toast.success('Stock item removed');
      fetchData();
    } catch { toast.error('Failed to remove'); }
  };

  const totalStock = stock.reduce((s, i) => s + (i.quantity || 0), 0);
  const lowItems = stock.filter(i => i.quantity <= i.low_stock_threshold).length;

  return (
    <div>
      <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'28px', flexWrap:'wrap', gap:'16px' }}>
        <div>
          <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'28px', fontWeight:800 }}><span className="gradient-text">Stock</span></h1>
          <p style={{ color:'var(--text-muted)', fontSize:'14px', marginTop:'4px' }}>Manage inventory and products</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-gold" style={{ fontSize:'14px' }}>+ Add Stock Item</button>
      </motion.div>

      {/* Summary cards */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'24px', flexWrap:'wrap' }}>
        <div className="glass-card-premium" style={{ padding:'14px 20px', borderTop:'3px solid var(--accent)' }}>
          <p style={{ fontSize:'11px', color:'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Products</p>
          <p style={{ fontSize:'22px', fontWeight:800 }}>{stock.length}</p>
        </div>
        <div className="glass-card-premium" style={{ padding:'14px 20px', borderTop:'3px solid var(--gold)' }}>
          <p style={{ fontSize:'11px', color:'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Units</p>
          <p style={{ fontSize:'22px', fontWeight:800 }}>{totalStock.toLocaleString()}</p>
        </div>
        <div className="glass-card-premium" style={{ padding:'14px 20px', borderTop: lowItems > 0 ? '3px solid var(--danger)' : '3px solid var(--success)' }}>
          <p style={{ fontSize:'11px', color:'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Low Stock</p>
          <p style={{ fontSize:'22px', fontWeight:800, color: lowItems > 0 ? 'var(--danger)' : 'var(--success)' }}>{lowItems}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card-premium" style={{ padding:'14px 16px', marginBottom:'20px', display:'flex', gap:'12px', flexWrap:'wrap', alignItems:'center' }}>
        <input className="input-field" placeholder="🔍 Search stock..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth:'220px' }} />
        <select className="input-field" value={brandFilter} onChange={e => setBrandFilter(e.target.value)} style={{ maxWidth:'180px' }}>
          <option value="">All Brands</option>
          {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <label style={{ display:'flex', alignItems:'center', gap:'8px', cursor:'pointer', fontSize:'13px', color:'var(--text-muted)' }}>
          <input type="checkbox" checked={lowOnly} onChange={e => setLowOnly(e.target.checked)} style={{ accentColor:'var(--warning)' }} />
          Low stock only
        </label>
        <div style={{ marginLeft:'auto', display:'flex', gap:'6px' }}>
          {['grid','table'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ padding:'8px 14px', borderRadius:'10px', border: view===v ? '1px solid var(--accent)' : '1px solid var(--glass-border)', background: view===v ? 'linear-gradient(135deg, var(--accent), #4f46e5)' : 'transparent', color: view===v ? '#fff' : 'var(--text-muted)', cursor:'pointer', fontSize:'12px', fontFamily:'Outfit,sans-serif', transition:'all 0.3s', boxShadow: view===v ? '0 4px 12px rgba(99, 102, 241, 0.2)' : 'none' }}>
              {v === 'grid' ? '⊞ Grid' : '≡ Table'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'60px' }}><div className="spinner" /></div>
      ) : view === 'grid' ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:'16px' }}>
          {stock.map((item, i) => {
            const isLow = item.quantity <= item.low_stock_threshold;
            return (
              <motion.div key={item.id} className="glass-card" initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
                transition={{ delay: i*0.03 }} whileHover={{ y:-6, boxShadow:'var(--shadow-hover)' }} style={{ overflow:'hidden', border: isLow ? '1px solid rgba(245, 158, 11, 0.4)' : undefined }}>
                <div style={{ position:'relative', height:'160px', overflow:'hidden' }}>
                  <img src={item.image_url || CLOCK_IMAGES[i % CLOCK_IMAGES.length]} alt={item.model_name}
                    onError={e => { e.target.src = CLOCK_IMAGES[i % CLOCK_IMAGES.length]; }}
                    style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  <div style={{ position:'absolute', top:'8px', left:'8px', background:'rgba(0,0,0,0.7)', borderRadius:'8px', padding:'3px 10px', fontSize:'10px', fontWeight:600, color:'var(--gold)' }}>{item.brand_name}</div>
                  {isLow && <div style={{ position:'absolute', top:'8px', right:'8px', background:'rgba(255,170,0,0.85)', borderRadius:'8px', padding:'3px 10px', fontSize:'10px', fontWeight:600, color:'#000' }}>⚠ Low</div>}
                </div>
                <div style={{ padding:'14px' }}>
                  <h3 style={{ fontSize:'13px', fontWeight:600, marginBottom:'8px' }}>{item.model_name}</h3>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                    <span style={{ fontSize:'11px', color:'var(--text-muted)' }}>MRP</span>
                    <span style={{ fontSize:'13px', fontWeight:700 }}>₹{item.mrp?.toLocaleString()}</span>
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'12px' }}>
                    <span style={{ fontSize:'11px', color:'var(--text-muted)' }}>Stock</span>
                    <span style={{ fontSize:'13px', fontWeight:700, color: isLow ? 'var(--warning)' : 'var(--success)' }}>{item.quantity} pcs</span>
                  </div>
                  {item.colours && (
                    <div style={{ marginBottom:'12px', fontSize:'11px' }}>
                      <span style={{ color:'var(--text-muted)' }}>Colors: </span>
                      <span style={{ fontWeight:600 }}>{item.colours}</span>
                    </div>
                  )}
                  <div style={{ display:'flex', gap:'6px' }}>
                    <button onClick={() => setModal(item)} className="btn-outline" style={{ flex:1, padding:'8px', fontSize:'12px' }}>Edit</button>
                    <button onClick={() => handleDelete(item.id, item.model_name)} className="btn-danger" style={{ padding:'8px 12px', fontSize:'12px' }}>🗑</button>
                  </div>
                </div>
              </motion.div>
            );
          })}
          {stock.length === 0 && <div style={{ gridColumn:'1/-1', textAlign:'center', padding:'60px', color:'var(--text-muted)' }}><p style={{ fontSize:'40px' }}>📦</p><p style={{ marginTop:'12px' }}>No stock items found</p></div>}
        </div>
      ) : (
        <div className="glass-card-premium" style={{ padding:0, overflow:'hidden' }}>
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>Brand</th><th>Model</th><th>MRP</th><th>Dist. Price</th><th>Stock</th><th>Colours</th><th>Low Alert</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {stock.map((item, i) => {
                  const isLow = item.quantity <= item.low_stock_threshold;
                  return (
                    <motion.tr key={item.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:i*0.02 }} className="table-row-lift">
                      <td><span style={{ background:'rgba(212,168,83,0.15)', color:'var(--gold)', padding:'3px 10px', borderRadius:'8px', fontSize:'12px', fontWeight:600 }}>{item.brand_name}</span></td>
                      <td style={{ fontWeight:600 }}>{item.model_name}</td>
                      <td style={{ fontWeight:600 }}>₹{item.mrp?.toLocaleString()}</td>
                      <td style={{ color:'var(--gold)', fontWeight:600 }}>₹{item.distributor_price?.toLocaleString()}</td>
                      <td><span style={{ color: isLow ? 'var(--warning)' : 'var(--success)', fontWeight:700 }}>{item.quantity} {isLow && '⚠'}</span></td>
                      <td style={{ fontSize:'12px' }}>{item.colours || '-'}</td>
                      <td style={{ color:'var(--text-muted)', fontSize:'12px' }}>{item.low_stock_threshold}</td>
                      <td>
                        <div style={{ display:'flex', gap:'6px' }}>
                          <button onClick={() => setModal(item)} className="btn-outline" style={{ padding:'6px 12px', fontSize:'12px' }}>Edit</button>
                          <button onClick={() => handleDelete(item.id, item.model_name)} className="btn-danger" style={{ padding:'6px 12px', fontSize:'12px' }}>Remove</button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {modal && <StockModal item={modal === 'add' ? null : modal} brands={brands} onClose={() => setModal(null)} onSave={() => { setModal(null); fetchData(); }} />}
      </AnimatePresence>
    </div>
  );
}
