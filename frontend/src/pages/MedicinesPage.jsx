import React, { useState, useEffect } from 'react';
import { api } from '../api';
import {
  Pill,
  Search,
  Plus,
  Edit,
  Trash2,
  Boxes,
  X,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Barcode,
  Calendar,
  DollarSign,
  Tag
} from 'lucide-react';
import { posSound } from '../utils/sound';

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSchedule, setSelectedSchedule] = useState('All');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    category: 'Tablets',
    manufacturer: '',
    scheduleCategory: 'OTC',
    hsnCode: '3004',
    gstRate: 12,
    packSize: '10 Tablets/Strip',
    barcode: '',
    mrp: '',
    sellingPrice: '',
    costPrice: '',
    reorderLevel: 10,
    // Initial batch
    batchNumber: '',
    expiryDate: '',
    initialStock: ''
  });

  // Batch Viewer Modal
  const [viewingBatchesMed, setViewingBatchesMed] = useState(null);
  const [medBatches, setMedBatches] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [isAddBatchOpen, setIsAddBatchOpen] = useState(false);
  const [newBatchData, setNewBatchData] = useState({
    batchNumber: '',
    expiryDate: '',
    costPrice: '',
    mrp: '',
    quantity: ''
  });

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const res = await api.getMedicines(search, selectedCategory);
      if (res.success) {
        setMedicines(res.medicines || []);
      }
    } catch (err) {
      console.error('Error fetching medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [search, selectedCategory]);

  useEffect(() => {
    async function loadCats() {
      try {
        const res = await api.getCategories();
        if (res.success) {
          setCategories(res.categories || []);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    }
    loadCats();
  }, []);

  const handleOpenAddModal = () => {
    setEditingMedicine(null);
    setFormData({
      name: '',
      genericName: '',
      category: 'Tablets',
      manufacturer: '',
      scheduleCategory: 'OTC',
      hsnCode: '3004',
      gstRate: 12,
      packSize: '10 Tablets/Strip',
      barcode: '',
      mrp: '',
      sellingPrice: '',
      costPrice: '',
      reorderLevel: 10,
      batchNumber: '',
      expiryDate: '',
      initialStock: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (med) => {
    setEditingMedicine(med);
    setFormData({
      name: med.name || '',
      genericName: med.genericName || '',
      category: med.category || 'Tablets',
      manufacturer: med.manufacturer || '',
      scheduleCategory: med.scheduleCategory || 'OTC',
      hsnCode: med.hsnCode || '3004',
      gstRate: med.gstRate || 12,
      packSize: med.packSize || '10 Tablets/Strip',
      barcode: med.barcode || '',
      mrp: med.mrp || '',
      sellingPrice: med.sellingPrice || '',
      costPrice: med.costPrice || '',
      reorderLevel: med.reorderLevel || 10,
      batchNumber: '',
      expiryDate: '',
      initialStock: ''
    });
    setIsModalOpen(true);
  };

  const handleSubmitMedicine = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        genericName: formData.genericName,
        category: formData.category,
        manufacturer: formData.manufacturer,
        scheduleCategory: formData.scheduleCategory,
        hsnCode: formData.hsnCode,
        gstRate: Number(formData.gstRate),
        packSize: formData.packSize,
        barcode: formData.barcode,
        mrp: Number(formData.mrp) || 0,
        sellingPrice: Number(formData.sellingPrice || formData.mrp) || 0,
        costPrice: Number(formData.costPrice) || 0,
        reorderLevel: Number(formData.reorderLevel) || 10
      };

      if (!editingMedicine && formData.batchNumber && formData.initialStock) {
        payload.initialBatch = {
          batchNumber: formData.batchNumber,
          expiryDate: formData.expiryDate,
          quantity: Number(formData.initialStock),
          costPrice: Number(formData.costPrice || 0),
          mrp: Number(formData.mrp || 0)
        };
      }

      if (editingMedicine) {
        await api.updateMedicine(editingMedicine.id, payload);
      } else {
        await api.createMedicine(payload);
      }

      posSound.playSuccess();
      setIsModalOpen(false);
      fetchMedicines();
    } catch (err) {
      posSound.playWarning();
      alert(`Error saving medicine: ${err.message || 'Operation failed'}`);
    }
  };

  const handleDeleteMedicine = async (id, name) => {
    if (!confirm(`Are you sure you want to remove "${name}" from catalog?`)) return;
    try {
      await api.deleteMedicine(id);
      posSound.playSuccess();
      fetchMedicines();
    } catch (err) {
      alert(err.message || 'Failed to delete medicine');
    }
  };

  // View Batches for a specific medicine
  const handleViewBatches = async (med) => {
    setViewingBatchesMed(med);
    setLoadingBatches(true);
    try {
      const res = await api.getBatches(med.id);
      if (res.success) {
        setMedBatches(res.batches || []);
      }
    } catch (err) {
      console.error('Error fetching batches:', err);
    } finally {
      setLoadingBatches(false);
    }
  };

  const handleAddBatchSubmit = async (e) => {
    e.preventDefault();
    if (!viewingBatchesMed) return;
    try {
      await api.createBatch({
        medicineId: viewingBatchesMed.id,
        medicineName: viewingBatchesMed.name,
        batchNumber: newBatchData.batchNumber,
        expiryDate: newBatchData.expiryDate,
        costPrice: Number(newBatchData.costPrice) || 0,
        mrp: Number(newBatchData.mrp || viewingBatchesMed.mrp) || 0,
        quantity: Number(newBatchData.quantity) || 0
      });
      posSound.playSuccess();
      setIsAddBatchOpen(false);
      setNewBatchData({ batchNumber: '', expiryDate: '', costPrice: '', mrp: '', quantity: '' });
      handleViewBatches(viewingBatchesMed);
      fetchMedicines();
    } catch (err) {
      alert(err.message || 'Failed to create batch');
    }
  };

  // Filter medicines by schedule
  const filteredMedicines = medicines.filter((m) => {
    if (selectedSchedule !== 'All' && m.scheduleCategory !== selectedSchedule) return false;
    return true;
  });

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-7xl mx-auto select-none animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Medicines & Formulations Master</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono font-bold">
              {medicines.length} Catalogued
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Salt formulas, regulatory schedule categories, pack sizing & multi-batch records
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Medicine</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by brand name, generic salt, manufacturer, barcode..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white transition"
            />
          </div>

          {/* Schedule Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedSchedule}
              onChange={(e) => setSelectedSchedule(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer text-xs"
            >
              <option value="All">All Schedules</option>
              <option value="OTC">OTC (General)</option>
              <option value="Rx">Rx (Prescription)</option>
              <option value="H">Schedule H</option>
              <option value="H1">Schedule H1</option>
              <option value="NRx">NRx (Narcotic)</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {['All', ...categories.slice(0, 6)].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Medicines Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-4">Medicine Brand</th>
                <th className="py-2.5 px-4">Generic Composition</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-center">Schedule</th>
                <th className="py-2.5 px-3 text-center">Stock</th>
                <th className="py-2.5 px-3 text-right">Retail MRP</th>
                <th className="py-2.5 px-3 text-right">Selling Rate</th>
                <th className="py-2.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-slate-400 text-xs">
                    Loading medicine catalog...
                  </td>
                </tr>
              ) : filteredMedicines.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-slate-400 text-xs">
                    No medicines match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredMedicines.map((med) => {
                  const stock = med.stock || 0;
                  const isLow = stock <= (med.reorderLevel || 10);
                  const isOut = stock === 0;

                  return (
                    <tr key={med.id} className="hover:bg-slate-50/80 transition table-row-hover">
                      <td className="py-2.5 px-4">
                        <div className="font-extrabold text-slate-900 text-xs sm:text-sm">{med.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {med.manufacturer || 'General Pharma'} {med.barcode ? `• ${med.barcode}` : ''}
                        </div>
                      </td>

                      <td className="py-2.5 px-4">
                        <div className="text-slate-800 font-semibold text-xs leading-snug">{med.genericName}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{med.packSize}</div>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                          {med.category}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wide ${
                            med.scheduleCategory === 'Rx'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : med.scheduleCategory === 'H1'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : med.scheduleCategory === 'NRx'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {med.scheduleCategory || 'OTC'}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold border ${
                            isOut
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : isLow
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {stock}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800 text-xs sm:text-sm">
                        ₹{Number(med.mrp || 0).toFixed(2)}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono font-extrabold text-emerald-700 text-xs sm:text-sm">
                        ₹{Number(med.sellingPrice || med.mrp || 0).toFixed(2)}
                      </td>

                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleViewBatches(med)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition btn-tactile"
                            title="Manage Batches"
                          >
                            <Boxes className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(med)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition"
                            title="Edit Medicine"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteMedicine(med.id, med.name)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Medicine Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm tracking-tight">
                  {editingMedicine ? 'Edit Medicine Master Record' : 'Register New Medicine Formulation'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Standard HSN, Tax parameters, generic active salt & schedule
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitMedicine} className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Brand Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dolo 650"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Generic Salt / Formula *</label>
                  <input
                    type="text"
                    required
                    value={formData.genericName}
                    onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
                    placeholder="e.g. Paracetamol 650mg"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Dosage Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="Tablets">Tablets</option>
                    <option value="Syrups">Syrups</option>
                    <option value="Capsules">Capsules</option>
                    <option value="Injections">Injections</option>
                    <option value="Ointments">Ointments</option>
                    <option value="Drops">Drops</option>
                    <option value="Surgicals">Surgicals</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Manufacturer</label>
                  <input
                    type="text"
                    value={formData.manufacturer}
                    onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                    placeholder="e.g. Micro Labs Ltd."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Regulatory Schedule</label>
                  <select
                    value={formData.scheduleCategory}
                    onChange={(e) => setFormData({ ...formData, scheduleCategory: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="OTC">OTC (Over the counter)</option>
                    <option value="Rx">Rx (Prescription required)</option>
                    <option value="H">Schedule H</option>
                    <option value="H1">Schedule H1 (High restriction)</option>
                    <option value="NRx">NRx (Narcotics / Psychotropic)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Packaging Strip Sizing</label>
                  <input
                    type="text"
                    value={formData.packSize}
                    onChange={(e) => setFormData({ ...formData, packSize: e.target.value })}
                    placeholder="e.g. 15 Tablets/Strip"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Barcode / SKU</label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder="e.g. 8901043001234"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">GST Tax Rate (%)</label>
                  <select
                    value={formData.gstRate}
                    onChange={(e) => setFormData({ ...formData, gstRate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-mono"
                  >
                    <option value="0">0% (Nil / Exempt)</option>
                    <option value="5">5% (Essential life-saving)</option>
                    <option value="12">12% (Standard formulations)</option>
                    <option value="18">18% (Cosmetic / Sanitizers)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Retail MRP (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                    placeholder="e.g. 30.50"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Shop Selling Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    placeholder="Leave empty to use MRP"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>

              {/* Initial Batch Registration (Only when creating) */}
              {!editingMedicine && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-emerald-600" />
                    <span>Initial Stock Batch (Optional)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">Batch Number</label>
                      <input
                        type="text"
                        value={formData.batchNumber}
                        onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                        placeholder="e.g. B-9402"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">Expiry Date (YYYY-MM)</label>
                      <input
                        type="month"
                        value={formData.expiryDate}
                        onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">Stock Quantity</label>
                      <input
                        type="number"
                        value={formData.initialStock}
                        onChange={(e) => setFormData({ ...formData, initialStock: e.target.value })}
                        placeholder="e.g. 100"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md shadow-emerald-600/20"
                >
                  {editingMedicine ? 'Update Medicine' : 'Save Medicine to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batches Viewer Drawer */}
      {viewingBatchesMed && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">
                  Batches for {viewingBatchesMed.name}
                </h3>
                <p className="text-xs text-slate-400">
                  FEFO sequence order tracking
                </p>
              </div>
              <button
                onClick={() => setViewingBatchesMed(null)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 flex-1 overflow-y-auto">
              <div className="flex items-center justify-between">
                <div className="text-xs text-slate-500 font-mono">
                  Total Active Batches: {medBatches.length}
                </div>
                <button
                  onClick={() => setIsAddBatchOpen(!isAddBatchOpen)}
                  className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold rounded-lg text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Batch</span>
                </button>
              </div>

              {/* Add Batch Form inline */}
              {isAddBatchOpen && (
                <form onSubmit={handleAddBatchSubmit} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="font-bold text-slate-800">New Batch Inward</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Batch No (e.g. B-102)"
                      value={newBatchData.batchNumber}
                      onChange={(e) => setNewBatchData({ ...newBatchData, batchNumber: e.target.value })}
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                    />
                    <input
                      type="month"
                      required
                      value={newBatchData.expiryDate}
                      onChange={(e) => setNewBatchData({ ...newBatchData, expiryDate: e.target.value })}
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                    />
                    <input
                      type="number"
                      required
                      placeholder="Quantity"
                      value={newBatchData.quantity}
                      onChange={(e) => setNewBatchData({ ...newBatchData, quantity: e.target.value })}
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                    />
                    <input
                      type="number"
                      placeholder="Cost Price"
                      value={newBatchData.costPrice}
                      onChange={(e) => setNewBatchData({ ...newBatchData, costPrice: e.target.value })}
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddBatchOpen(false)}
                      className="px-3 py-1 bg-slate-200 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 bg-emerald-600 text-white font-bold rounded-lg"
                    >
                      Save Batch
                    </button>
                  </div>
                </form>
              )}

              {/* Batches Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-2.5">Batch</th>
                      <th className="p-2.5">Expiry</th>
                      <th className="p-2.5 text-right">Cost</th>
                      <th className="p-2.5 text-right">MRP</th>
                      <th className="p-2.5 text-center">In Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {medBatches.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-4 text-center text-slate-400 font-sans">
                          No batches found. Click "Add Batch" to register inward stock.
                        </td>
                      </tr>
                    ) : (
                      medBatches.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-bold text-slate-900">{b.batchNumber}</td>
                          <td className="p-2.5 text-emerald-700">{b.expiryDate}</td>
                          <td className="p-2.5 text-right">₹{Number(b.costPrice || 0).toFixed(2)}</td>
                          <td className="p-2.5 text-right font-bold">₹{Number(b.mrp || 0).toFixed(2)}</td>
                          <td className="p-2.5 text-center font-bold">{b.quantity}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
