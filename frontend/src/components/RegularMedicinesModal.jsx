import React, { useState, useEffect } from 'react';
import { Bookmark, Plus, Trash2, X, Play, Check } from 'lucide-react';
import { posSound } from '../utils/sound';

export default function RegularMedicinesModal({
  isOpen,
  mode = 'load', // 'load' | 'save'
  onClose,
  cartItems,
  onLoadKit
}) {
  const [kits, setKits] = useState([]);
  const [kitName, setKitName] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem('aarogyam_regular_kits');
    if (raw) {
      try {
        setKits(JSON.parse(raw));
      } catch {
        setKits([]);
      }
    } else {
      // Default common kits for pharmacy counter
      const defaults = [
        {
          id: 'kit-fever',
          name: 'Viral Fever & Bodyache Kit',
          items: [
            { name: 'Dolo 650 Tablet', genericName: 'Paracetamol 650mg', quantity: 10, unitPrice: 32 },
            { name: 'Pan 40 Tablet', genericName: 'Pantoprazole 40mg', quantity: 10, unitPrice: 95 }
          ]
        },
        {
          id: 'kit-cold',
          name: 'Allergy & Cold Relief Kit',
          items: [
            { name: 'Cetirizine 10mg', genericName: 'Cetirizine HCl', quantity: 10, unitPrice: 18 },
            { name: 'Dolo 650 Tablet', genericName: 'Paracetamol 650mg', quantity: 10, unitPrice: 32 }
          ]
        }
      ];
      setKits(defaults);
      localStorage.setItem('aarogyam_regular_kits', JSON.stringify(defaults));
    }
  }, []);

  const saveKitsToStorage = (updated) => {
    setKits(updated);
    localStorage.setItem('aarogyam_regular_kits', JSON.stringify(updated));
  };

  const handleSaveCurrentKit = (e) => {
    e.preventDefault();
    if (!kitName.trim() || cartItems.length === 0) return;
    const newKit = {
      id: `kit-${Date.now()}`,
      name: kitName.trim(),
      items: cartItems.map((i) => ({
        id: i.medicineId || i.id,
        name: i.medicineName || i.name,
        genericName: i.genericName || '',
        quantity: i.quantity || 1,
        unitPrice: i.unitPrice || 0
      }))
    };
    const updated = [...kits, newKit];
    saveKitsToStorage(updated);
    posSound.playSuccess();
    setKitName('');
    onClose();
  };

  const handleSelectKit = (k) => {
    posSound.playClick();
    onLoadKit(k.items);
    onClose();
  };

  const handleDeleteKit = (id, e) => {
    e.stopPropagation();
    posSound.playWarning();
    const updated = kits.filter((k) => k.id !== id);
    saveKitsToStorage(updated);
  };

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
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-inner">
              <Bookmark className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white tracking-tight">
                {mode === 'save' ? 'Save Regular Medicine Bundle' : 'Load Regular Medicine Bundle'}
              </h3>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                {mode === 'save' ? 'Save current cart as a reusable quick bundle' : 'One-click load saved clinical therapy bundles'}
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

        {/* Content */}
        <div className="p-6 space-y-5 bg-slate-50">
          {mode === 'save' ? (
            <form onSubmit={handleSaveCurrentKit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
                  Bundle / Prescription Name:
                </label>
                <input
                  type="text"
                  value={kitName}
                  onChange={(e) => setKitName(e.target.value)}
                  placeholder="e.g. Typhoid 5-Day Course, Post-Op Care"
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-2xl text-sm font-semibold focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition"
                  autoFocus
                />
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2 text-xs">
                <span className="font-bold text-slate-700 block">Items to be saved ({cartItems.length}):</span>
                <div className="max-h-40 overflow-y-auto space-y-1 text-slate-600">
                  {cartItems.map((it, idx) => (
                    <div key={idx} className="flex justify-between py-1 border-b border-slate-100 last:border-none">
                      <span className="font-semibold">{it.medicineName || it.name}</span>
                      <span className="font-mono text-slate-400">Qty: {it.quantity || 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!kitName.trim() || cartItems.length === 0}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-sm rounded-2xl transition shadow-sm btn-tactile"
              >
                Save Bundle
              </button>
            </form>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {kits.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No saved bundles found. Save current cart to create a bundle.
                </div>
              ) : (
                kits.map((kit) => (
                  <div
                    key={kit.id}
                    onClick={() => handleSelectKit(kit)}
                    className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-emerald-500 hover:shadow-md transition cursor-pointer flex items-center justify-between group card-hover-lift"
                  >
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition">
                        {kit.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        {kit.items?.length || 0} formulation(s) in bundle
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handleDeleteKit(kit.id, e)}
                        className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                        title="Delete Bundle"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 group-hover:bg-emerald-600 text-emerald-700 group-hover:text-white text-xs font-bold transition flex items-center gap-1">
                        <Play className="w-3.5 h-3.5" />
                        <span>Load</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-sans">
          <span>Counter Medicine Bundles</span>
          <span className="text-emerald-700 font-bold">Clinical Care Kits</span>
        </div>
      </div>
    </div>
  );
}
