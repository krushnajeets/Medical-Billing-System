import React, { useState, useEffect } from 'react';
import { api } from '../api';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Building2,
  CheckCircle2,
  X,
  CreditCard,
  AlertCircle,
  Stethoscope,
  UserRound,
  TrendingDown,
  IndianRupee,
  UserPlus2
} from 'lucide-react';
import { posSound } from '../utils/sound';
import CustomerModal from '../components/CustomerModal';

function AvatarCircle({ name, size = 'md' }) {
  const initials = name
    ? name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';
  const colors = [
    'from-emerald-500 to-teal-600',
    'from-sky-500 to-blue-600',
    'from-violet-500 to-purple-600',
    'from-rose-500 to-pink-600',
    'from-amber-500 to-orange-600',
    'from-cyan-500 to-teal-600',
  ];
  const colorIdx = name ? name.charCodeAt(0) % colors.length : 0;
  const sizeClasses = size === 'lg'
    ? 'w-14 h-14 text-xl font-black'
    : 'w-11 h-11 text-sm font-extrabold';
  return (
    <div className={`${sizeClasses} rounded-2xl bg-gradient-to-br ${colors[colorIdx]} text-white flex items-center justify-center shrink-0 shadow-md`}>
      {initials}
    </div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // Settle Payment Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payCust, setPayCust] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('Cash');
  const [payNotes, setPayNotes] = useState('');

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.getCustomers(search);
      if (res.success) {
        setCustomers(res.customers || []);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  useEffect(() => {
    api.getDoctors().then((res) => {
      if (res.success) setDoctors(res.doctors || []);
    }).catch(() => {});
  }, []);

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingCustomer(c);
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete customer account for "${name}"?`)) return;
    try {
      await api.deleteCustomer(id);
      posSound.playSuccess();
      fetchCustomers();
    } catch (err) {
      alert(err.message || 'Failed to delete customer');
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!payCust || !payAmount) return;
    try {
      await api.recordCustomerPayment(payCust.id, {
        amount: Number(payAmount),
        paymentMode: payMode,
        notes: payNotes
      });
      posSound.playSuccess();
      alert('Payment recorded! Customer balance updated.');
      setIsPayModalOpen(false);
      setPayAmount('');
      setPayNotes('');
      fetchCustomers();
    } catch (err) {
      alert(`Payment failed: ${err.message || 'Server error'}`);
    }
  };

  const totalDue = customers.reduce((sum, c) => sum + Number(c.currentCredit || c.outstandingBalance || 0), 0);
  const totalCredit = customers.reduce((sum, c) => sum + Number(c.creditLimit || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/20 p-5 lg:p-7 select-none">
      <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
                <Users className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              Patients &amp; Credit Ledger
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold">
                {customers.length} Accounts
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-1 ml-11.5">
              Customer loyalty profiles, prescription accounts &amp; credit settlement ledger
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs rounded-2xl transition shadow-lg shadow-emerald-600/25 flex items-center gap-2 active:scale-95 shrink-0"
          >
            <UserPlus2 className="w-4 h-4" />
            <span>Add New Customer</span>
          </button>
        </div>

        {/* ── Summary Stats ── */}
        {customers.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <UserRound className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-xl font-black text-slate-900">{customers.length}</div>
                <div className="text-[11px] text-slate-500 font-semibold">Total Patients</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-xl font-black text-amber-700 font-mono">₹{totalDue.toFixed(0)}</div>
                <div className="text-[11px] text-slate-500 font-semibold">Total Outstanding</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
                <IndianRupee className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <div className="text-xl font-black text-sky-700 font-mono">₹{totalCredit.toFixed(0)}</div>
                <div className="text-[11px] text-slate-500 font-semibold">Total Credit Limit</div>
              </div>
            </div>
          </div>
        )}

        {/* ── Search Bar ── */}
        <div className="bg-white rounded-2xl px-4 py-3 border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone number, address or doctor..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 transition"
            />
          </div>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="text-xs font-bold text-slate-500 hover:text-rose-600 transition flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
          <span className="text-[11px] text-slate-400 font-semibold shrink-0">
            {loading ? 'Loading...' : `${customers.length} result${customers.length !== 1 ? 's' : ''}`}
          </span>
        </div>

        {/* ── Customer List ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
            <p className="text-xs text-slate-400 font-semibold">Loading customer ledger...</p>
          </div>
        ) : customers.length === 0 ? (
          /* ── Empty State ── */
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm py-20 flex flex-col items-center justify-center gap-5 text-center px-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-100 to-teal-200 flex items-center justify-center shadow-md">
              <Users className="w-10 h-10 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">
                {search ? 'No Customers Found' : 'No Customers Yet'}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 max-w-xs">
                {search
                  ? `No customer matches "${search}". Try a different search term.`
                  : 'Register your first patient or credit customer to start managing accounts and credit settlements.'}
              </p>
            </div>
            {!search && (
              <button
                onClick={handleOpenAdd}
                className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-emerald-600/25 transition active:scale-95 flex items-center gap-2"
              >
                <UserPlus2 className="w-5 h-5" />
                Register First Customer
              </button>
            )}
          </div>
        ) : (
          /* ── Customer Cards Grid ── */
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {customers.map((c, idx) => {
              const credit = Number(c.currentCredit || c.outstandingBalance || 0);
              const limit = Number(c.creditLimit || 5000);
              const creditPct = limit > 0 ? Math.min((credit / limit) * 100, 100) : 0;
              const hasDue = credit > 0;

              return (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  {/* Card Header */}
                  <div className="p-4 flex items-start gap-3">
                    <AvatarCircle name={c.name} />
                    <div className="flex-1 min-w-0">
                      <div className="font-extrabold text-slate-900 text-sm truncate">{c.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        ID: {c.customerId || c.id?.slice(-8) || c.id}
                      </div>
                      {/* Outstanding badge */}
                      {hasDue ? (
                        <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          <AlertCircle className="w-3 h-3" />
                          Due ₹{credit.toFixed(2)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          No Due
                        </span>
                      )}
                    </div>
                    {/* Action Buttons */}
                    <div className="flex flex-col gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-700 transition"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="px-4 pb-3 space-y-1.5 text-[11px]">
                    {(c.phone || c.mobile) && (
                      <div className="flex items-center gap-2 text-slate-700">
                        <Phone className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                        <span className="font-mono font-semibold">{c.phone || c.mobile}</span>
                      </div>
                    )}
                    {(c.address || c.city) && (
                      <div className="flex items-start gap-2 text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-violet-500 shrink-0 mt-0.5" />
                        <span className="font-medium leading-tight">
                          {[c.address, c.city].filter(Boolean).join(', ')}
                        </span>
                      </div>
                    )}
                    {c.doctorName && (
                      <div className="flex items-center gap-2 text-blue-700">
                        <Stethoscope className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="font-semibold">{c.doctorName}</span>
                      </div>
                    )}
                    {c.email && (
                      <div className="flex items-center gap-2 text-slate-500">
                        <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate">{c.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Credit Bar */}
                  {limit > 0 && (
                    <div className="px-4 pb-3">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold mb-1">
                        <span>Credit Used</span>
                        <span className="font-mono">₹{credit.toFixed(0)} / ₹{limit.toFixed(0)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            creditPct > 80 ? 'bg-rose-500' : creditPct > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${creditPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="border-t border-slate-100 px-4 py-2.5 flex items-center gap-2">
                    {hasDue && (
                      <button
                        onClick={() => {
                          posSound.playClick();
                          setPayCust(c);
                          setPayAmount(String(credit));
                          setIsPayModalOpen(true);
                        }}
                        className="flex-1 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-[11px] font-extrabold rounded-lg transition active:scale-95 flex items-center justify-center gap-1"
                      >
                        <CreditCard className="w-3 h-3" />
                        Settle ₹{credit.toFixed(0)}
                      </button>
                    )}
                    <button
                      onClick={() => handleOpenEdit(c)}
                      className={`${hasDue ? '' : 'flex-1'} py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition active:scale-95 flex items-center justify-center gap-1`}
                    >
                      <Edit className="w-3 h-3" />
                      Edit Profile
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Settle Payment Modal ── */}
      {isPayModalOpen && payCust && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsPayModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-modal-pop border border-white/80"
            style={{ boxShadow: '0 25px 60px -10px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.05)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/25 backdrop-blur-sm flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="font-extrabold text-base leading-tight">Settle Balance</h3>
                  <p className="text-[11px] text-white/85 font-medium mt-0.5">
                    {payCust.name} • Due: ₹{Number(payCust.currentCredit || payCust.outstandingBalance || 0).toFixed(2)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPayModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 flex justify-between items-center">
                <span className="font-bold">Total Outstanding:</span>
                <span className="font-extrabold font-mono text-base text-amber-950">
                  ₹{Number(payCust.currentCredit || payCust.outstandingBalance || 0).toFixed(2)}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Settlement Amount (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Payment Mode
                </label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI / QR</option>
                  <option value="Card">Debit / Credit Card</option>
                  <option value="BankTransfer">NEFT / IMPS</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Notes / Reference
                </label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="e.g. Partial settlement via UPI"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold rounded-xl shadow-md shadow-emerald-600/25 transition active:scale-95"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Add / Edit Customer Modal ── */}
      <CustomerModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCustomer(null);
        }}
        customer={editingCustomer}
        doctors={doctors}
        onSaved={() => {
          fetchCustomers();
        }}
      />
    </div>
  );
}
