import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { productAPI, orderAPI } from '../../utils/api';
import { formatCurrency, getImageUrl } from '../../utils/helpers';
import LoadingSpinner from '../../components/LoadingSpinner';
import Alert from '../../components/Alert';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [gameUsername, setGameUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await productAPI.getWithItems(id);
      setProduct(response.data.data);
    } catch (error) {
      setError('Produk tidak ditemukan');
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemToggle = (item) => {
    setSelectedItems(prev => {
      const existingIndex = prev.findIndex(selected => selected.item_id === item.id);
      
      if (existingIndex >= 0) {
        // Remove item
        return prev.filter(selected => selected.item_id !== item.id);
      } else {
        // Add item
        return [...prev, {
          item_id: item.id,
          quantity: 1,
          name: item.name,
          price: item.price
        }];
      }
    });
  };

  const handleQuantityChange = (itemId, quantity) => {
    if (quantity < 1) return;
    
    setSelectedItems(prev => 
      prev.map(item => 
        item.item_id === itemId 
          ? { ...item, quantity: parseInt(quantity) }
          : item
      )
    );
  };

  const getTotalAmount = () => {
    return selectedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/product/${id}` } } });
      return;
    }

    if (selectedItems.length === 0) {
      setError('Pilih minimal 1 item untuk checkout');
      return;
    }

    if (!gameUsername.trim()) {
      setError('Username game wajib diisi');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const orderData = {
        product_id: parseInt(id),
        game_username: gameUsername.trim(),
        items: selectedItems
      };

      const response = await orderAPI.create(orderData);
      const order = response.data.data;

      // Redirect to payment page
      navigate(`/payment/${order.id}`);
    } catch (error) {
      setError(error.response?.data?.message || 'Gagal membuat pesanan');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Produk Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex mb-8" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600"
              >
                Beranda
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                <span className="ml-1 md:ml-2 text-sm font-medium text-gray-500">{product?.name}</span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="h-64 bg-gray-200">
                <img
                  src={getImageUrl(product?.image) || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'}
                  alt={product?.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80';
                  }}
                />
              </div>
              <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">{product?.name}</h1>
                <p className="text-gray-600 mb-4">{product?.description}</p>
                
                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Proses otomatis dalam hitungan menit</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <span>Transaksi 100% aman</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Customer support 24/7</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Pilih Paket & Masukkan Data</h2>

              {error && (
                <div className="mb-6">
                  <Alert type="error" message={error} onClose={() => setError('')} />
                </div>
              )}

              {/* Game Username Input */}
              <div className="mb-6">
                <label htmlFor="gameUsername" className="block text-sm font-medium text-gray-700 mb-2">
                  ID/Username Game *
                </label>
                <input
                  type="text"
                  id="gameUsername"
                  value={gameUsername}
                  onChange={(e) => setGameUsername(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan ID/Username game Anda"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Pastikan ID/Username benar agar top up berhasil masuk ke akun Anda
                </p>
              </div>

              {/* Items Selection */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Pilih Paket</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {product?.items?.map((item) => {
                    const isSelected = selectedItems.some(selected => selected.item_id === item.id);
                    const selectedItem = selectedItems.find(selected => selected.item_id === item.id);

                    return (
                      <div
                        key={item.id}
                        className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleItemToggle(item)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-gray-900">{item.name}</h4>
                            <p className="text-sm text-gray-600">{item.description}</p>
                            <p className="text-lg font-bold text-blue-600 mt-1">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                          <div className="ml-4">
                            {isSelected ? (
                              <div className="flex items-center space-x-2">
                                <input
                                  type="number"
                                  min="1"
                                  value={selectedItem?.quantity || 1}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    handleQuantityChange(item.id, e.target.value);
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-16 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                              </div>
                            ) : (
                              <div className="w-6 h-6 border-2 border-gray-300 rounded"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Summary */}
              {selectedItems.length > 0 && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3">Ringkasan Pesanan</h3>
                  {selectedItems.map((item) => (
                    <div key={item.item_id} className="flex justify-between items-center py-2">
                      <span className="text-sm text-gray-600">
                        {item.name} x {item.quantity}
                      </span>
                      <span className="text-sm font-semibold">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-900">Total</span>
                      <span className="text-lg font-bold text-blue-600">
                        {formatCurrency(getTotalAmount())}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                disabled={processing || selectedItems.length === 0 || !gameUsername.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {processing && <LoadingSpinner size="small" className="mr-2" />}
                {processing ? 'Memproses...' : 'Checkout Sekarang'}
              </button>

              {!isAuthenticated && (
                <p className="mt-2 text-sm text-gray-500 text-center">
                  Anda akan diminta untuk login terlebih dahulu
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;