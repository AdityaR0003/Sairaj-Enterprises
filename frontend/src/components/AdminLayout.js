import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { getNotifications, markNotificationsRead, markSingleNotificationRead } from '../services/api';
import RealClock from './RealClock';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/orders', label: 'Orders', icon: '📋' },
  { to: '/admin/stock', label: 'Stock', icon: '📦' },
  { to: '/admin/catalogues', label: 'Catalogue', icon: '📚' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Strict Protection: Redirect non-admin users immediately
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      toast.error('Access Restricted: Admin credentials required');
      logout();
      navigate('/', { replace: true });
    }
  }, [user, logout, navigate]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchNotifs = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const res = await getNotifications();
      setNotifications(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 12000);
    return () => clearInterval(interval);
  }, [fetchNotifs]);

  const handleMarkRead = async () => {
    try {
      await markNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotifClick = async (n) => {
    if (!n.is_read) {
      try {
        await markSingleNotificationRead(n.id);
        setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, is_read: 1 } : item));
      } catch (err) {
        console.error(err);
      }
    }
    setShowNotifs(false);
    navigate('/admin/orders');
  };

  const handleLogout = () => { logout(); navigate('/', { replace: true }); };
  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (!user || user.role !== 'admin') {
    return null;
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div style={{ padding:'20px 16px', borderBottom:'1px solid var(--glass-border)', display:'flex', alignItems:'center', gap:'12px', justifyContent: (collapsed && !isMobile) ? 'center' : 'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px', overflow:'hidden' }}>
          <RealClock size={36} showDigital={false} />
          {(!collapsed || isMobile) && (
            <div>
              <p style={{ fontSize:'13px', fontWeight:700, whiteSpace:'nowrap', fontFamily:'Playfair Display,serif', margin:0 }}>Sairaj Enterprises</p>
              <p style={{ fontSize:'10px', color:'var(--text-muted)', margin:0 }}>Admin Panel</p>
            </div>
          )}
        </div>
        {!isMobile && !collapsed && (
          <button onClick={() => setCollapsed(true)} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'16px', flexShrink:0 }}>‹</button>
        )}
        {isMobile && (
          <button onClick={() => setMobileMenuOpen(false)} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'20px' }}>✕</button>
        )}
      </div>

      {!isMobile && collapsed && (
        <button onClick={() => setCollapsed(false)} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'16px', padding:'8px', alignSelf:'center' }}>›</button>
      )}

      {/* Nav */}
      <nav style={{ flex:1, padding:'16px 10px', display:'flex', flexDirection:'column', gap:'6px', position: 'relative' }}>
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end} style={{ textDecoration: 'none' }} onClick={() => isMobile && setMobileMenuOpen(false)}>
            {({ isActive }) => (
              <div style={{
                display:'flex', alignItems:'center', gap:'12px', padding:'12px 14px', borderRadius:'14px', transition:'color 0.3s', justifyContent: (collapsed && !isMobile) ? 'center' : 'flex-start',
                position: 'relative',
                color: isActive ? '#fff' : 'var(--text-muted)',
                cursor: 'pointer'
              }}>
                {isActive && (
                  <motion.div layoutId="activeNavIndicator" style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, var(--accent), #4f46e5)', borderRadius:'14px', zIndex: 0, boxShadow:'0 8px 20px -6px rgba(99,102,241,0.4)' }} transition={{ type:'spring', stiffness:300, damping:26 }} />
                )}
                <span style={{ fontSize:'20px', flexShrink:0, position: 'relative', zIndex: 1 }}>{item.icon}</span>
                {(!collapsed || isMobile) && (
                  <span style={{ fontSize:'14px', fontWeight:600, whiteSpace:'nowrap', position: 'relative', zIndex: 1 }}>{item.label}</span>
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding:'16px 10px', borderTop:'1px solid var(--glass-border)' }}>
        {(!collapsed || isMobile) && (
          <div style={{ padding:'12px', borderRadius:'12px', background:'var(--glass)', marginBottom:'8px' }}>
            <p style={{ fontSize:'13px', fontWeight:600, margin:0 }}>{user?.username}</p>
            <p style={{ fontSize:'11px', color:'var(--text-muted)', margin:0 }}>Administrator</p>
          </div>
        )}
        <button onClick={handleLogout} style={{ width:'100%', padding:'10px', borderRadius:'12px', border:'1px solid rgba(255,61,113,0.3)', background:'rgba(255,61,113,0.1)', color:'var(--danger)', cursor:'pointer', fontFamily:'Outfit,sans-serif', fontWeight:600, fontSize:'13px', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}>
          <span>🚪</span>
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div style={{ display:'flex', minHeight:'100vh', width:'100%' }}>
      {/* Desktop Sidebar */}
      {!isMobile && (
        <motion.aside animate={{ width: collapsed ? 70 : 240 }} transition={{ type:'spring', stiffness:300, damping:30 }}
          style={{ background:'var(--secondary)', backdropFilter:'blur(20px)', borderRight:'1px solid var(--glass-border)', display:'flex', flexDirection:'column', position:'sticky', top:0, height:'100vh', overflow:'hidden', flexShrink:0, zIndex: 10 }}>
          {sidebarContent}
        </motion.aside>
      )}

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobile && mobileMenuOpen && (
          <div style={{ position:'fixed', inset:0, zIndex:1000, display:'flex' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={() => setMobileMenuOpen(false)}
              style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.5)', backdropFilter:'blur(4px)' }} />
            <motion.aside initial={{ x:-280 }} animate={{ x:0 }} exit={{ x:-280 }} transition={{ type:'spring', stiffness:300, damping:30 }}
              style={{ width:'280px', height:'100%', background:'var(--secondary)', borderRight:'1px solid var(--glass-border)', display:'flex', flexDirection:'column', position:'relative', zIndex:1001 }}>
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area with Header */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth: 0, width:'100%' }}>
        {/* Header Bar */}
        <header style={{ height:'64px', padding: isMobile ? '0 16px' : '0 28px', borderBottom:'1px solid var(--glass-border)', display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--secondary)', position:'sticky', top:0, zIndex: 9 }}>
          {/* Mobile Menu Toggle */}
          {isMobile ? (
            <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
              <button type="button" onClick={() => setMobileMenuOpen(true)} style={{ background:'var(--glass)', border:'1px solid var(--glass-border)', borderRadius:'10px', padding:'8px 12px', cursor:'pointer', fontSize:'18px' }}>
                ☰
              </button>
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                <RealClock size={28} showDigital={false} />
                <span style={{ fontSize:'14px', fontWeight:700, fontFamily:'Playfair Display, serif' }}>Sairaj</span>
              </div>
            </div>
          ) : <div />}

          {/* Notification Bell */}
          <div style={{ position:'relative' }}>
            <button 
              type="button"
              onClick={() => setShowNotifs(!showNotifs)}
              style={{ background:'var(--glass)', border:'1px solid var(--glass-border)', borderRadius:'12px', padding:'8px 12px', cursor:'pointer', display:'flex', alignItems:'center', gap:'8px', position:'relative', color:'var(--text)' }}
            >
              <span style={{ fontSize:'18px' }}>🔔</span>
              {!isMobile && <span style={{ fontSize:'12px', fontWeight:600 }}>Notifications</span>}
              {unreadCount > 0 && (
                <span style={{ background:'var(--danger)', color:'#fff', borderRadius:'50%', width:'20px', height:'20px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'11px', fontWeight:700 }}>
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            <AnimatePresence>
              {showNotifs && (
                <motion.div 
                  initial={{ opacity:0, y:10 }} 
                  animate={{ opacity:1, y:0 }} 
                  exit={{ opacity:0, y:10 }}
                  style={{
                    position:'absolute',
                    right:0,
                    top:'48px',
                    width: isMobile ? 'calc(100vw - 32px)' : '340px',
                    maxWidth: '340px',
                    background:'var(--secondary)',
                    border:'1px solid var(--glass-border)',
                    borderRadius:'16px',
                    boxShadow:'0 20px 40px rgba(0,0,0,0.3)',
                    zIndex: 100,
                    overflow:'hidden',
                    padding:'16px'
                  }}
                >
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px', borderBottom:'1px solid var(--glass-border)', paddingBottom:'10px' }}>
                    <h4 style={{ margin:0, fontSize:'14px', fontWeight:700 }}>Order Notifications</h4>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkRead} style={{ background:'none', border:'none', color:'var(--accent)', cursor:'pointer', fontSize:'12px', fontWeight:600 }}>
                        Mark all as read
                      </button>
                    )}
                  </div>

                  <div style={{ maxHeight:'320px', overflowY:'auto', display:'flex', flexDirection:'column', gap:'8px' }}>
                    {notifications.length === 0 ? (
                      <p style={{ fontSize:'12px', color:'var(--text-muted)', textAlign:'center', padding:'20px 0', margin:0 }}>
                        No order notifications yet
                      </p>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => handleNotifClick(n)}
                          style={{
                            padding:'10px 12px',
                            borderRadius:'10px',
                            background: !n.is_read ? 'rgba(79, 70, 229, 0.08)' : 'rgba(15,23,42,0.02)',
                            border: !n.is_read ? '1px solid rgba(79, 70, 229, 0.3)' : '1px solid var(--glass-border)',
                            cursor:'pointer',
                            transition:'all 0.2s'
                          }}
                        >
                          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                            <p style={{ fontSize:'12px', margin:0, fontWeight: !n.is_read ? 800 : 400, color: !n.is_read ? '#0f172a' : '#475569' }}>
                              {n.message}
                            </p>
                            {!n.is_read && <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:'var(--accent)', flexShrink:0, marginLeft:'6px' }} />}
                          </div>
                          <span style={{ fontSize:'10px', color:'var(--text-muted)', display:'block', marginTop:'4px' }}>
                            {new Date(n.created_at).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Main Content */}
        <main style={{ flex:1, padding: isMobile ? '16px' : '28px', overflowY:'auto', width:'100%' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
