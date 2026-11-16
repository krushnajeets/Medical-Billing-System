import React, { useEffect } from 'react';
import { Percent, X, Receipt } from 'lucide-react';
import { posSound } from '../utils/sound';

export default function TaxBifurcationModal({
  isOpen,
  onClose,
  cartItems,
  subtotal,
  taxableAmount,
  cgstAmount,
  sgstAmount,
  totalTax,
  grandTotal
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fade-in select-none">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-inner">
              <Percent className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight text-white">
                GST Tax Bifurcation
              </h3>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Itemized statutory CGST & SGST output tax ledger
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition btn-tactile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Table */}
        <div className="p-6 space-y-5 text-xs font-mono max-h-[60vh] overflow-y-auto bg-slate-50">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-xs">
                  <th className="py-3 px-3.5">Item Description</th>
                  <th className="py-3 px-2 text-right">Taxable (₹)</th>
                  <th className="py-3 px-2 text-center">GST %</th>
                  <th className="py-3 px-2 text-right">CGST</th>
                  <th className="py-3 px-2 text-right">SGST</th>
                  <th className="py-3 px-3.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {cartItems.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-slate-400 font-sans text-xs">
                      No items in current register. Add medicines with F2/F3.
                    </td>
                  </tr>
                ) : (
                  cartItems.map((it, idx) => {
                    const lineTotal = it.lineTotal || (it.quantity * it.unitPrice);
                    const rate = it.gstRate || 12;
                    const baseVal = lineTotal / (1 + rate / 100);
                    const totalGst = lineTotal - baseVal;
                    const halfGst = totalGst / 2;

                    return (
                      <tr key={idx} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-3.5 font-sans font-bold text-slate-900 text-xs truncate max-w-[140px]">
                          {it.medicineName || it.name}
                        </td>
                        <td className="py-3.5 px-2 text-right">₹{baseVal.toFixed(2)}</td>
                        <td className="py-3.5 px-2 text-center text-slate-600 font-bold">{rate}%</td>
                        <td className="py-3.5 px-2 text-right text-slate-600">₹{halfGst.toFixed(2)}</td>
                        <td className="py-3.5 px-2 text-right text-slate-600">₹{halfGst.toFixed(2)}</td>
                        <td className="py-3.5 px-3.5 text-right font-extrabold text-slate-900">
                          ₹{lineTotal.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Grand Summary */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm space-y-3 font-sans">
            <div className="flex justify-between text-slate-600 text-xs">
              <span>Gross Taxable Base:</span>
              <span className="font-bold font-mono text-slate-900">₹{taxableAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-xs">
              <span>Central GST (CGST Output):</span>
              <span className="font-bold font-mono text-slate-900">₹{cgstAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-xs">
              <span>State GST (SGST Output):</span>
              <span className="font-bold font-mono text-slate-900">₹{sgstAmount.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between text-sm font-extrabold text-slate-900">
              <span>Total Statutory GST:</span>
              <span className="font-mono text-emerald-700">₹{totalTax.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>Compliant with Indian CGST / SGST Rules</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold font-sans transition btn-tactile"
          >
            Close (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
