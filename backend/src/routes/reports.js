const express = require('express');
const PDFGenerator = require('../utils/pdfGenerator');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { successResponse, errorResponse } = require('../utils/response');
const path = require('path');

const router = express.Router();

// Generate and download transaction report
router.get('/orders', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const fileName = await PDFGenerator.generateOrderReport();
    const filePath = path.join(__dirname, '../../uploads', fileName);
    
    res.download(filePath, 'laporan-transaksi.pdf', (err) => {
      if (err) {
        console.error('Error downloading file:', err);
        errorResponse(res, 'Gagal mengunduh laporan', 500);
      }
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    errorResponse(res, 'Gagal membuat laporan PDF', 500);
  }
});

// Generate and download revenue report
router.get('/revenue', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const fileName = await PDFGenerator.generateRevenueReport();
    const filePath = path.join(__dirname, '../../uploads', fileName);
    
    res.download(filePath, 'laporan-pendapatan.pdf', (err) => {
      if (err) {
        console.error('Error downloading file:', err);
        errorResponse(res, 'Gagal mengunduh laporan', 500);
      }
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    errorResponse(res, 'Gagal membuat laporan PDF', 500);
  }
});

module.exports = router;