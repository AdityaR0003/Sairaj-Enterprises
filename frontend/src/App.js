import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import './index.css';

import LoginPage from './pages/LoginPage';
import ShopDashboard from './pages/ShopDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminStock from './pages/AdminStock';
import CataloguePage from './pages/CataloguePage';
import AdminLayout from './components/AdminLayout';
import ClockWatermark from './components/ClockWatermark';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', height:'100vh', alignItems:'center', justifyContent:'center' }}><div className="spinner"/></div>;
  if (!user) return <Navigate to="/" replace />;
  if (role) {
    const uRole = user.role;
    const isShopRole = role === 'shop_owner' || role === 'shop';
    if (isShopRole && uRole !== 'shop' && uRole !== 'shop_owner') return <Navigate to="/" replace />;
    if (role === 'admin' && uRole !== 'admin') return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <ClockWatermark />
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#ffffff', color: '#1a1a2e', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', backdropFilter: 'blur(16px)', fontFamily: 'Outfit, sans-serif' },
            success: { iconTheme: { primary: '#00d68f', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ff3d71', secondary: '#fff' } },
          }}
        />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/shop" element={<PrivateRoute role="shop_owner"><ShopDashboard /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute role="admin"><AdminLayout /></PrivateRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="stock" element={<AdminStock />} />
            <Route path="catalogues" element={<CataloguePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
