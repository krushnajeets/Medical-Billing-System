import React, { useState, useEffect } from 'react';
import { api } from '../api';
import {
  Truck,
  Plus,
  Trash2,
  CheckCircle2,
  Calendar,
  FileText,
  Building2,
  DollarSign,
  Boxes,
  ArrowRight
} from 'lucide-react';
import { posSound } from '../utils/sound';

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Inward PO State
  const [isNewPOOpen, setIsNewPOOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentStatus, setPaymentStatus] = useState('PAID'); // 'PAID' | 'CREDIT'

  const [poItems, setPoItems] = useState([
    {
      medicineId: '',
      medicineName: '',
      batchNumber: '',
      expiryDate: '',
      packSize: '10 Tablets',
      quantity: 10,
      freeQuantity: 0,
      costPrice: 0,
      mrp: 0,
      gstRate: 12
    }
  ]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [purchRes, suppRes, medsRes] = await Promise.all([
        api.getPurchases(50),
        api.getSuppliers(),
        api.getMedicines()
      ]);
      if (purchRes.success) setPurchases(purchRes.purchases || []);
      if (suppRes.success) setSuppliers(suppRes.suppliers || []);
      if (medsRes.success) setMedicines(medsRes.medicines || []);
    } catch (err) {
      console.error('Error loading purchases data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddItemRow = () => {
    setPoItems([
      ...poItems,
      {
        medicineId: '',
        medicineName: '',
        batchNumber: '',
        expiryDate: '',
        packSize: '10 Tablets',
        quantity: 10,
        freeQuantity: 0,
        costPrice: 0,
        mrp: 0,
        gstRate: 12
      }
    ]);
  };

  const handleRemoveItemRow = (idx) => {
    setPoItems(poItems.filter((_, i) => i !== idx));
  };

  const handleUpdateItem = (idx, field, val) => {
    const updated = [...poItems];
    updated[idx][field] = val;

    if (field === 'medicineId') {
      const matched = medicines.find((m) => m.id === val);
      if (matched) {
        updated[idx].medicineName = matched.name;
        updated[idx].packSize = matched.packSize || '10 Tablets';
        updated[idx].costPrice = matched.costPrice || 0;
        updated[idx].mrp = matched.mrp || 0;
        updated[idx].gstRate = matched.gstRate || 12;
      }
    }
    setPoItems(updated);
  };

  // PO Totals
  const totalTaxable = poItems.reduce(
    (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.costPrice) || 0),
    0
  );
  const totalTax = poItems.reduce(
    (sum, it) =>
      sum +
      ((Number(it.quantity) || 0) * (Number(it.costPrice) || 0) * (Number(it.gstRate) || 0)) / 100,
    0
  );
  const grandTotalPO = totalTaxable + totalTax;

  const handleSubmitPO = async (e) => {
    e.preventDefault();
    if (!selectedSupplierId || poItems.length === 0) {
      alert('Please select a supplier and add at least one line item.');
      return;
    }

    try {
      const supplierObj = suppliers.find((s) => s.id === selectedSupplierId);
      const payload = {
        supplierId: selectedSupplierId,
        supplierName: supplierObj?.name || 'Distributor',
        invoiceNumber: invoiceNumber || `PUR-${Date.now().toString().slice(-6)}`,
        invoiceDate: invoiceDate,
        paymentStatus: paymentStatus,
        taxableAmount: totalTaxable,
        taxAmount: totalTax,
        totalAmount: grandTotalPO,
        items: poItems.map((i) => ({
          medicineId: i.medicineId,
          medicineName: i.medicineName,
          batchNumber: i.batchNumber,
          expiryDate: i.expiryDate,
          quantity: Number(i.quantity),
          freeQuantity: Number(i.freeQuantity || 0),
          costPrice: Number(i.costPrice),
          mrp: Number(i.mrp),
          gstRate: Number(i.gstRate),
          lineTotal:
            (Number(i.quantity) || 0) *
            (Number(i.costPrice) || 0) *
            (1 + (Number(i.gstRate) || 0) / 100)
        }))
      };

      await api.createPurchase(payload);
      posSound.playSuccess();
      alert('Inward Purchase recorded! Stock and batches updated.');
      setIsNewPOOpen(false);
      loadData();
    } catch (err) {
      alert(`Failed to save inward purchase: ${err.message || 'Server error'}`);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto select-none animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Inward Purchases & PO Receiving</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold uppercase">
              GRN Inward
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Record distributor stock challans, batch expiry entries & trade accounts payable
          </p>
        </div>

        <button
          onClick={() => {
            posSound.playClick();
            setIsNewPOOpen(!isNewPOOpen);
          }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{isNewPOOpen ? 'Close Inward Form' : 'New Inward GRN Entry'}</span>
        </button>
      </div>

      {/* New Inward PO Form Drawer */}
      {isNewPOOpen && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-soft space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-sm">
              Inward Goods Received Note (GRN) Details
            </h3>
            <span className="text-xs font-mono text-emerald-700 font-bold">
              Auto-Increments Stock & Creates Batches
            </span>
          </div>

          <form onSubmit={handleSubmitPO} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Distributor *</label>
                <select
                  required
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium"
                >
                  <option value="">-- Choose Supplier --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Distributor Invoice / Challan No.</label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="e.g. INV-94812"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Invoice Date</label>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold"
                >
                  <option value="PAID">Paid (Cash / Bank Transfer)</option>
                  <option value="CREDIT">Supplier Credit (Payable Later)</option>
                </select>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Medicine</th>
                    <th className="p-2.5">Batch No</th>
                    <th className="p-2.5">Expiry (MM/YY)</th>
                    <th className="p-2.5 text-center">Qty</th>
                    <th className="p-2.5 text-center">Free</th>
                    <th className="p-2.5 text-right">Cost Rate (₹)</th>
                    <th className="p-2.5 text-right">Retail MRP</th>
                    <th className="p-2.5 text-center">GST %</th>
                    <th className="p-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {poItems.map((it, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-2">
                        <select
                          required
                          value={it.medicineId}
                          onChange={(e) => handleUpdateItem(idx, 'medicineId', e.target.value)}
                          className="w-full p-1.5 border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="">-- Select Medicine --</option>
                          {medicines.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="p-2">
                        <input
                          type="text"
                          required
                          placeholder="Batch"
                          value={it.batchNumber}
                          onChange={(e) => handleUpdateItem(idx, 'batchNumber', e.target.value)}
                          className="w-24 p-1.5 border border-slate-300 rounded-lg font-mono"
                        />
                      </td>

                      <td className="p-2">
                        <input
                          type="month"
                          required
                          value={it.expiryDate}
                          onChange={(e) => handleUpdateItem(idx, 'expiryDate', e.target.value)}
                          className="w-28 p-1.5 border border-slate-300 rounded-lg font-mono"
                        />
                      </td>

                      <td className="p-2 text-center">
                        <input
                          type="number"
                          min="1"
                          required
                          value={it.quantity}
                          onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                          className="w-16 p-1.5 text-center border border-slate-300 rounded-lg font-mono font-bold"
                        />
                      </td>

                      <td className="p-2 text-center">
                        <input
                          type="number"
                          min="0"
                          value={it.freeQuantity}
                          onChange={(e) => handleUpdateItem(idx, 'freeQuantity', e.target.value)}
                          className="w-12 p-1.5 text-center border border-slate-300 rounded-lg font-mono"
                        />
                      </td>

                      <td className="p-2 text-right">
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={it.costPrice}
                          onChange={(e) => handleUpdateItem(idx, 'costPrice', e.target.value)}
                          className="w-20 p-1.5 text-right border border-slate-300 rounded-lg font-mono font-bold"
                        />
                      </td>

                      <td className="p-2 text-right">
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={it.mrp}
                          onChange={(e) => handleUpdateItem(idx, 'mrp', e.target.value)}
                          className="w-20 p-1.5 text-right border border-slate-300 rounded-lg font-mono"
                        />
                      </td>

                      <td className="p-2 text-center">
                        <select
                          value={it.gstRate}
                          onChange={(e) => handleUpdateItem(idx, 'gstRate', e.target.value)}
                          className="p-1.5 border border-slate-300 rounded-lg font-mono"
                        >
                          <option value="0">0%</option>
                          <option value="5">5%</option>
                          <option value="12">12%</option>
                          <option value="18">18%</option>
                        </select>
                      </td>

                      <td className="p-2 text-center">
                        {poItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                <button
                  type="button"
                  onClick={handleAddItemRow}
                  className="px-3 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg font-bold text-slate-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Another Item</span>
                </button>

                <div className="flex items-center gap-4 font-mono font-bold text-xs">
                  <span>Taxable: ₹{totalTaxable.toFixed(2)}</span>
                  <span>GST: ₹{totalTax.toFixed(2)}</span>
                  <span className="text-emerald-700 text-sm">Total PO: ₹{grandTotalPO.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsNewPOOpen(false)}
                className="px-4 py-2 bg-slate-100 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-xs"
              >
                Confirm Inward GRN & Update Inventory
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Purchases History */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Past Inward Purchase Orders</h3>
          <span className="text-xs text-slate-400 font-mono">
            {purchases.length} Records
          </span>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">Invoice No</th>
              <th className="py-3 px-4">Distributor</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3 text-center">Items</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 text-right">Inward Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {purchases.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-400">
                  No inward purchase orders found.
                </td>
              </tr>
            ) : (
              purchases.map((p, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {p.invoiceNumber || p.id}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-800">
                    {p.supplierName || 'Distributor'}
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-500">
                    {p.invoiceDate || p.createdAt?.slice(0, 10) || '-'}
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-bold">
                    {p.items?.length || 0}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        p.paymentStatus === 'PAID'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {p.paymentStatus || 'PAID'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-900">
                    ₹{Number(p.totalAmount || 0).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
