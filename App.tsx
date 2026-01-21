import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Plans from './pages/Plans';
import Subscriptions from './pages/Subscriptions';
import Payments from './pages/Payments';
import Layout from './components/Layout';

// Simple Auth Guard
const ProtectedRoute = () => {
  const session = localStorage.getItem('sc_session');
  return session ? <Outlet /> : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/clientes" element={<Customers />} />
            <Route path="/planos" element={<Plans />} />
            <Route path="/assinaturas" element={<Subscriptions />} />
            <Route path="/pagamentos" element={<Payments />} />
          </Route>
        </Route>
      </Routes>
    </HashRouter>
  );
}
