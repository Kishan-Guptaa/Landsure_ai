'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
  ShieldCheck,
  Check,
  X,
  FileText,
  Loader2,
  Filter
} from 'lucide-react';

export default function VerificationCenterPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadPendingRecords = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/records?status=PENDING_VERIFICATION');
      const data = await res.json();
      setRecords(data.records || []);
      if (data.records && data.records.length > 0 && !selectedRecord) {
        setSelectedRecord(data.records[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingRecords();
  }, []);

  const handleAction = async (action: 'APPROVE' | 'REJECT' | 'REQUEST_CORRECTION') => {
    if (!selectedRecord) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/records/${selectedRecord.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          remarks: remarks || `Officer confirmed ${action} in Verification Queue.`,
        }),
      });

      if (!res.ok) throw new Error('Verification action failed');
      setRemarks('');
      setSelectedRecord(null);
      await loadPendingRecords();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Officer Verification Queue</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review extracted land records, validate original scan folios, and issue statutory approval or correction orders.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 self-start">
          {records.length} Records Pending Review
        </span>
      </div>

      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
          <span className="text-xs">Loading pending verification queue...</span>
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center space-y-3">
          <CheckCircle className="h-10 w-10 text-emerald-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">Verification Queue Clear</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All submitted cadastral records have been verified. New submissions from data operators will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Column: Pending List */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Pending Submissions
            </span>

            <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
              {records.map((r) => {
                const isSelected = selectedRecord?.id === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRecord(r)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition text-xs ${
                      isSelected
                        ? 'bg-emerald-50/80 border-emerald-300 shadow-xs'
                        : 'bg-white border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-mono font-bold text-slate-800">{r.recordNumber}</span>
                      <span
                        className={`text-[10px] font-bold ${
                          r.confidenceScore < 85 ? 'text-amber-600' : 'text-emerald-700'
                        }`}
                      >
                        {r.confidenceScore}% Conf
                      </span>
                    </div>

                    <p className="font-semibold text-slate-900">{r.ownerName}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Khasra {r.khasraNumber} • Khata {r.khataNumber}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {r.village}, {r.district}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Active Inspection Console */}
          {selectedRecord && (
            <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Inspecting {selectedRecord.recordNumber} — {selectedRecord.ownerName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Extracted via LandSure OCR Engine • Awaiting SDM Verification
                  </p>
                </div>
                <Link
                  href={`/dashboard/records/${selectedRecord.id}`}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  <span>Full Record Details</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              {/* Attributes Comparison Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Tenure Holder</span>
                  <span className="font-bold text-slate-800">{selectedRecord.ownerName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Relative / Spouse</span>
                  <span className="font-medium text-slate-700">{selectedRecord.relativeName || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Khasra Number</span>
                  <span className="font-mono font-bold text-slate-800">{selectedRecord.khasraNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Khata Number</span>
                  <span className="font-mono font-bold text-slate-800">{selectedRecord.khataNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Land Area</span>
                  <span className="font-medium text-slate-700">
                    {selectedRecord.landArea} {selectedRecord.areaUnit}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Revenue Jurisdiction</span>
                  <span className="font-medium text-slate-700">
                    {selectedRecord.village}, {selectedRecord.tehsil}, {selectedRecord.district}
                  </span>
                </div>
              </div>

              {/* Officer Remarks & Decision Form */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Officer Verification Remarks</label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Record verification remarks, cadastral folio cross-reference, or correction instructions..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleAction('REQUEST_CORRECTION')}
                  className="px-4 py-2 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition"
                >
                  Request Operator Correction
                </button>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleAction('REJECT')}
                  className="px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition flex items-center gap-1.5"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reject Record</span>
                </button>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleAction('APPROVE')}
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-70 rounded-xl shadow-sm transition flex items-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{actionLoading ? 'Stamping...' : 'Approve & Validate Title'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
