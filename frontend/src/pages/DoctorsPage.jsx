import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import {
  Stethoscope,
  Search,
  Plus,
  Edit,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Building2,
  FileText,
  X,
  CheckCircle2,
  User,
  Award,
  UserRound,
  UserPlus2,
  IndianRupee,
  Clock,
  Calendar,
  Eye,
  TrendingUp,
  Activity,
  Filter,
  Check,
  AlertCircle,
  AlertTriangle,
  Upload,
  Download,
  FileJson,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { posSound } from '../utils/sound';
import DoctorFormModal from '../components/DoctorFormModal';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  // Active view: 'directory' or 'revenue'
  const [viewMode, setViewMode] = useState('directory');
  const [revenueData, setRevenueData] = useState({ totalRevenue: 0, totalConsultations: 0, doctors: [] });
  const [revenueLoading, setRevenueLoading] = useState(false);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState(null);

  // Quick Dossier View Modal
  const [viewingDoctor, setViewingDoctor] = useState(null);

  // Import / Export State
  const [importing, setImporting] = useState(false);
  const [importSummary, setImportSummary] = useState(null);
  const [isImportSummaryOpen, setIsImportSummaryOpen] = useState(false);
  const importFileInputRef = useRef(null);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.getDoctors(search, selectedDept, selectedStatus);
      if (res.success) {
        setDoctors(res.doctors || []);
      }
    } catch (err) {
      console.error('Error fetching doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRevenue = async () => {
    setRevenueLoading(true);
    try {
      const res = await api.getDoctorRevenueReport();
      if (res.success) {
        setRevenueData(res);
      }
    } catch (err) {
      console.error('Error fetching revenue:', err);
    } finally {
      setRevenueLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [search, selectedDept, selectedStatus]);

  useEffect(() => {
    if (viewMode === 'revenue') {
      fetchRevenue();
    }
  }, [viewMode]);

  const handleOpenAdd = () => {
    setEditingDoctorId(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (doc) => {
    setEditingDoctorId(doc.id || doc.doctorId);
    setIsModalOpen(true);
  };

  const handleViewDossier = async (doc) => {
    try {
      const res = await api.getDoctor(doc.id || doc.doctorId);
      if (res.success && res.doctor) {
        setViewingDoctor(res.doctor);
      } else {
        setViewingDoctor(doc);
      }
    } catch {
      setViewingDoctor(doc);
    }
  };

  const handleDelete = async (doc) => {
    const docName = doc.name || doc.firstName || 'Doctor';
    if (!confirm(`Are you sure you want to remove ${docName} (${doc.doctorId}) from the hospital registry? All associated qualifications and schedule records will also be deleted.`)) {
      return;
    }
    try {
      await api.deleteDoctor(doc.id || doc.doctorId);
      posSound.playSuccess();
      fetchDoctors();
      if (viewMode === 'revenue') fetchRevenue();
    } catch (err) {
      alert(err.message || 'Failed to delete doctor');
    }
  };

  // ── Import Sample Doctors Logic ──
  const executeDoctorImport = async (file = null) => {
    setImporting(true);
    try {
      const res = await api.importSampleDoctors(file);
      if (res.success && res.summary) {
        posSound.playSuccess();
        setImportSummary(res.summary);
        setIsImportSummaryOpen(true);
        fetchDoctors();
        if (viewMode === 'revenue') fetchRevenue();
      } else {
        throw new Error(res.message || 'Import failed.');
      }
    } catch (err) {
      alert(`Import error: ${err.message || 'Failed to import sample doctors'}`);
      posSound.playWarning();
    } finally {
      setImporting(false);
      if (importFileInputRef.current) {
        importFileInputRef.current.value = '';
      }
    }
  };

  const handleImportSampleClick = () => {
    const useDefault = confirm(
      "Import 10 Sample Doctors:\n\nClick 'OK' to load the standard 10 sample doctors (sample_doctors.json) across 10 medical specializations.\n\nClick 'Cancel' if you want to browse and select a custom JSON file."
    );
    if (useDefault) {
      executeDoctorImport(null);
    } else {
      importFileInputRef.current?.click();
    }
  };

  const handleFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!confirm(`Confirm importing doctors from file '${file.name}'?`)) {
      e.target.value = '';
      return;
    }
    executeDoctorImport(file);
  };

  const handleExportDoctors = () => {
    posSound.playClick();
    window.open('/api/doctors/export-json', '_blank');
  };

  // Metrics computation
  const availableCount = doctors.filter((d) => (d.availabilityStatus || 'Available') === 'Available').length;
  const onLeaveCount = doctors.filter((d) => (d.availabilityStatus || '') === 'On Leave').length;
  const busyCount = doctors.filter((d) => (d.availabilityStatus || '') === 'In Consultation').length;

  const DEPARTMENTS_LIST = [
    'General Medicine', 'Cardiology', 'Orthopaedics', 'Neurology', 'Paediatrics',
    'Obstetrics & Gynaecology', 'Dermatology', 'Ophthalmology', 'ENT', 'General Surgery'
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-7 select-none space-y-6 max-w-7xl mx-auto">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-600/20">
              <Stethoscope className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Doctors Management &amp; Registry</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-mono font-bold">
                  {doctors.length} Doctors
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Hospital OPD schedules, clinical credentials, consultation fees &amp; doctor billing ledger
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Hidden File Input for Custom JSON Upload */}
          <input
            ref={importFileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileSelected}
          />

          {/* Mode Switcher */}
          <div className="bg-slate-200/80 p-1 rounded-2xl flex items-center gap-1 text-xs font-bold text-slate-600">
            <button
              onClick={() => setViewMode('directory')}
              className={`px-3 py-1.5 rounded-xl transition ${
                viewMode === 'directory' ? 'bg-white text-blue-700 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              Directory
            </button>
            <button
              onClick={() => setViewMode('revenue')}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1 ${
                viewMode === 'revenue' ? 'bg-white text-blue-700 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Revenue</span>
            </button>
          </div>

          {/* Export Doctors to JSON Button */}
          <button
            type="button"
            onClick={handleExportDoctors}
            className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-2xl border border-slate-200 transition shadow-2xs flex items-center gap-1.5 active:scale-95"
            title="Export all doctor records to JSON file"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Doctors</span>
          </button>

          {/* Import 10 Sample Doctors Button */}
          <button
            type="button"
            disabled={importing}
            onClick={handleImportSampleClick}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs rounded-2xl transition shadow-md shadow-emerald-600/25 flex items-center gap-2 active:scale-95 disabled:opacity-60"
            title="Import 10 realistic sample doctor records from JSON"
          >
            {importing ? (
              <RefreshCw className="w-4 h-4 animate-spin text-white" />
            ) : (
              <FileJson className="w-4 h-4 text-emerald-200" />
            )}
            <span>{importing ? 'Importing Doctors...' : 'Import 10 Sample Doctors'}</span>
          </button>

          {/* Register New Doctor Button */}
          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-2xl transition shadow-md shadow-blue-600/25 flex items-center gap-2 active:scale-95"
          >
            <UserPlus2 className="w-4 h-4" />
            <span>Register New Doctor</span>
          </button>
        </div>
      </div>

      {/* ── Key Performance Metrics ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <UserRound className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">{doctors.length}</div>
            <div className="text-[11px] font-semibold text-slate-500">Registered Doctors</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-emerald-700">{availableCount}</div>
            <div className="text-[11px] font-semibold text-slate-500">Available Today</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-amber-700">{busyCount + onLeaveCount}</div>
            <div className="text-[11px] font-semibold text-slate-500">Busy / On Leave</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-violet-700 font-mono">
              ₹{doctors.length > 0 ? (doctors.reduce((acc, d) => acc + (d.generalFee || 500), 0) / doctors.length).toFixed(0) : '0'}
            </div>
            <div className="text-[11px] font-semibold text-slate-500">Avg. OPD Fee</div>
          </div>
        </div>
      </div>

      {/* ── Search & Filter Controls ── */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor name, specialization, ID, or phone..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-blue-500"
          >
            <option value="all">All Departments</option>
            {DEPARTMENTS_LIST.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>

          {/* Availability Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-blue-500"
          >
            <option value="all">All Availability</option>
            <option value="Available">Available Only</option>
            <option value="In Consultation">In Consultation</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </select>

          {(search || selectedDept !== 'all' || selectedStatus !== 'all') && (
            <button
              onClick={() => { setSearch(''); setSelectedDept('all'); setSelectedStatus('all'); }}
              className="text-xs font-bold text-slate-500 hover:text-rose-600 transition flex items-center gap-1 px-2 py-1"
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Main Content Area ── */}
      {viewMode === 'directory' ? (
        /* ==================== DOCTOR DIRECTORY CARDS ==================== */
        loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            <p className="text-xs text-slate-500 font-semibold">Loading doctor registry...</p>
          </div>
        ) : doctors.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs py-20 flex flex-col items-center justify-center gap-5 text-center px-6">
            <div className="w-20 h-20 rounded-3xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-md">
              <Stethoscope className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">
                {search || selectedDept !== 'all' || selectedStatus !== 'all'
                  ? 'No Doctors Found'
                  : 'No Doctors Registered Yet'}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                {search || selectedDept !== 'all'
                  ? 'No doctor matches your search filters. Try clearing your search.'
                  : 'Register doctors to set consultation fee schedules, assign OPD chambers, and connect with patient billing receipts.'}
              </p>
            </div>
            {!search && selectedDept === 'all' && (
              <button
                onClick={handleOpenAdd}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-blue-600/25 transition active:scale-95 flex items-center gap-2"
              >
                <UserPlus2 className="w-4 h-4" />
                Register First Doctor
              </button>
            )}
          </div>
        ) : (
          /* Grid of Doctor Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {doctors.map((doc) => {
              const status = doc.availabilityStatus || 'Available';
              const isAvailable = status === 'Available';
              const isOnLeave = status === 'On Leave';
              const isBusy = status === 'In Consultation';

              return (
                <div
                  key={doc.id || doc.doctorId}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                >
                  <div className="p-4 space-y-3.5">
                    {/* Top Doctor Row */}
                    <div className="flex items-start gap-3">
                      <div className="relative shrink-0">
                        {doc.photoUrl ? (
                          <img
                            src={doc.photoUrl}
                            alt={doc.name}
                            className="w-13 h-13 rounded-2xl object-cover border border-slate-200 shadow-2xs"
                          />
                        ) : (
                          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-base flex items-center justify-center shadow-2xs">
                            {doc.name ? doc.name.replace(/^Dr\.?\s*/i, '').charAt(0).toUpperCase() : 'D'}
                          </div>
                        )}
                        <span
                          className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                            isAvailable ? 'bg-emerald-500' : isBusy ? 'bg-amber-500' : isOnLeave ? 'bg-rose-500' : 'bg-slate-400'
                          }`}
                          title={status}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-extrabold text-sm text-slate-900 truncate">
                            {doc.name?.startsWith('Dr.') ? doc.name : `Dr. ${doc.name}`}
                          </h4>
                          <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                            {doc.doctorId || 'DOC'}
                          </span>
                        </div>

                        <div className="text-[11px] font-bold text-blue-700 truncate">
                          {doc.specialization || 'General Physician'}
                        </div>

                        <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                          {doc.qualification || 'MBBS'} • {doc.department || 'General Medicine'}
                        </div>
                      </div>
                    </div>

                    {/* Metadata Strip */}
                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold block">OPD Chamber</span>
                        <span className="font-bold text-slate-700 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          {doc.roomNumber || 'Chamber 1'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold block">Consultation Fee</span>
                        <span className="font-extrabold font-mono text-emerald-700">
                          ₹{Number(doc.generalFee || 500).toFixed(0)}
                        </span>
                      </div>
                    </div>

                    {/* Reg No & Contact */}
                    <div className="space-y-1 text-[11px] text-slate-600 pt-1">
                      {doc.registrationNumber && (
                        <div className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-mono text-[10px] font-semibold text-slate-700 truncate">
                            Reg: {doc.registrationNumber}
                          </span>
                        </div>
                      )}
                      {(doc.mobile || doc.phone) && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-mono text-slate-700 font-medium">
                            {doc.mobile || doc.phone}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="border-t border-slate-100 px-4 py-2.5 bg-slate-50/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleViewDossier(doc)}
                      className="text-xs font-bold text-slate-600 hover:text-blue-700 transition flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Profile</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(doc)}
                        className="p-1.5 rounded-lg bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition"
                        title="Edit Doctor Profile"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(doc)}
                        className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition"
                        title="Delete Doctor"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* ==================== DOCTOR REVENUE & CONSULTATIONS REPORT ==================== */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">
                Doctor-Wise Billing &amp; Consultation Revenue
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Aggregated sales, prescriptions, and billing receipts attributed to consulting doctors
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Attributed Revenue</span>
              <span className="font-mono font-black text-lg text-emerald-700">
                ₹{Number(revenueData.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Doctor Name</th>
                <th className="py-3 px-3">Specialization &amp; Dept</th>
                <th className="py-3 px-3 text-center">Consultations / Bills</th>
                <th className="py-3 px-4 text-right">Total Attributed Revenue</th>
                <th className="py-3 px-3 text-right">Avg. Revenue / Bill</th>
                <th className="py-3 px-4 text-center">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {revenueLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                    Compiling doctor revenue analytics...
                  </td>
                </tr>
              ) : revenueData.doctors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No doctor consultation bills recorded yet.
                  </td>
                </tr>
              ) : (
                revenueData.doctors.map((row, idx) => {
                  const avg = row.consultationCount > 0 ? row.totalRevenue / row.consultationCount : 0;
                  return (
                    <tr key={idx} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {row.name?.startsWith('Dr.') ? row.name : `Dr. ${row.name}`}
                        <div className="text-[10px] font-mono text-slate-400 font-normal">
                          {row.doctorId}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-blue-700">{row.specialization}</div>
                        <div className="text-[10px] text-slate-400">{row.department}</div>
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-800">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">
                          {row.consultationCount}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-extrabold text-emerald-700">
                        ₹{Number(row.totalRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-600">
                        ₹{avg.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center text-[10px] text-slate-400 font-mono">
                        {row.lastConsultation ? row.lastConsultation.split('T')[0] : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Quick Dossier Modal ── */}
      {viewingDoctor && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          onClick={() => setViewingDoctor(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-700 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center font-black text-lg">
                  {viewingDoctor.name?.replace(/^Dr\.?\s*/i, '').charAt(0) || 'D'}
                </div>
                <div>
                  <h3 className="font-black text-base leading-tight">
                    {viewingDoctor.name?.startsWith('Dr.') ? viewingDoctor.name : `Dr. ${viewingDoctor.name}`}
                  </h3>
                  <p className="text-[11px] text-blue-100 font-medium">
                    {viewingDoctor.specialization} • {viewingDoctor.doctorId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingDoctor(null)}
                className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Credentials & Placement */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Medical Reg. Number</span>
                  <span className="font-mono font-bold text-slate-800">{viewingDoctor.registrationNumber || '—'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Medical Council</span>
                  <span className="font-semibold text-slate-800">{viewingDoctor.medicalCouncil || '—'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Department</span>
                  <span className="font-semibold text-slate-800">{viewingDoctor.department || '—'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Chamber No.</span>
                  <span className="font-semibold text-slate-800">{viewingDoctor.roomNumber || '—'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Employment Type</span>
                  <span className="font-semibold text-slate-800">{viewingDoctor.employmentType || 'Full-time'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Availability</span>
                  <span className="font-bold text-emerald-700">{viewingDoctor.availabilityStatus || 'Available'}</span>
                </div>
              </div>

              {/* Consultation Fees Schedule */}
              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/80">
                <span className="font-bold text-xs text-emerald-950 uppercase tracking-wide block mb-2.5">
                  Consultation Fee Schedule (₹)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-400 font-semibold block">General OPD</span>
                    <span className="font-mono font-extrabold text-emerald-700 text-sm">
                      ₹{viewingDoctor.fees?.generalFee ?? viewingDoctor.generalFee ?? 500}
                    </span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-400 font-semibold block">Follow-Up</span>
                    <span className="font-mono font-extrabold text-emerald-700 text-sm">
                      ₹{viewingDoctor.fees?.followUpFee ?? viewingDoctor.followUpFee ?? 300}
                    </span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-400 font-semibold block">Emergency</span>
                    <span className="font-mono font-extrabold text-emerald-700 text-sm">
                      ₹{viewingDoctor.fees?.emergencyFee ?? viewingDoctor.emergencyFee ?? 1000}
                    </span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-400 font-semibold block">Video Call</span>
                    <span className="font-mono font-extrabold text-emerald-700 text-sm">
                      ₹{viewingDoctor.fees?.videoFee ?? viewingDoctor.videoFee ?? 600}
                    </span>
                  </div>
                </div>
              </div>

              {/* OPD Timing Slots */}
              {viewingDoctor.schedules && viewingDoctor.schedules.length > 0 && (
                <div className="space-y-1.5">
                  <span className="font-bold text-xs text-slate-800 uppercase tracking-wide block">
                    Weekly OPD Schedule
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {viewingDoctor.schedules.map((sc) => (
                      <div key={sc.day} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-800">{sc.day}</span>
                        {sc.enabled ? (
                          <span className="font-mono text-slate-600">
                            {sc.morningStart}-{sc.morningEnd} &amp; {sc.eveningStart}-{sc.eveningEnd}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Closed</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-slate-600">
                <div className="flex items-center gap-3">
                  {viewingDoctor.mobile && (
                    <span className="flex items-center gap-1 font-mono font-bold text-slate-800">
                      <Phone className="w-3.5 h-3.5 text-blue-600" />
                      {viewingDoctor.mobile}
                    </span>
                  )}
                  {viewingDoctor.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      {viewingDoctor.email}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const id = viewingDoctor.id || viewingDoctor.doctorId;
                    setViewingDoctor(null);
                    setEditingDoctorId(id);
                    setIsModalOpen(true);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition flex items-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Import Summary Modal ── */}
      {isImportSummaryOpen && importSummary && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setIsImportSummaryOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center font-bold">
                  <FileJson className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-black text-base leading-tight">
                    Doctor JSON Import Summary
                  </h3>
                  <p className="text-[11px] text-emerald-100 font-medium">
                    Import executed at {new Date(importSummary.import_timestamp).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsImportSummaryOpen(false)}
                className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Total Records</span>
                  <span className="text-xl font-black font-mono text-slate-900">{importSummary.total_records}</span>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
                  <span className="text-[10px] text-emerald-700 font-bold uppercase block">Successfully Imported</span>
                  <span className="text-xl font-black font-mono text-emerald-700">{importSummary.imported_count}</span>
                </div>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-center">
                  <span className="text-[10px] text-amber-700 font-bold uppercase block">Skipped (Duplicate)</span>
                  <span className="text-xl font-black font-mono text-amber-700">{importSummary.skipped_count}</span>
                </div>
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-center">
                  <span className="text-[10px] text-rose-700 font-bold uppercase block">Failed Records</span>
                  <span className="text-xl font-black font-mono text-rose-700">{importSummary.failed_count}</span>
                </div>
              </div>

              {/* Imported List */}
              {importSummary.imported_doctors && importSummary.imported_doctors.length > 0 && (
                <div className="space-y-2">
                  <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Successfully Added ({importSummary.imported_doctors.length} Doctors)
                  </span>
                  <div className="max-h-44 overflow-y-auto space-y-1.5 p-2 bg-slate-50 rounded-2xl border border-slate-200">
                    {importSummary.imported_doctors.map((d, i) => (
                      <div key={i} className="px-3 py-1.5 bg-white rounded-xl border border-slate-100 flex items-center justify-between text-[11px]">
                        <div>
                          <span className="font-extrabold text-slate-900">{d.name}</span>
                          <span className="font-mono text-slate-400 text-[10px] ml-1.5">[{d.doctor_id}]</span>
                          <span className="text-slate-500 text-[10px] ml-2">• {d.specialization}</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-700">₹{d.fee}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Skipped List */}
              {importSummary.skipped_doctors && importSummary.skipped_doctors.length > 0 && (
                <div className="space-y-2">
                  <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 text-amber-800">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Skipped Records — Duplicate Protection ({importSummary.skipped_doctors.length} Records)
                  </span>
                  <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 bg-amber-50/50 rounded-2xl border border-amber-200">
                    {importSummary.skipped_doctors.map((s, i) => (
                      <div key={i} className="px-3 py-1.5 bg-white rounded-xl border border-amber-100 flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-800">[{s.doctor_id}] {s.name}</span>
                        <span className="text-[10px] text-amber-700 font-semibold">{s.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Error Breakdown */}
              {importSummary.errors && importSummary.errors.length > 0 && (
                <div className="space-y-2">
                  <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 text-rose-800">
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                    Validation &amp; Parsing Errors ({importSummary.errors.length})
                  </span>
                  <div className="max-h-36 overflow-y-auto space-y-1 p-2 bg-rose-50/50 rounded-2xl border border-rose-200">
                    {importSummary.errors.map((err, i) => (
                      <div key={i} className="text-[11px] text-rose-700 font-medium px-2 py-1">
                        • {err}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Database: medical_shop_store.json (Normalized tables)</span>
                <button
                  type="button"
                  onClick={() => setIsImportSummaryOpen(false)}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition text-xs active:scale-95"
                >
                  Close &amp; View Doctor Directory
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Enterprise Doctor Registration & Edit Modal ── */}
      <DoctorFormModal
        isOpen={isModalOpen}
        doctorId={editingDoctorId}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDoctorId(null);
        }}
        onSaved={() => {
          fetchDoctors();
          if (viewMode === 'revenue') fetchRevenue();
        }}
      />
    </div>
  );
}
