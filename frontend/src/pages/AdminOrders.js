import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getAllOrders, updateOrderStatus, updateOrderItems, getStock } from '../services/api';

function OrderDetailModal({ order, onClose, onRefresh }) {
  const [items, setItems] = useState([]);
  const [availableStock, setAvailableStock] = useState([]);
  const [selectedStockId, setSelectedStockId] = useState('');
  const [addQty, setAddQty] = useState(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (order && order.items) {
      setItems(order.items.map(item => ({
        id: item.id,
        stock_id: item.stock_id,
        model_name: item.model_name,
        brand_name: item.brand_name,
        image_url: item.image_url,
        quantity: item.quantity,
        price_per_unit: item.price_per_unit
      })));
    }
    // Fetch available stock for adding new items
    getStock()
      .then(res => setAvailableStock(res.data.data || []))
      .catch(err => console.error('Failed to load stock list', err));
  }, [order]);

  const handleQtyChange = (index, delta) => {
    setItems(prev => {
      const updated = [...prev];
      const newQty = Math.max(1, (updated[index].quantity || 0) + delta);
      updated[index] = { ...updated[index], quantity: newQty };
      return updated;
    });
  };

  const handleQtyInput = (index, val) => {
    let num = parseInt(val);
    if (isNaN(num) || num < 1) num = 1;
    setItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], quantity: num };
      return updated;
    });
  };

  const handlePriceInput = (index, val) => {
    let price = parseFloat(val);
    if (isNaN(price) || price < 0) price = 0;
    setItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], price_per_unit: price };
      return updated;
    });
  };

  const handleRemoveItem = (index) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddItem = () => {
    if (!selectedStockId) {
      toast.error('Please select a product to add');
      return;
    }
    const stockItem = availableStock.find(s => String(s.id) === String(selectedStockId));
    if (!stockItem) return;

    const existingIdx = items.findIndex(i => i.stock_id === stockItem.id);
    if (existingIdx >= 0) {
      handleQtyChange(existingIdx, addQty);
    } else {
      setItems(prev => [
        ...prev,
        {
          stock_id: stockItem.id,
          model_name: stockItem.model_name,
          brand_name: stockItem.brand_name || 'Stock Item',
          image_url: stockItem.image_url,
          quantity: addQty,
          price_per_unit: stockItem.distributor_price || stockItem.mrp
        }
      ]);
    }
    setSelectedStockId('');
    setAddQty(1);
    toast.success(`Added ${stockItem.model_name} (×${addQty}) to order`);
  };

  const newTotal = items.reduce((sum, item) => sum + (item.quantity * item.price_per_unit), 0);

  const handleSaveChanges = async () => {
    setSaving(true);
    try {
      const payload = items.map(item => ({
        id: item.id,
        stock_id: item.stock_id,
        quantity: item.quantity,
        price_per_unit: item.price_per_unit
      }));
      await updateOrderItems(order.id, { items: payload });
      toast.success('Order items updated successfully');
      onRefresh();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order items');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (status) => {
    setSaving(true);
    try {
      const payload = items.map(item => ({
        id: item.id,
        stock_id: item.stock_id,
        quantity: item.quantity,
        price_per_unit: item.price_per_unit
      }));
      await updateOrderItems(order.id, { items: payload });
      await updateOrderStatus(order.id, { status });
      toast.success(`Order ${status} successfully`);
      onRefresh();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to update status to ${status}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div className="glass-card-premium" initial={{ scale:0.85, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.85, opacity:0 }}
        onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:'680px', padding:'28px', maxHeight:'88vh', display:'flex', flexDirection:'column', overflowY:'auto' }}>
        
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
          <div>
            <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'22px', margin:0 }}>Order #{order.id}</h2>
            <p style={{ fontSize:'12px', color:'var(--text-muted)', margin:'2px 0 0 0' }}>Edit ordered items, quantities, or prices</p>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'22px' }}>✕</button>
        </div>

        {/* Order metadata */}
        <div style={{ background:'rgba(15, 23, 42, 0.03)', borderRadius:'12px', padding:'14px', marginBottom:'16px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', border:'1px solid rgba(15, 23, 42, 0.02)' }}>
          <div><p style={{ fontSize:'11px', color:'var(--text-muted)', margin:0 }}>Shop Name</p><p style={{ fontWeight:600, margin:'2px 0 0 0' }}>{order.shop_name}</p></div>
          <div><p style={{ fontSize:'11px', color:'var(--text-muted)', margin:0 }}>Location</p><p style={{ fontWeight:600, margin:'2px 0 0 0' }}>{order.shop_location}</p></div>
          <div><p style={{ fontSize:'11px', color:'var(--text-muted)', margin:0 }}>Date</p><p style={{ fontWeight:600, margin:'2px 0 0 0' }}>{new Date(order.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p></div>
          <div><p style={{ fontSize:'11px', color:'var(--text-muted)', margin:0 }}>Status</p><span className={`badge badge-${order.status}`}>{order.status}</span></div>
        </div>

        {/* Add Product Section - Permanently Accessible */}
        <div style={{ background:'rgba(15, 23, 42, 0.04)', padding:'14px 16px', borderRadius:'14px', marginBottom:'20px', border:'1px solid var(--glass-border)' }}>
          <p style={{ fontSize:'13px', fontWeight:700, marginBottom:'10px', color:'var(--text)', display:'flex', alignItems:'center', gap:'6px' }}>
            <span>➕</span> Add New Product to Order
          </p>
          <div style={{ display:'flex', gap:'10px', flexWrap:'wrap', alignItems:'center' }}>
            <select 
              className="input-field" 
              value={selectedStockId} 
              onChange={e => setSelectedStockId(e.target.value)}
              style={{ flex:1, minWidth:'200px', fontSize:'13px', padding:'10px 14px' }}
            >
              <option value="">-- Select Product --</option>
              {availableStock.map(s => (
                <option key={s.id} value={s.id}>
                  {s.model_name} ({s.brand_name || 'Clock'}) - ₹{s.distributor_price || s.mrp}
                </option>
              ))}
            </select>
            <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
              <span style={{ fontSize:'12px', color:'var(--text-muted)', fontWeight:600 }}>Qty:</span>
              <input 
                type="number" 
                min="1" 
                value={addQty} 
                onChange={e => setAddQty(Math.max(1, parseInt(e.target.value) || 1))}
                className="input-field"
                style={{ width:'75px', padding:'9px', textAlign:'center', fontSize:'14px', fontWeight:600 }} 
              />
            </div>
            <button type="button" onClick={handleAddItem} className="btn-primary" style={{ padding:'10px 18px', fontSize:'13px', whiteSpace:'nowrap' }}>
              ＋ Add Item
            </button>
          </div>
        </div>

        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
          <h3 style={{ fontSize:'14px', fontWeight:600, margin:0, color:'var(--text-muted)' }}>ORDER ITEMS ({items.length})</h3>
        </div>

        {/* Order Items List */}
        <div style={{ display:'flex', flexDirection:'column', gap:'10px', marginBottom:'20px' }}>
          {items.length === 0 ? (
            <div style={{ padding:'20px', textAlign:'center', color:'var(--text-muted)', fontSize:'13px', border:'1px dashed var(--glass-border)', borderRadius:'12px' }}>
              No items in this order. Add an item above.
            </div>
          ) : (
            items.map((item, index) => {
              const subtotal = item.quantity * item.price_per_unit;
              return (
                <div key={item.id || `new-${index}`} style={{ display:'flex', alignItems:'center', gap:'12px', background:'rgba(15, 23, 42, 0.03)', borderRadius:'12px', padding:'12px', border:'1px solid rgba(15, 23, 42, 0.02)' }}>
                  {item.image_url ? (
                    <img src={item.image_url} alt="" style={{ width:'48px', height:'48px', borderRadius:'10px', objectFit:'cover' }} />
                  ) : (
                    <div style={{ width:'48px', height:'48px', borderRadius:'10px', background:'var(--glass)', border:'1px solid var(--glass-border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'20px' }}>🕐</div>
                  )}
                  
                  <div style={{ flex: 1, minWidth: '120px' }}>
                    <p style={{ fontWeight: 600, fontSize: '14px', margin: 0 }}>{item.model_name}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{item.brand_name || 'Clock'}</p>
                  </div>

                  {/* Price input */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Price/Unit</span>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', marginRight: '2px', color: 'var(--gold)', fontWeight: 600 }}>₹</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={item.price_per_unit}
                        onChange={(e) => handlePriceInput(index, e.target.value)}
                        style={{ width: '65px', padding: '4px', background: 'var(--secondary)', color: 'var(--text)', border: '1px solid var(--glass-border)', borderRadius: '6px', textAlign: 'center', fontSize: '12px', outline: 'none' }}
                      />
                    </div>
                  </div>

                  {/* Quantity controls */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Qty</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <button
                        type="button"
                        onClick={() => handleQtyChange(index, -1)}
                        style={{ width: '22px', height: '22px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'var(--secondary)', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleQtyInput(index, e.target.value)}
                        style={{ width: '42px', padding: '4px 2px', background: 'var(--secondary)', color: 'var(--text)', border: '1px solid var(--glass-border)', borderRadius: '6px', textAlign: 'center', fontSize: '12px', outline: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => handleQtyChange(index, 1)}
                        style={{ width: '22px', height: '22px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'var(--secondary)', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div style={{ textAlign: 'right', minWidth: '75px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Subtotal</span>
                    <p style={{ fontWeight: 700, color: 'var(--gold)', margin: 0, fontSize: '13px' }}>
                      ₹{parseFloat(subtotal).toLocaleString()}
                    </p>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    title="Remove item"
                    style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: '8px', padding: '6px 8px', cursor: 'pointer', fontSize: '13px' }}
                  >
                    🗑️
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer / Actions */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', paddingTop:'16px', borderTop:'1px solid var(--glass-border)', flexWrap:'wrap', gap:'12px' }}>
          <div>
            <p style={{ fontSize:'12px', color:'var(--text-muted)', margin:0 }}>Total Order Amount</p>
            <p style={{ fontSize:'24px', fontWeight:800, color:'var(--gold)', margin:0 }}>₹{parseFloat(newTotal).toLocaleString()}</p>
          </div>

          <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
            <button 
              type="button" 
              disabled={saving} 
              onClick={handleSaveChanges} 
              className="btn-outline" 
              style={{ padding:'10px 16px', fontSize:'13px' }}
            >
              💾 Save Items
            </button>

            {order.status === 'pending' && (
              <>
                <button 
                  type="button" 
                  disabled={saving} 
                  onClick={() => handleStatusUpdate('rejected')} 
                  className="btn-danger" 
                  style={{ padding:'10px 16px', fontSize:'13px' }}
                >
                  ✕ Reject
                </button>
                <button 
                  type="button" 
                  disabled={saving} 
                  onClick={() => handleStatusUpdate('approved')} 
                  className="btn-success" 
                  style={{ padding:'10px 16px', fontSize:'13px' }}
                >
                  ✓ Save & Approve
                </button>
              </>
            )}
          </div>
        </div>

      </motion.div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ status:'', search:'', date_from:'', date_to:'' });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
      const res = await getAllOrders(params);
      setOrders(res.data.data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleStatus = async (id, status) => {
    try {
      await updateOrderStatus(id, { status });
      toast.success(`Order ${status}!`);
      setSelected(null);
      fetchOrders();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update'); }
  };

  const counts = { all: orders.length, pending: orders.filter(o=>o.status==='pending').length, approved: orders.filter(o=>o.status==='approved').length, rejected: orders.filter(o=>o.status==='rejected').length };

  return (
    <div>
      <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} style={{ marginBottom:'28px' }}>
        <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'28px', fontWeight:800 }}><span className="gradient-text">Orders</span></h1>
        <p style={{ color:'var(--text-muted)', fontSize:'14px', marginTop:'4px' }}>Manage, edit, and approve shop orders</p>
      </motion.div>

      {/* Quick stats */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'24px', flexWrap:'wrap' }}>
        {[['All', counts.all, 'var(--accent)'], ['Pending', counts.pending, 'var(--warning)'], ['Approved', counts.approved, 'var(--success)'], ['Rejected', counts.rejected, 'var(--danger)']].map(([label, count, color]) => (
          <div key={label} className="glass-card-premium" style={{ padding:'14px 20px', display:'flex', gap:'10px', alignItems:'center', borderTop: `3px solid ${color}` }}>
            <span style={{ fontSize:'20px', width:'10px', height:'10px', borderRadius:'50%', background:color, display:'block' }} />
            <span style={{ fontSize:'13px', color:'var(--text-muted)' }}>{label}</span>
            <span style={{ fontSize:'20px', fontWeight:800 }}>{count}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card-premium" style={{ padding:'16px', marginBottom:'20px', display:'flex', gap:'12px', flexWrap:'wrap', alignItems:'center' }}>
        <input className="input-field" placeholder="🔍 Search orders, shop..." value={filters.search} onChange={e => setFilters(f=>({...f,search:e.target.value}))} style={{ maxWidth:'220px' }} />
        <select className="input-field" value={filters.status} onChange={e => setFilters(f=>({...f,status:e.target.value}))} style={{ maxWidth:'160px' }}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <input type="date" className="input-field" value={filters.date_from} onChange={e => setFilters(f=>({...f,date_from:e.target.value}))} style={{ maxWidth:'170px' }} />
        <input type="date" className="input-field" value={filters.date_to} onChange={e => setFilters(f=>({...f,date_to:e.target.value}))} style={{ maxWidth:'170px' }} />
        <button className="btn-outline" style={{ padding:'11px 16px', fontSize:'13px' }} onClick={() => setFilters({ status:'', search:'', date_from:'', date_to:'' })}>Clear</button>
      </div>

      {/* Table Grouped by Shop */}
      <div style={{ display:'flex', flexDirection:'column', gap:'24px' }}>
        {loading ? (
          <div className="glass-card" style={{ display:'flex', justifyContent:'center', padding:'60px' }}><div className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="glass-card" style={{ textAlign:'center', padding:'60px', color:'var(--text-muted)' }}>
            <p style={{ fontSize:'40px' }}>📋</p>
            <p style={{ marginTop:'12px' }}>No orders found</p>
          </div>
        ) : (
          Object.entries(
            orders.reduce((acc, order) => {
              if (!acc[order.shop_name]) acc[order.shop_name] = [];
              acc[order.shop_name].push(order);
              return acc;
            }, {})
          ).map(([shopName, shopOrders]) => (
            <div key={shopName} className="glass-card-premium" style={{ padding:'0', overflow:'hidden', marginBottom:'16px' }}>
              <div style={{ padding:'16px 20px', background:'rgba(15, 23, 42, 0.03)', borderBottom:'1px solid var(--glass-border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <h3 style={{ fontSize:'18px', fontWeight:700, margin:0, color:'var(--gold)' }}>{shopName}</h3>
                <span style={{ fontSize:'12px', color:'var(--text-muted)' }}>{shopOrders.length} Order(s)</span>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Location</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shopOrders.map((order, i) => (
                      <motion.tr key={order.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:i*0.03 }}
                        className="table-row-lift" style={{ cursor:'pointer' }} onClick={() => setSelected(order)}>
                        <td style={{ fontWeight:700 }}>#{order.order_number || order.display_id || order.id}</td>
                        <td style={{ color:'var(--text-muted)', fontSize:'12px' }}>{order.shop_location}</td>
                        <td>{(order.items||[]).length} item(s)</td>
                        <td style={{ color:'var(--gold)', fontWeight:700 }}>₹{parseFloat(order.total_amount||0).toLocaleString()}</td>
                        <td><span className={`badge badge-${order.status}`}>{order.status}</span></td>
                        <td style={{ color:'var(--text-muted)', fontSize:'12px' }}>{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display:'flex', gap:'6px' }}>
                            <button onClick={() => setSelected(order)} className="btn-outline" style={{ padding:'4px 8px', fontSize:'12px' }} title="Edit items">
                              ✏️ Edit
                            </button>
                            {order.status === 'pending' && (
                              <>
                                <button onClick={() => handleStatus(order.id, 'approved')} className="btn-success" style={{ padding:'6px 12px', fontSize:'12px' }}>✓</button>
                                <button onClick={() => handleStatus(order.id, 'rejected')} className="btn-danger" style={{ padding:'6px 12px', fontSize:'12px' }}>✕</button>
                              </>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <OrderDetailModal 
            order={selected} 
            onClose={() => setSelected(null)}
            onRefresh={fetchOrders}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

