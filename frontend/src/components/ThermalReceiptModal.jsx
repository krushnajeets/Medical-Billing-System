import React, { useState, useEffect } from 'react';
import { Printer, Download, X, CheckCircle2, QrCode } from 'lucide-react';
import { api } from '../api';
import { generateQRCodeSVG } from '../utils/qr';

export default function ThermalReceiptModal({ sale, onClose }) {
  const [paperWidth, setPaperWidth] = useState('80mm'); // 80mm or 58mm
  const [storeSettings, setStoreSettings] = useState(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.getSettings();
        if (res.success && res.settings) {
          setStoreSettings(res.settings);
        }
      } catch (err) {
        console.error('Failed to load store settings for receipt:', err);
      }
    }
    loadSettings();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (!sale) return null;

  const storeName = storeSettings?.storeName || 'AAROGYAM PHARMACY & CLINIC';
  const tagline = storeSettings?.tagline || 'Retail Pharmacy & Surgical Care';
  const address = storeSettings?.address || 'Shop #4, Galaxy Complex, Station Road';
  const phone = storeSettings?.phone || '+91 98765 43210';
  const gstin = storeSettings?.gstin || '27AAAAA0000A1Z5';
  const dlNumber = storeSettings?.drugLicense || 'MH-MZ4-142857 / 142858';
  const upiVpa = storeSettings?.upiVpa || 'aarogyam@upi';

  const items = sale.items || [];
  const subtotal = Number(sale.subtotal || 0);
  const discount = Number(sale.discountAmount || sale.discount || 0);
  const tax = Number(sale.taxAmount || sale.tax || 0);
  const grandTotal = Number(sale.grandTotal || sale.totalAmount || 0);
  const roundOff = Number(sale.roundOff || 0);
  const paymentMode = sale.paymentMode || 'Cash';
  const invoiceNumber = sale.invoiceNumber || sale.id || 'INV-000000';
  const saleDate = sale.createdAt
    ? new Date(sale.createdAt).toLocaleString('en-IN')
    : new Date().toLocaleString('en-IN');

  // Generate UPI QR Code string for receipt verification / payment
  const upiQrString = `upi://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(storeName)}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent(invoiceNumber)}`;
  const qrSvg = generateQRCodeSVG(upiQrString, 90);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Controls (No-Print) */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">Thermal Receipt Preview</h3>
          </div>

          <div className="flex items-center gap-2">
            {/* 80mm vs 58mm Switcher */}
            <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-[11px] font-mono">
              <button
                onClick={() => setPaperWidth('80mm')}
                className={`px-2.5 py-1 rounded-md transition ${
                  paperWidth === '80mm'
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                80mm
              </button>
              <button
                onClick={() => setPaperWidth('58mm')}
                className={`px-2.5 py-1 rounded-md transition ${
                  paperWidth === '58mm'
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                58mm
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Receipt Container */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-100 flex justify-center">
          <div
            id="printable-receipt"
            style={{ width: paperWidth === '80mm' ? '320px' : '240px' }}
            className="thermal-paper p-4 bg-white shadow-md border border-slate-200 text-black text-[11px] leading-tight select-text"
          >
            {/* Store Header */}
            <div className="text-center space-y-0.5 border-b border-dashed border-black pb-2.5 mb-2.5">
              <div className="font-black text-sm tracking-tight uppercase">
                {storeName}
              </div>
              <div className="text-[10px] font-medium">{tagline}</div>
              <div className="text-[10px]">{address}</div>
              <div className="text-[10px]">Ph: {phone}</div>
              <div className="text-[10px] font-mono font-bold">
                GSTIN: {gstin}
              </div>
              <div className="text-[9px]">D.L. No: {dlNumber}</div>
            </div>

            {/* Bill Meta */}
            <div className="text-[10px] space-y-0.5 border-b border-dashed border-black pb-2 mb-2 font-mono">
              <div className="flex justify-between">
                <span>INVOICE:</span>
                <span className="font-bold">{invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>DATE:</span>
                <span>{saleDate}</span>
              </div>
              {sale.customerName && (
                <div className="flex justify-between">
                  <span>PATIENT:</span>
                  <span className="font-bold uppercase truncate max-w-[150px]">
                    {sale.customerName}
                  </span>
                </div>
              )}
              {sale.doctorName && (
                <div className="flex justify-between">
                  <span>DOCTOR:</span>
                  <span className="truncate max-w-[150px]">
                    Dr. {sale.doctorName}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>MODE:</span>
                <span className="font-bold uppercase">{paymentMode}</span>
              </div>
            </div>

            {/* Items Table */}
            <div className="border-b border-dashed border-black pb-2 mb-2">
              <div className="flex justify-between font-mono font-bold text-[9px] border-b border-black pb-1 mb-1">
                <span className="flex-1">ITEM (BATCH/EXP)</span>
                <span className="w-8 text-right">QTY</span>
                <span className="w-12 text-right">RATE</span>
                <span className="w-14 text-right">AMT(₹)</span>
              </div>

              <div className="space-y-1.5 font-mono text-[10px]">
                {items.map((it, idx) => (
                  <div key={idx}>
                    <div className="font-bold truncate">{it.medicineName || it.name}</div>
                    <div className="flex justify-between text-[9px] text-gray-700">
                      <span className="truncate max-w-[140px]">
                        B:{it.batchNumber || '-'} Exp:{it.expiryDate || '-'}
                      </span>
                      <span className="w-8 text-right font-bold">{it.quantity}</span>
                      <span className="w-12 text-right">
                        {Number(it.unitPrice || it.rate || 0).toFixed(2)}
                      </span>
                      <span className="w-14 text-right font-bold">
                        {Number(it.lineTotal || (it.quantity * (it.unitPrice || 0))).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals Summary */}
            <div className="space-y-1 border-b border-dashed border-black pb-2 mb-2 font-mono text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-gray-800">
                  <span>Discount:</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST Tax (CGST+SGST):</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              {roundOff !== 0 && (
                <div className="flex justify-between text-[10px] text-gray-700">
                  <span>Round-off:</span>
                  <span>₹{roundOff.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-sm border-t border-black pt-1 mt-1">
                <span>NET PAYABLE:</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* UPI QR & Barcode Section */}
            <div className="text-center py-1 border-b border-dashed border-black mb-2">
              <div
                className="flex justify-center mb-1"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <div className="text-[9px] font-mono font-semibold">
                Scan to Pay / Verify UPI
              </div>
            </div>

            {/* Footer Notice */}
            <div className="text-center text-[9px] space-y-0.5 leading-tight">
              <p className="font-bold">Thank You! Get Well Soon!</p>
              <p>Medicines once sold cannot be returned without bill.</p>
              <p className="font-mono text-[8px] text-gray-600 pt-1">
                * Computer Generated Tax Invoice *
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions (No-Print) */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between no-print gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
          >
            Close
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
