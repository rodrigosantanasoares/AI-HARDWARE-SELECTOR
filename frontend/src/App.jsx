import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';

const HomePage         = lazy(() => import('./pages/HomePage'));
const LoginPage        = lazy(() => import('./pages/LoginPage'));
const CatalogPage      = lazy(() => import('./pages/CatalogPage'));
const ComparePage      = lazy(() => import('./pages/ComparePage'));
const WizardPage       = lazy(() => import('./pages/WizardPage'));
const HardwareDetailPage = lazy(() => import('./pages/HardwareDetailPage'));
const AdminDashboard   = lazy(() => import('./pages/admin/AdminDashboard'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-500" />
        <p className="text-slate-400 text-sm">Carregando...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: 'Inter, sans-serif', fontSize: '14px' },
            success: { iconTheme: { primary: '#06b6d4', secondary: '#fff' } },
          }}
        />
        <Navbar />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/"            element={<HomePage />} />
            <Route path="/login"       element={<LoginPage />} />
            <Route path="/catalog"     element={<CatalogPage />} />
            <Route path="/compare"     element={<ComparePage />} />
            <Route path="/wizard"      element={<WizardPage />} />
            <Route path="/hardware/:id" element={<HardwareDetailPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
