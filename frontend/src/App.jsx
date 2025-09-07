import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User pages
import Home from './pages/user/Home';
import ProductDetail from './pages/user/ProductDetail';
import Payment from './pages/user/Payment';
import Transactions from './pages/user/Transactions';
import Profile from './pages/user/Profile';

// Admin pages
import Dashboard from './pages/admin/Dashboard';
import Products from './pages/admin/Products';
import Items from './pages/admin/Items';
import Orders from './pages/admin/Orders';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Routes>
            {/* Admin routes - no navbar/footer */}
            <Route 
              path="/admin/*" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <Routes>
                    <Route path="/" element={<Navigate to="/admin/dashboard" />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/items" element={<Items />} />
                    <Route path="/orders" element={<Orders />} />
                  </Routes>
                </ProtectedRoute>
              } 
            />
            
            {/* Regular routes with navbar/footer */}
            <Route
              path="/*"
              element={
                <>
                  <Navbar />
                  <main className="flex-grow">
                    <Routes>
                      {/* Public routes */}
                      <Route path="/" element={<Home />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      
                      {/* Auth routes */}
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      
                      {/* Protected routes */}
                      <Route 
                        path="/payment/:orderId" 
                        element={
                          <ProtectedRoute>
                            <Payment />
                          </ProtectedRoute>
                        } 
                      />
                      <Route 
                        path="/transactions" 
                        element={
                          <ProtectedRoute>
                            <Transactions />
                          </ProtectedRoute>
                        } 
                      />
                      <Route 
                        path="/profile" 
                        element={
                          <ProtectedRoute>
                            <Profile />
                          </ProtectedRoute>
                        } 
                      />
                    </Routes>
                  </main>
                  <Footer />
                </>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
