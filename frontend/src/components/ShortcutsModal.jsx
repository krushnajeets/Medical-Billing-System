import React, { useEffect } from 'react';
import { Keyboard, X, Sparkles, Command } from 'lucide-react';

export default function ShortcutsModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sections = [
    {
      title: 'Counter Sale Workstation (F8 / POS)',
      shortcuts: [
        { key: 'Alt + P', desc: 'Save Bill as Cash Bill (Instant Print)' },
        { key: 'Alt + F3', desc: 'Direct Save Bill & Print Receipt' },
        { key: 'F2', desc: 'Search Product by Batch / Exp / MRP' },
        { key: 'Alt + A', desc: 'Auto Adjust Sale Qty (+1 / Edit)' },
        { key: 'Alt + B', desc: 'Get Counter Sale Discount (%)' },
        { key: 'Alt + C', desc: 'Clear Current Customer' },
        { key: 'Alt + D', desc: 'Delete Selected Product Row' },
        { key: 'Alt + H', desc: 'Purchase History of Drug' },
        { key: 'Alt + R', desc: 'Repeat Last Sale Product' },
        { key: 'Alt + T', desc: 'Tax Bifurcation (CGST / SGST)' },
        { key: 'Ctrl + C', desc: 'To Clear All Tables (Reset Cart)' },
        { key: 'Ctrl + I', desc: 'Product Information & Clinical Specs' },
        { key: 'Ctrl + L', desc: 'Product Search Bar' },
        { key: 'Ctrl + K', desc: 'Continue Product Search (Clear & Focus)' },
        { key: 'Ctrl + T', desc: 'Cash & Sale Daily Summary' },
        { key: 'Ctrl + U', desc: 'Check Active Terminal Cashier' },
        { key: 'Ctrl + F10', desc: 'Current Customer Item Summary' },
        { key: 'Ctrl + F12', desc: 'Performa / Estimate Invoice Toggle' },
        { key: 'Alt + F + G', desc: 'Save Regular Medicine Bundle' },
        { key: 'Alt + F + R', desc: 'Load Regular Medicine Bundle' },
        { key: 'Alt + F + U', desc: 'View Bonus Deals & Free Goods' },
        { key: 'F3', desc: 'Focus Barcode Scanner' },
        { key: 'F5', desc: 'Full Checkout Modal' },
        { key: 'F6', desc: 'Hold Current Bill' },
        { key: 'F7', desc: 'Recall Held Bills' }
      ]
    },
    {
      title: 'Main Menu & Voucher Entries',
      shortcuts: [
        { key: 'Ctrl + F1', desc: 'Quick Menu Command Palette' },
        { key: 'Ctrl + Space', desc: 'ChatGPT Medical AI Assistant' },
        { key: 'F1', desc: 'Main Menu / Home Dashboard' },
        { key: 'F8 / F11', desc: 'Voucher Entry - Counter Sale' },
        { key: 'Ctrl + F11', desc: 'Open New Voucher (Reset Station)' },
        { key: 'F12', desc: 'Edit Voucher / Bill' },
        { key: 'F9', desc: 'Voucher Entry - Inward Purchase' },
        { key: 'F10', desc: 'Voucher Entry - Sales Return' },
        { key: 'Alt + F2', desc: 'Voucher Entry - Sales Return (Alternative)' },
        { key: 'F7', desc: 'Voucher Entry - Credit Note Item Wise' },
        { key: 'Shift + F10', desc: 'Opening Stock & Stock Adjustment' }
      ]
    },
    {
      title: 'Ledgers & Registers',
      shortcuts: [
        { key: 'Ctrl + Alt + B', desc: 'Day Book & Register Summary' },
        { key: 'Ctrl + Alt + L', desc: 'Account Ledger (Party Outstandings)' },
        { key: 'Ctrl + Alt + G', desc: 'General Contact Directory' },
        { key: 'Ctrl + Alt + K', desc: 'Product Stock & Valuation' },
        { key: 'Ctrl + Alt + O', desc: 'Prepare Purchase Order' },
        { key: 'Ctrl + Alt + I', desc: 'Criterion Sale & GST Report' }
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fade-in select-none">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh] animate-scale-in">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-inner">
              <Keyboard className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  Retail Platinum Short Keys
                </h3>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase tracking-wider">
                  100% Keyboard
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Pharmacy POS speed keys & workflow accelerators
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

        {/* Shortcuts Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh] bg-slate-50">
          {sections.map((sec, secIdx) => (
            <div key={secIdx} className="space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
                <Command className="w-4 h-4 text-emerald-600" />
                <h4 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide">
                  {sec.title}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {sec.shortcuts.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition flex items-center justify-between gap-3"
                  >
                    <span className="text-xs font-semibold text-slate-700 leading-snug">
                      {s.desc}
                    </span>
                    <span className="kbd-cap shrink-0 text-xs">
                      {s.key}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span className="text-slate-600 font-medium">Use function keys and Alt/Ctrl combos anywhere in Aarogyam</span>
          <span className="text-emerald-700 font-bold">Standard Medical POS Keyboard Protocol</span>
        </div>
      </div>
    </div>
  );
}
