import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Command,
  ShoppingCart,
  Truck,
  RotateCcw,
  Boxes,
  Users,
  Building2,
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  Download,
  Upload,
  Sparkles,
  X,
  CreditCard,
  DollarSign
} from 'lucide-react';
import { posSound } from '../utils/sound';

export default function QuickMenuModal({
  isOpen,
  onClose,
  setTab,
  onOpenDayBook,
  onOpenContactBook,
  onOpenAccountLedger,
  onOpenAI
}) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const menuOptions = [
    {
      id: 'billing',
      title: 'Voucher Entry - Counter Sale',
      category: 'Transactions',
      hotkey: 'F8 / F11',
      icon: ShoppingCart,
      action: () => setTab('billing')
    },
    {
      id: 'purchases',
      title: 'Voucher Entry - Inward Purchase',
      category: 'Transactions',
      hotkey: 'F9',
      icon: Truck,
      action: () => setTab('purchases')
    },
    {
      id: 'returns',
      title: 'Voucher Entry - Sales Return & Credit Note',
      category: 'Transactions',
      hotkey: 'F10',
      icon: RotateCcw,
      action: () => setTab('returns')
    },
    {
      id: 'daybook',
      title: 'Day Book (Cash & Register Summary)',
      category: 'Accounting',
      hotkey: 'Ctrl+Alt+B',
      icon: DollarSign,
      action: () => onOpenDayBook && onOpenDayBook()
    },
    {
      id: 'account_ledger',
      title: 'Account Ledger (Party Outstanding Due)',
      category: 'Accounting',
      hotkey: 'Ctrl+Alt+L',
      icon: CreditCard,
      action: () => onOpenAccountLedger && onOpenAccountLedger()
    },
    {
      id: 'contacts',
      title: 'General Contact Book (Customers & Suppliers)',
      category: 'Directories',
      hotkey: 'Ctrl+Alt+G',
      icon: Users,
      action: () => onOpenContactBook && onOpenContactBook()
    },
    {
      id: 'inventory',
      title: 'Product Stock & Expiry Surveillance',
      category: 'Inventory',
      hotkey: 'Ctrl+Alt+K',
      icon: Boxes,
      action: () => setTab('inventory')
    },
    {
      id: 'reports',
      title: 'Criterion Sale & GST Tax Report',
      category: 'Reports',
      hotkey: 'Ctrl+Alt+I',
      icon: BarChart3,
      action: () => setTab('reports')
    },
    {
      id: 'ai_copilot',
      title: 'ChatGPT Medical AI Assistant',
      category: 'AI Assistant',
      hotkey: 'Ctrl+Space / F4',
      icon: Sparkles,
      action: () => onOpenAI && onOpenAI()
    },
    {
      id: 'customers',
      title: 'Customer Info & Loyalty Accounts',
      category: 'Directories',
      hotkey: 'Alt+H',
      icon: Users,
      action: () => setTab('customers')
    },
    {
      id: 'suppliers',
      title: 'Supplier Info & Distributor Directory',
      category: 'Directories',
      hotkey: 'F9',
      icon: Building2,
      action: () => setTab('suppliers')
    },
    {
      id: 'stock_adjust',
      title: 'Opening Stock & Adjustment Entry',
      category: 'Inventory',
      hotkey: 'Shift+F10',
      icon: Boxes,
      action: () => setTab('inventory')
    }
  ];

  const filtered = menuOptions.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.hotkey.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(filtered.length, 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          posSound.playClick();
          filtered[selectedIndex].action();
          onClose();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-md flex items-start justify-center pt-20 p-4 animate-fade-in select-none">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh] animate-scale-in">
        {/* Command Search Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center gap-3.5 bg-slate-50">
          <Command className="w-5 h-5 text-emerald-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type command, report, or jump to window..."
            className="w-full bg-transparent text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options List with Arrow Key Selection */}
        <div className="overflow-y-auto p-3 space-y-1.5 flex-1">
          {filtered.length === 0 ? (
            <div className="py-14 text-center text-slate-400 text-xs">
              No matching commands or vouchers found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    posSound.playClick();
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-md translate-x-1'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-xs ${
                        isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm leading-tight">{item.title}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          isSelected ? 'text-emerald-100' : 'text-slate-400'
                        }`}
                      >
                        {item.category}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${
                        isSelected
                          ? 'bg-emerald-700 text-emerald-100 border-emerald-500'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {item.hotkey}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Status Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between font-sans">
          <span>Quick Command Palette</span>
          <span>{filtered.length} actions available</span>
        </div>
      </div>
    </div>
  );
}
