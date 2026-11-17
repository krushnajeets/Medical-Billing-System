import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  FileJson,
  X,
  CheckCircle2,
  Filter,
  CheckSquare,
  Users,
  ShieldCheck
} from 'lucide-react';
import { posSound } from '../utils/sound';

export default function DoctorExportModal({
  isOpen,
  onClose,
  totalDoctorsCount = 0,
  selectedDoctors = [],
  currentDepartment = 'all',
  currentSpecialization = 'all',
  currentStatus = 'all'
}) {
  if (!isOpen) return null;

  const [format, setFormat] = useState('csv'); // 'csv', 'json', 'pdf'
  const [pdfStyle, setPdfStyle] = useState('summary'); // 'summary' or 'detailed'
  const [scope, setScope] = useState(selectedDoctors.length > 0 ? 'selected' : 'all'); // 'all', 'selected', 'filtered'
  const [downloading, setDownloading] = useState(false);

  const selectedCount = selectedDoctors.length;
  const isFiltered = currentDepartment !== 'all' || currentSpecialization !== 'all' || currentStatus !== 'all';

  const handleDownload = () => {
    posSound.playClick();
    setDownloading(true);

    const params = new URLSearchParams();

    if (scope === 'selected' && selectedCount > 0) {
      params.append('ids', selectedDoctors.join(','));
    } else if (scope === 'filtered') {
      if (currentDepartment && currentDepartment !== 'all') params.append('department', currentDepartment);
      if (currentSpecialization && currentSpecialization !== 'all') params.append('specialization', currentSpecialization);
      if (currentStatus && currentStatus !== 'all') params.append('status', currentStatus);
    }

    let downloadUrl = '';
    if (format === 'csv') {
      downloadUrl = `/api/doctors/export/csv?${params.toString()}`;
    } else if (format === 'json') {
      downloadUrl = `/api/doctors/export-json?${params.toString()}`;
    } else if (format === 'pdf') {
      params.append('type', pdfStyle);
      downloadUrl = `/api/doctors/export/pdf?${params.toString()}`;
    }

    // Trigger browser download via hidden link
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', '');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setDownloading(false);
      posSound.playSuccess();
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm select-none animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200"
        style={{
          boxShadow: '0 25px 70px -10px rgba(0,0,0,0.3), 0 0 0 1px rgba(0,0,0,0.06)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-700 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold">
              <Download className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-black text-base leading-tight">Export Doctors Directory</h3>
              <p className="text-[11px] text-blue-100 font-medium mt-0.5">
                Generate high-fidelity reports in CSV, JSON, or PDF formats
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          {/* Format Selection */}
          <div>
            <label className="font-bold text-[11px] text-slate-500 uppercase tracking-wider block mb-2">
              1. Choose Export Format
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setFormat('csv')}
                className={`p-3.5 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                  format === 'csv'
                    ? 'border-emerald-500 bg-emerald-50/60 text-emerald-900 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <FileSpreadsheet className={`w-5 h-5 ${format === 'csv' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className="font-extrabold text-xs">Excel / CSV</span>
                <span className="text-[10px] text-slate-400 font-medium">UTF-8-SIG</span>
              </button>

              <button
                type="button"
                onClick={() => setFormat('pdf')}
                className={`p-3.5 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                  format === 'pdf'
                    ? 'border-rose-500 bg-rose-50/60 text-rose-900 ring-2 ring-rose-500/20'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <FileText className={`w-5 h-5 ${format === 'pdf' ? 'text-rose-600' : 'text-slate-400'}`} />
                <span className="font-extrabold text-xs">PDF Document</span>
                <span className="text-[10px] text-slate-400 font-medium">Hospital Report</span>
              </button>

              <button
                type="button"
                onClick={() => setFormat('json')}
                className={`p-3.5 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                  format === 'json'
                    ? 'border-blue-500 bg-blue-50/60 text-blue-900 ring-2 ring-blue-500/20'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <FileJson className={`w-5 h-5 ${format === 'json' ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className="font-extrabold text-xs">Raw JSON</span>
                <span className="text-[10px] text-slate-400 font-medium">Full Schema</span>
              </button>
            </div>
          </div>

          {/* PDF Report Sub-style (only if PDF is selected) */}
          {format === 'pdf' && (
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 animate-fade-in">
              <label className="font-bold text-[11px] text-slate-600 uppercase tracking-wider block">
                PDF Layout Style:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2 ${
                  pdfStyle === 'summary' ? 'bg-white border-rose-400 text-rose-900 font-bold shadow-xs' : 'border-slate-200 text-slate-600'
                }`}>
                  <input
                    type="radio"
                    name="pdfStyle"
                    checked={pdfStyle === 'summary'}
                    onChange={() => setPdfStyle('summary')}
                    className="text-rose-600"
                  />
                  <div>
                    <span className="block text-xs">Summary Directory Table</span>
                    <span className="text-[10px] text-slate-400 font-normal">Compact 7-col tabular overview</span>
                  </div>
                </label>

                <label className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2 ${
                  pdfStyle === 'detailed' ? 'bg-white border-rose-400 text-rose-900 font-bold shadow-xs' : 'border-slate-200 text-slate-600'
                }`}>
                  <input
                    type="radio"
                    name="pdfStyle"
                    checked={pdfStyle === 'detailed'}
                    onChange={() => setPdfStyle('detailed')}
                    className="text-rose-600"
                  />
                  <div>
                    <span className="block text-xs">Detailed Clinical Profiles</span>
                    <span className="text-[10px] text-slate-400 font-normal">Full dossiers with schedules &amp; fees</span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Scope Selection */}
          <div>
            <label className="font-bold text-[11px] text-slate-500 uppercase tracking-wider block mb-2">
              2. Select Doctor Scope
            </label>
            <div className="space-y-2">
              <label className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition ${
                scope === 'all' ? 'bg-blue-50/50 border-blue-400 text-blue-950 font-bold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}>
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="scope"
                    checked={scope === 'all'}
                    onChange={() => setScope('all')}
                    className="text-blue-600"
                  />
                  <Users className="w-4 h-4 text-slate-500" />
                  <span>All Doctors in Hospital Registry</span>
                </div>
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {totalDoctorsCount} records
                </span>
              </label>

              <label className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition ${
                scope === 'selected' ? 'bg-blue-50/50 border-blue-400 text-blue-950 font-bold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              } ${selectedCount === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="scope"
                    checked={scope === 'selected'}
                    onChange={() => selectedCount > 0 && setScope('selected')}
                    disabled={selectedCount === 0}
                    className="text-blue-600"
                  />
                  <CheckSquare className="w-4 h-4 text-slate-500" />
                  <span>Selected Doctors Only</span>
                </div>
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {selectedCount} selected
                </span>
              </label>

              {isFiltered && (
                <label className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition ${
                  scope === 'filtered' ? 'bg-blue-50/50 border-blue-400 text-blue-950 font-bold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="scope"
                      checked={scope === 'filtered'}
                      onChange={() => setScope('filtered')}
                      className="text-blue-600"
                    />
                    <Filter className="w-4 h-4 text-slate-500" />
                    <span>Current Active Filter Criteria</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {currentDepartment !== 'all' ? currentDepartment : ''} {currentStatus !== 'all' ? `(${currentStatus})` : ''}
                  </span>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Formula injection &amp; Excel safe</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={downloading}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="px-5 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl transition shadow-md shadow-blue-600/25 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? 'Preparing File...' : `Download ${format.toUpperCase()}`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
