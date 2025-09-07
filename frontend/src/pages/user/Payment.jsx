import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderAPI } from '../../utils/api';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import LoadingSpinner from '../../components/LoadingSpinner';
import Alert from '../../components/Alert';

const Payment = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await orderAPI.getById(orderId);
      setOrder(response.data.data);
    } catch (error) {
      setError('Pesanan tidak ditemukan');
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (order.status !== 'pending') {
      return;
    }

    setPaymentLoading(true);
    setError('');

    try {
      const response = await orderAPI.createPayment(orderId);
      const { payment_token } = response.data.data;

      // Initialize Midtrans Snap
      if (window.snap) {
        window.snap.pay(payment_token, {
          onSuccess: (result) => {
            console.log('Payment success:', result);
            // Refresh order data
            fetchOrder();
            // Show success message
            setError('');
          },
          onPending: (result) => {
            console.log('Payment pending:', result);
            // Refresh order data
            fetchOrder();
          },
          onError: (result) => {
            console.log('Payment error:', result);
            setError('Pembayaran gagal. Silakan coba lagi.');
          },
          onClose: () => {
            console.log('Payment popup closed');
          }
        });
      } else {
        setError('Service pembayaran tidak tersedia. Silakan refresh halaman.');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Gagal membuat pembayaran');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Pesanan Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/transactions')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md"
          >
            Lihat Riwayat Transaksi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pembayaran</h1>
          <p className="text-gray-600">Selesaikan pembayaran untuk menyelesaikan pesanan Anda</p>
        </div>

        {error && !loading && (
          <div className="mb-6">
            <Alert type="error" message={error} onClose={() => setError('')} />
          </div>
        )}

        {/* Order Details Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Status Bar */}
          <div className={`px-6 py-4 ${getStatusColor(order?.status)} border-b`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="font-semibold capitalize">
                  Status: {order?.status === 'pending' ? 'Menunggu Pembayaran' : 
                           order?.status === 'success' ? 'Berhasil' :
                           order?.status === 'failed' ? 'Gagal' : order?.status}
                </span>
              </div>
              <span className="text-sm">
                Order ID: {order?.id}
              </span>
            </div>
          </div>

          <div className="p-6">
            {/* Order Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Detail Pesanan</h3>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm text-gray-600">Game</dt>
                    <dd className="text-sm font-medium text-gray-900">{order?.product_name}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-600">Username Game</dt>
                    <dd className="text-sm font-medium text-gray-900">{order?.game_username}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-600">Tanggal Pesanan</dt>
                    <dd className="text-sm font-medium text-gray-900">{formatDate(order?.created_at)}</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Detail Pembayaran</h3>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm text-gray-600">Total Pembayaran</dt>
                    <dd className="text-lg font-bold text-blue-600">{formatCurrency(order?.total_amount)}</dd>
                  </div>
                  {order?.payment_method && (
                    <div>
                      <dt className="text-sm text-gray-600">Metode Pembayaran</dt>
                      <dd className="text-sm font-medium text-gray-900 capitalize">{order.payment_method}</dd>
                    </div>
                  )}
                  {order?.midtrans_transaction_id && (
                    <div>
                      <dt className="text-sm text-gray-600">Transaction ID</dt>
                      <dd className="text-sm font-medium text-gray-900">{order.midtrans_transaction_id}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            {/* Items List */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Item yang Dibeli</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {order?.items?.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2">
                    <div>
                      <span className="text-sm font-medium text-gray-900">{item.item_name}</span>
                      <span className="text-sm text-gray-500 ml-2">x {item.quantity}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-semibold text-gray-900">Total</span>
                    <span className="text-lg font-bold text-blue-600">
                      {formatCurrency(order?.total_amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Button */}
            <div className="flex flex-col space-y-4">
              {order?.status === 'pending' && (
                <button
                  onClick={handlePayment}
                  disabled={paymentLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {paymentLoading && <LoadingSpinner size="small" className="mr-2" />}
                  {paymentLoading ? 'Memproses...' : 'Bayar Sekarang'}
                </button>
              )}

              {order?.status === 'success' && (
                <div className="text-center">
                  <div className="bg-green-100 text-green-800 py-3 px-6 rounded-lg mb-4">
                    <svg className="w-6 h-6 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <p className="font-semibold">Pembayaran Berhasil!</p>
                    <p className="text-sm">Item akan segera masuk ke akun game Anda</p>
                  </div>
                </div>
              )}

              {order?.status === 'failed' && (
                <div className="text-center">
                  <div className="bg-red-100 text-red-800 py-3 px-6 rounded-lg mb-4">
                    <svg className="w-6 h-6 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <p className="font-semibold">Pembayaran Gagal</p>
                    <p className="text-sm">Silakan hubungi customer service untuk bantuan</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate('/transactions')}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-medium"
                >
                  Lihat Riwayat Transaksi
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-800 py-2 px-4 rounded-lg font-medium"
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Butuh Bantuan?</h3>
          <p className="text-blue-800 text-sm mb-4">
            Jika Anda mengalami masalah dengan pembayaran atau tidak menerima item yang dibeli, 
            silakan hubungi customer service kami.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a 
              href="#"
              className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Live Chat
            </a>
            <a 
              href="#"
              className="inline-flex items-center justify-center px-4 py-2 bg-white text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50 text-sm font-medium"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email Support
            </a>
          </div>
        </div>
      </div>

      {/* Midtrans Snap Script */}
      <script 
        src="https://app.sandbox.midtrans.com/snap/snap.js" 
        data-client-key="your-client-key-here"
      ></script>
    </div>
  );
};

export default Payment;