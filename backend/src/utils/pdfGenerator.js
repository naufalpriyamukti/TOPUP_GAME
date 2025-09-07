const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Order = require('../models/Order');
const User = require('../models/User');

class PDFGenerator {
  static async generateOrderReport() {
    const doc = new PDFDocument();
    const fileName = `laporan-transaksi-${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../../uploads', fileName);
    
    // Pipe PDF to file
    doc.pipe(fs.createWriteStream(filePath));
    
    // Header
    doc.fontSize(20)
       .text('DFN STORE', 50, 50)
       .fontSize(16)
       .text('Laporan Transaksi', 50, 80)
       .fontSize(12)
       .text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, 50, 100);
    
    // Get orders data
    const orders = await Order.findAll();
    const totalUsers = await User.count();
    const totalRevenue = await Order.getTotalRevenue();
    const totalOrders = await Order.count();
    
    // Summary section
    doc.fontSize(14)
       .text('RINGKASAN', 50, 140)
       .fontSize(11)
       .text(`Total Pengguna: ${totalUsers}`, 50, 165)
       .text(`Total Pesanan: ${totalOrders}`, 50, 185)
       .text(`Total Pendapatan: Rp ${totalRevenue.toLocaleString('id-ID')}`, 50, 205);
    
    // Orders table header
    let yPosition = 250;
    doc.fontSize(12)
       .text('DETAIL TRANSAKSI', 50, yPosition);
    
    yPosition += 30;
    doc.fontSize(9)
       .text('ID', 50, yPosition)
       .text('Username', 100, yPosition)
       .text('Produk', 180, yPosition)
       .text('Username Game', 250, yPosition)
       .text('Total', 350, yPosition)
       .text('Status', 420, yPosition)
       .text('Tanggal', 480, yPosition);
    
    // Draw line
    yPosition += 15;
    doc.moveTo(50, yPosition)
       .lineTo(550, yPosition)
       .stroke();
    
    // Orders data
    yPosition += 10;
    for (const order of orders) {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }
      
      doc.fontSize(8)
         .text(order.id.toString(), 50, yPosition)
         .text(order.username || '-', 100, yPosition)
         .text(order.product_name || '-', 180, yPosition)
         .text(order.game_username, 250, yPosition)
         .text(`Rp ${parseFloat(order.total_amount).toLocaleString('id-ID')}`, 350, yPosition)
         .text(order.status, 420, yPosition)
         .text(new Date(order.created_at).toLocaleDateString('id-ID'), 480, yPosition);
      
      yPosition += 20;
    }
    
    // Footer
    doc.fontSize(8)
       .text(`Dibuat otomatis oleh DFN Store - ${new Date().toLocaleString('id-ID')}`, 50, 750);
    
    doc.end();
    
    return fileName;
  }
  
  static async generateRevenueReport() {
    const doc = new PDFDocument();
    const fileName = `laporan-pendapatan-${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../../uploads', fileName);
    
    doc.pipe(fs.createWriteStream(filePath));
    
    // Header
    doc.fontSize(20)
       .text('DFN STORE', 50, 50)
       .fontSize(16)
       .text('Laporan Pendapatan', 50, 80)
       .fontSize(12)
       .text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, 50, 100);
    
    // Get revenue data
    const revenueByMonth = await Order.getRevenueByMonth();
    const totalRevenue = await Order.getTotalRevenue();
    
    // Summary
    doc.fontSize(14)
       .text('TOTAL PENDAPATAN', 50, 140)
       .fontSize(20)
       .text(`Rp ${totalRevenue.toLocaleString('id-ID')}`, 50, 165);
    
    // Monthly revenue
    let yPosition = 220;
    doc.fontSize(14)
       .text('PENDAPATAN PER BULAN', 50, yPosition);
    
    yPosition += 30;
    doc.fontSize(11);
    
    for (const monthData of revenueByMonth) {
      const month = new Date(monthData.month).toLocaleDateString('id-ID', { 
        year: 'numeric', 
        month: 'long' 
      });
      const revenue = parseFloat(monthData.revenue);
      
      doc.text(`${month}: Rp ${revenue.toLocaleString('id-ID')}`, 50, yPosition);
      yPosition += 25;
      
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }
    }
    
    doc.end();
    
    return fileName;
  }
}

module.exports = PDFGenerator;