import React from 'react';
import { useBilling } from '../context/BillingContext';
import { PauseCircle, Play, Trash2, X, Clock, User, ShoppingBag } from 'lucide-react';
import { posSound } from '../utils/sound';

export default function HoldBillsDrawer({ isOpen, onClose }) {
  const { heldBills, recallBill, removeHeldBill } = useBilling();

  if (!isOpen) return null;

  const handleRecall = (id) => {
    posSound.playClick();
    recallBill(id);
    onClose();
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    posSound.playWarning();
    removeHeldBill(id);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-md flex justify-end animate-fade-in">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PauseCircle className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-base">Suspended / Held Bills</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono font-bold">
              {heldBills.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition btn-tactile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List of Held Bills */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-slate-50">
          {heldBills.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400 space-y-3">
              <ShoppingBag className="w-12 h-12 text-slate-300 stroke-1" />
              <div>
                <p className="font-bold text-slate-700 text-sm">No Bills On Hold</p>
                <p className="text-xs text-slate-400 mt-1">
                  You can pause any active bill and resume it at any time.
                </p>
              </div>
            </div>
          ) : (
            heldBills.map((bill) => {
              const itemCount = bill.cartItems?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0;
              const subtotal = bill.cartItems?.reduce((sum, i) => sum + ((i.unitPrice || 0) * (i.quantity || 1)), 0) || 0;

              return (
                <div
                  key={bill.id}
                  onClick={() => handleRecall(bill.id)}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer space-y-3 group card-hover-lift"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                      <span className="font-bold text-slate-900 text-sm font-mono">
                        {bill.customer?.name || 'Walk-in Customer'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(bill.heldAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-slate-400" />
                      <span>{itemCount} item(s)</span>
                    </span>
                    <span className="font-extrabold text-slate-900 text-base font-mono">
                      ₹{subtotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={(e) => handleDelete(bill.id, e)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-xl hover:bg-rose-50 transition"
                      title="Discard Held Bill"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleRecall(bill.id)}
                      className="px-3 py-1 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      <span>Resume Bill</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 text-xs text-slate-400 text-center">
          Held bills are cached in browser local storage for current cashier session.
        </div>
      </div>
    </div>
  );
}
