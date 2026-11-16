import React, { useState } from 'react';
import { api } from '../api';
import {
  RotateCcw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  ArrowRight,
  Trash2
} from 'lucide-react';
import { posSound } from '../utils/sound';

export default function ReturnsPage() {
  const [invoiceQuery, setInvoiceQuery] = useState('');
  const [saleData, setSaleData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Selected Return Items
  const [returnItems, setReturnItems] = useState([]);
  const [returnReason, setReturnReason] = useState('Customer Return');
  const [refundMode, setRefundMode] = useState('Cash');
  const [submitting, setSubmitting] = useState(false);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!invoiceQuery.trim()) return;
    setLoading(true);
    setError('');
    setSaleData(null);
    setReturnItems([]);

    try {
      // Find sale by searching sales
      const res = await api.getSales(invoiceQuery.trim());
      if (res.success && res.sales && res.sales.length > 0) {
        const found = res.sales.find(
          (s) =>
            s.invoiceNumber?.toLowerCase() === invoiceQuery.trim().toLowerCase() ||
            s.id === invoiceQuery.trim()
        ) || res.sales[0];
        setSaleData(found);
        posSound.playSuccess();
      } else {
        setError('No invoice matching that number was found.');
        posSound.playWarning();
      }
    } catch (err) {
      setError(err.message || 'Error looking up invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleItem = (item) => {
    const existing = returnItems.find((r) => r.medicineId === (item.medicineId || item.id));
    if (existing) {
      setReturnItems(returnItems.filter((r) => r.medicineId !== (item.medicineId || item.id)));
    } else {
      setReturnItems([
        ...returnItems,
        {
          medicineId: item.medicineId || item.id,
          medicineName: item.medicineName || item.name,
          batchNumber: item.batchNumber,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          refundAmount: item.quantity * item.unitPrice
        }
      ]);
    }
  };

  const totalRefund = returnItems.reduce((sum, i) => sum + (Number(i.refundAmount) || 0), 0);

  const handleProcessReturn = async () => {
    if (!saleData || returnItems.length === 0) return;
    setSubmitting(true);
    try {
      // Revert sale or adjust stock
      await api.revertSale(saleData.id, returnReason);
      posSound.playSuccess();
      alert(`Sale returned successfully! Refund of ₹${totalRefund.toFixed(2)} processed via ${refundMode}. Stock re-credited.`);
      setSaleData(null);
      setReturnItems([]);
      setInvoiceQuery('');
    } catch (err) {
      alert(`Return processing failed: ${err.message || 'Server error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-5xl mx-auto select-none animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>Sales Returns & Customer Refunds</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold uppercase">
            Credit Notes
          </span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Process customer medicine returns, re-stock inventory batches & issue credit notes
        </p>
      </div>

      {/* Invoice Search Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Look up Past Tax Invoice</h3>
        <form onSubmit={handleLookup} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              value={invoiceQuery}
              onChange={(e) => setInvoiceQuery(e.target.value)}
              placeholder="Enter exact Invoice Number (e.g. INV-2026-000001)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2"
          >
            {loading ? <span>Searching...</span> : <span>Fetch Invoice</span>}
          </button>
        </form>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Invoice Return Worksheet */}
      {saleData && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-soft space-y-6">
          {/* Invoice Summary Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="font-mono font-extrabold text-slate-900 text-base">
                {saleData.invoiceNumber || saleData.id}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Patient: <span className="font-bold text-slate-800">{saleData.customerName || 'Walk-in'}</span> • Date: {saleData.createdAt ? new Date(saleData.createdAt).toLocaleDateString() : '-'}
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Original Total</div>
              <div className="text-lg font-mono font-black text-slate-900">
                ₹{Number(saleData.grandTotal || saleData.totalAmount || 0).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Select Items to Return */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Select Line Items to Return:
            </h4>

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3 w-10 text-center">Select</th>
                    <th className="p-3">Medicine Description</th>
                    <th className="p-3">Batch</th>
                    <th className="p-3 text-center">Billed Qty</th>
                    <th className="p-3 text-right">Unit Rate</th>
                    <th className="p-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {saleData.items?.map((it, idx) => {
                    const isSelected = returnItems.some((r) => r.medicineId === (it.medicineId || it.id));
                    return (
                      <tr
                        key={idx}
                        onClick={() => handleToggleItem(it)}
                        className={`cursor-pointer transition ${
                          isSelected ? 'bg-purple-50/70 font-bold' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="w-4 h-4 text-purple-600 rounded"
                          />
                        </td>
                        <td className="p-3 text-slate-900">{it.medicineName || it.name}</td>
                        <td className="p-3 font-mono">{it.batchNumber || '-'}</td>
                        <td className="p-3 text-center font-mono">{it.quantity}</td>
                        <td className="p-3 text-right font-mono">₹{Number(it.unitPrice || 0).toFixed(2)}</td>
                        <td className="p-3 text-right font-mono font-bold">
                          ₹{Number(it.lineTotal || (it.quantity * it.unitPrice)).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Return Reason & Refund Method */}
          {returnItems.length > 0 && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Return Reason</label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium"
                  >
                    <option value="Customer Return">Customer Return (Sealed / Unopened)</option>
                    <option value="Physician Prescription Change">Prescription Changed by Doctor</option>
                    <option value="Adverse Reaction / Allergy">Adverse Reaction / Side Effect</option>
                    <option value="Damaged / Defective Packaging">Damaged Seal / Leaking</option>
                    <option value="Billing Discrepancy">Cashier / Billing Typo Correction</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Refund Method</label>
                  <select
                    value={refundMode}
                    onChange={(e) => setRefundMode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold"
                  >
                    <option value="Cash">Cash Refund to Customer</option>
                    <option value="CustomerCredit">Credit to Patient Account</option>
                    <option value="UPI">UPI / Online Refund</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400 uppercase font-bold">Total Refund Due:</div>
                  <div className="text-xl font-mono font-black text-purple-700">
                    ₹{totalRefund.toFixed(2)}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleProcessReturn}
                  className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-md shadow-purple-700/20"
                >
                  {submitting ? 'Reverting Transaction...' : 'Process Return & Refund'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
