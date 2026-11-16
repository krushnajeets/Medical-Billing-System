import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { CreditCard, X, DollarSign, ArrowRight, CheckCircle2 } from 'lucide-react';
import { posSound } from '../utils/sound';

export default function AccountLedgerModal({ isOpen, onClose }) {
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    async function load() {
      try {
        setLoading(true);
        const [cRes, sRes] = await Promise.all([api.getCustomers(), api.getSuppliers()]);
        if (cRes.success) setCustomers(cRes.customers || []);
        if (sRes.success) setSuppliers(sRes.suppliers || []);
      } catch (err) {
        console.error('Failed to load ledger:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const dueCustomers = customers.filter((c) => Number(c.currentCredit || 0) > 0);
  const dueSuppliers = suppliers.filter((s) => Number(s.currentBalance || 0) > 0);

  const totalCustomerReceivables = dueCustomers.reduce((sum, c) => sum + Number(c.currentCredit || 0), 0);
  const totalSupplierPayables = dueSuppliers.reduce((sum, s) => sum + Number(s.currentBalance || 0), 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fade-in select-none">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-scale-in">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-inner">
              <CreditCard className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight text-white">Party Account Outstanding Ledger</h3>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Receivables from patients & Payables to pharmaceutical distributors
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

        {/* Summary Banners */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 grid grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 shadow-xs">
            <span className="text-xs text-amber-800 font-sans font-bold uppercase tracking-wide">
              Total Receivables (Khata)
            </span>
            <div className="text-2xl font-black text-amber-950 mt-1.5 font-mono">
              ₹{totalCustomerReceivables.toFixed(2)}
            </div>
            <div className="text-xs text-amber-700 font-sans font-medium mt-1">
              Across {dueCustomers.length} Patient Accounts
            </div>
          </div>

          <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 shadow-xs">
            <span className="text-xs text-rose-800 font-sans font-bold uppercase tracking-wide">
              Total Payables (Distributors)
            </span>
            <div className="text-2xl font-black text-rose-950 mt-1.5 font-mono">
              ₹{totalSupplierPayables.toFixed(2)}
            </div>
            <div className="text-xs text-rose-700 font-sans font-medium mt-1">
              Across {dueSuppliers.length} Wholesale Vendors
            </div>
          </div>
        </div>

        {/* Breakdown Lists */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1 bg-slate-50">
          {/* Patients with Due */}
          <div className="space-y-3">
            <div className="font-bold text-slate-800 uppercase tracking-wider text-xs">
              Patients with Outstanding Credit:
            </div>

            {dueCustomers.length === 0 ? (
              <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-500 text-center font-sans">
                No customer outstanding dues! All retail accounts are fully settled.
              </div>
            ) : (
              dueCustomers.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-between"
                >
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">{c.name}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">Phone: {c.phone || 'N/A'}</div>
                  </div>
                  <div className="text-right font-mono font-black text-amber-700 text-sm">
                    ₹{Number(c.currentCredit).toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Suppliers with Due */}
          <div className="space-y-3">
            <div className="font-bold text-slate-800 uppercase tracking-wider text-xs">
              Wholesale Distributors with Pending Balance:
            </div>

            {dueSuppliers.length === 0 ? (
              <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-500 text-center font-sans">
                No supplier payables pending! All vendor accounts are cleared.
              </div>
            ) : (
              dueSuppliers.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-between"
                >
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">{s.name}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">Phone: {s.phone || 'N/A'}</div>
                  </div>
                  <div className="text-right font-mono font-black text-rose-700 text-sm">
                    ₹{Number(s.currentBalance).toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>Party Outstanding Ledger</span>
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
