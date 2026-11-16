import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Users, Building2, Search, Phone, Mail, MapPin, X } from 'lucide-react';
import { posSound } from '../utils/sound';

export default function ContactBookModal({ isOpen, onClose }) {
  const [tab, setTab] = useState('customers'); // 'customers' | 'suppliers'
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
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
        console.error('Failed to load contacts:', err);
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

  const filteredCustomers = customers.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search) ||
      c.address?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.phone?.includes(search) ||
      s.contactPerson?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fade-in select-none">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-scale-in">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-inner">
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight text-white">General Contact Directory</h3>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Patients, physicians & wholesale distributor ledger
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

        {/* Tab & Search */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <div className="flex bg-slate-200/80 p-1 rounded-2xl">
            <button
              onClick={() => setTab('customers')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition btn-tactile ${
                tab === 'customers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Patients ({customers.length})
            </button>
            <button
              onClick={() => setTab('suppliers')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition btn-tactile ${
                tab === 'suppliers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Distributors ({suppliers.length})
            </button>
          </div>

          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contact, phone..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-600 transition"
            />
          </div>
        </div>

        {/* Contact List */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1 bg-slate-50">
          {tab === 'customers' ? (
            filteredCustomers.length === 0 ? (
              <div className="py-14 text-center text-slate-400 text-xs">
                No matching customer accounts found.
              </div>
            ) : (
              filteredCustomers.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">{c.name}</div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      {c.phone && (
                        <span className="flex items-center gap-1 font-mono">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{c.phone}</span>
                        </span>
                      )}
                      {c.address && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{c.address}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <span className="text-xs text-slate-400 block font-sans">Credit Balance:</span>
                    <span
                      className={`text-sm font-extrabold ${
                        Number(c.currentCredit || 0) > 0 ? 'text-amber-700' : 'text-slate-700'
                      }`}
                    >
                      ₹{Number(c.currentCredit || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            )
          ) : filteredSuppliers.length === 0 ? (
            <div className="py-14 text-center text-slate-400 text-xs">
              No matching supplier records found.
            </div>
          ) : (
            filteredSuppliers.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-blue-300 hover:shadow-xs transition flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-extrabold text-sm text-slate-900">{s.name}</div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    {s.contactPerson && <span>Contact: {s.contactPerson}</span>}
                    {s.phone && (
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{s.phone}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right font-mono">
                  <span className="text-xs text-slate-400 block font-sans">Payable Due:</span>
                  <span
                    className={`text-sm font-extrabold ${
                      Number(s.currentBalance || 0) > 0 ? 'text-rose-700' : 'text-slate-700'
                    }`}
                  >
                    ₹{Number(s.currentBalance || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>General Contact Directory</span>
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
