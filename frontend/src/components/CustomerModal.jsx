import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import {
  User,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  Building2,
  Stethoscope,
  CreditCard,
  FileText,
  X,
  CheckCircle2
} from 'lucide-react';
import { posSound } from '../utils/sound';

export default function CustomerModal({
  isOpen,
  onClose,
  customer = null,
  onSaved,
  doctors = [],
  initialName = '',
  initialMobile = ''
}) {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
    city: '',
    doctorName: '',
    creditLimit: 5000,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nameInputRef = useRef(null);

  // Sync form state whenever the modal opens or customer changes
  useEffect(() => {
    if (isOpen) {
      if (customer) {
        setFormData({
          name: customer.name || '',
          mobile: customer.mobile || customer.phone || '',
          email: customer.email || '',
          address: customer.address || '',
          city: customer.city || '',
          doctorName: customer.doctorName || '',
          creditLimit: customer.creditLimit ?? 5000,
          notes: customer.notes || '',
        });
      } else {
        setFormData({
          name: initialName || '',
          mobile: initialMobile || '',
          email: '',
          address: '',
          city: '',
          doctorName: '',
          creditLimit: 5000,
          notes: '',
        });
      }
      setError('');
      setTimeout(() => {
        nameInputRef.current?.focus();
        nameInputRef.current?.select();
      }, 90);
    }
  }, [isOpen, customer, initialName, initialMobile]);

  // Escape key to close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose?.(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const set = (field) => (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { setError('Please enter the customer full name.'); return; }
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: formData.name.trim(),
        mobile: formData.mobile.trim(),
        phone: formData.mobile.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        doctorName: formData.doctorName.trim(),
        creditLimit: Number(formData.creditLimit) || 5000,
        notes: formData.notes.trim(),
      };
      const id = customer?.id || customer?.customerId;
      const result = id
        ? await api.updateCustomer(id, payload)
        : await api.createCustomer(payload);

      if (result.success && result.customer) {
        posSound.playSuccess();
        onSaved?.(result.customer);
        onClose?.();
      } else {
        throw new Error(result.message || 'Save failed');
      }
    } catch (err) {
      setError(err.message || 'Failed to save customer.');
      posSound.playWarning();
    } finally {
      setLoading(false);
    }
  };

  /* ─── Field helper ─── */
  const Field = ({ label, icon: Icon, iconColor = 'text-slate-500', badge, children }) => (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{label}</label>
        {badge && (
          <span className="text-[10px] font-semibold bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full">{badge}</span>
        )}
      </div>
      <div className="relative">
        {Icon && <Icon className={`w-4 h-4 ${iconColor} absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none`} />}
        {children}
      </div>
    </div>
  );

  const inputCls = (extra = '') =>
    `w-full ${extra ? extra : 'pl-10'} pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all`;

  return (
    /* ── Backdrop ── */
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      {/* ── Modal Card ── */}
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl flex flex-col animate-modal-pop overflow-hidden"
        style={{
          maxHeight: 'calc(100vh - 48px)',
          boxShadow: '0 32px 72px -12px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.06)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="shrink-0 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shadow-sm shrink-0">
              <UserPlus className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">
                {customer ? 'Edit Customer' : 'Add New Customer'}
              </h3>
              <p className="text-[11px] text-white/80 font-medium mt-0.5">
                {customer ? 'Update patient profile details' : 'Register a new patient or credit account'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition active:scale-90 shrink-0"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Scrollable Form Body ── */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4 bg-white"
        >
          {/* Error Banner */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
              <X className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Full Name */}
          <Field label="Full Name" icon={User} iconColor="text-emerald-600">
            <input
              ref={nameInputRef}
              type="text"
              required
              value={formData.name}
              onChange={set('name')}
              placeholder="e.g. Ramesh Verma"
              className={inputCls()}
            />
          </Field>

          {/* Mobile & Doctor — 2 col */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Mobile Number" icon={Phone} iconColor="text-sky-500" badge="Optional">
              <input
                type="tel"
                value={formData.mobile}
                onChange={set('mobile')}
                placeholder="98XXXXXXXX"
                className={inputCls('pl-10 font-mono')}
              />
            </Field>
            <Field label="Consulting Doctor" icon={Stethoscope} iconColor="text-blue-500" badge="Optional">
              <input
                type="text"
                list="cust-modal-doctors"
                value={formData.doctorName}
                onChange={set('doctorName')}
                placeholder="Dr. Name / OTC"
                className={inputCls()}
              />
              <datalist id="cust-modal-doctors">
                <option value="OTC / Counter Sale" />
                {doctors.map((d) => (
                  <option key={d.id} value={`Dr. ${d.name}`} />
                ))}
              </datalist>
            </Field>
          </div>

          {/* Address & City — 3 col split */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Field label="Address" icon={MapPin} iconColor="text-violet-500">
                <input
                  type="text"
                  value={formData.address}
                  onChange={set('address')}
                  placeholder="Street / Area / Building"
                  className={inputCls()}
                />
              </Field>
            </div>
            <Field label="City" icon={Building2} iconColor="text-amber-500">
              <input
                type="text"
                value={formData.city}
                onChange={set('city')}
                placeholder="Pune"
                className={inputCls()}
              />
            </Field>
          </div>

          {/* Email & Credit Limit — 2 col */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email" icon={Mail} iconColor="text-indigo-500" badge="Optional">
              <input
                type="email"
                value={formData.email}
                onChange={set('email')}
                placeholder="patient@email.com"
                className={inputCls()}
              />
            </Field>
            <Field label="Credit Limit (₹)" icon={CreditCard} iconColor="text-emerald-600">
              <input
                type="number"
                min="0"
                step="500"
                value={formData.creditLimit}
                onChange={set('creditLimit')}
                placeholder="5000"
                className={inputCls('pl-10 font-mono font-bold')}
              />
            </Field>
          </div>

          {/* Notes */}
          <Field label="Medical / Notes" icon={FileText} iconColor="text-slate-400" badge="Optional">
            <input
              type="text"
              value={formData.notes}
              onChange={set('notes')}
              placeholder="e.g. Diabetic, BP meds, 10% discount"
              className={inputCls()}
            />
          </Field>

          {/* ── Action Buttons ── */}
          <div className="pt-2 pb-1 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-sm transition active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-md shadow-emerald-600/25 transition flex items-center gap-2 active:scale-95 disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              {loading ? 'Saving...' : customer ? 'Update Customer' : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
