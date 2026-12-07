'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Clock,
  User,
  MapPin,
  Calendar,
  Layers,
  Edit,
  Save,
  ShieldCheck,
  Check,
  Loader2,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

export default function RecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Officer Action State
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState<string | null>(null);

  // Edit Mode for Fields
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState<any>({});

  const loadRecord = async () => {
    setLoading(true);
    try {
      const [recRes, meRes] = await Promise.all([
        fetch(`/api/records/${id}`),
        fetch('/api/auth/me'),
      ]);
      const recData = await recRes.json();
      const meData = await meRes.json();

      if (recData.record) {
        setRecord(recData.record);
        setEditFormData({
          ownerName: recData.record.ownerName,
          relativeName: recData.record.relativeName || '',
          khasraNumber: recData.record.khasraNumber,
          khataNumber: recData.record.khataNumber,
          landArea: recData.record.landArea,
          areaUnit: recData.record.areaUnit,
          village: recData.record.village,
          tehsil: recData.record.tehsil,
          district: recData.record.district,
          state: recData.record.state,
          landType: recData.record.landType,
        });
      }
      if (meData.authenticated) {
        setCurrentUser(meData.user);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecord();
  }, [id]);

  const handleOfficerAction = async (action: 'APPROVE' | 'REJECT' | 'REQUEST_CORRECTION') => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/records/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          remarks: remarks || `Action ${action} processed by officer.`,
        }),
      });

      if (!res.ok) throw new Error('Action failed');
      setShowConfirmModal(null);
      setRemarks('');
      await loadRecord();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveFieldEdits = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/records/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });

      if (!res.ok) throw new Error('Save failed');
      setIsEditing(false);
      await loadRecord();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-2 text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        <span className="text-xs">Loading land record profile...</span>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-sm font-semibold text-slate-800">Land record not found.</p>
        <Link href="/dashboard/records" className="text-xs text-emerald-700 hover:underline">
          Return to repository
        </Link>
      </div>
    );
  }

  const validation = record.validationResult;
  const validationIssues = validation?.issuesJson ? JSON.parse(validation.issuesJson) : [];
  const checksCompleted = validation?.checksCompleted ? JSON.parse(validation.checksCompleted) : [];
  const isOfficerOrAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'VERIFICATION_OFFICER';

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-200">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div className="space-y-1">
          <Link
            href="/dashboard/records"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 transition mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Land Records</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{record.recordNumber}</h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                record.status === 'VERIFIED'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : record.status === 'PENDING_VERIFICATION'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : record.status === 'REJECTED'
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {record.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Action Controls for Officers */}
        <div className="flex flex-wrap items-center gap-2">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition flex items-center gap-1.5"
            >
              <Edit className="h-3.5 w-3.5" />
              <span>Correct Information</span>
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveFieldEdits}
                disabled={actionLoading}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl flex items-center gap-1.5"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          )}

          {isOfficerOrAdmin && record.status === 'PENDING_VERIFICATION' && (
            <>
              <button
                onClick={() => setShowConfirmModal('APPROVE')}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-sm transition flex items-center gap-1.5"
              >
                <CheckCircle className="h-3.5 w-3.5" />
                <span>Approve Title</span>
              </button>
              <button
                onClick={() => setShowConfirmModal('REQUEST_CORRECTION')}
                className="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition flex items-center gap-1"
              >
                <span>Request Correction</span>
              </button>
              <button
                onClick={() => setShowConfirmModal('REJECT')}
                className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition flex items-center gap-1"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Reject</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-900">
              Confirm Action: {showConfirmModal.replace('_', ' ')}
            </h3>
            <p className="text-xs text-slate-500">
              Are you sure you want to change record {record.recordNumber} to {showConfirmModal}? This decision is logged in the permanent statutory audit trail.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Verification Remarks (Required)</label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter statutory inspection notes or reasons for approval/rejection..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowConfirmModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                disabled={actionLoading}
                onClick={() => handleOfficerAction(showConfirmModal as any)}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-70 rounded-xl shadow-sm transition"
              >
                {actionLoading ? 'Processing...' : 'Confirm & Sign Action'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Validation Banner */}
      {validation && (
        <div
          className={`p-4 rounded-2xl border ${
            validation.overallStatus === 'PASSED'
              ? 'bg-emerald-50/70 border-emerald-200'
              : validation.overallStatus === 'WARNING'
              ? 'bg-amber-50/70 border-amber-200'
              : 'bg-rose-50/70 border-rose-200'
          } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                validation.overallStatus === 'PASSED'
                  ? 'bg-emerald-700 text-white'
                  : validation.overallStatus === 'WARNING'
                  ? 'bg-amber-600 text-white'
                  : 'bg-rose-600 text-white'
              }`}
            >
              {validation.score}%
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">
                Cadastral Rule Engine: {validation.overallStatus}
              </p>
              <p className="text-[11px] text-slate-600">
                {validationIssues.length === 0
                  ? 'All automated sanity checks, boundary dimensions, and non-duplicate rules cleared.'
                  : `${validationIssues.length} rule flags requiring officer scrutiny.`}
              </p>
            </div>
          </div>

          <span className="text-xs font-mono font-medium text-slate-500">
            {checksCompleted.length} Checks Evaluated
          </span>
        </div>
      )}

      {/* Main Grid: Data & Details on Left, Document Preview on Right */}
      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Column: Record Attributes */}
        <div className="lg:col-span-7 space-y-6">
          {/* Ownership & Location Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Cadastral & Revenue Attributes</h3>
              <span className="text-[11px] text-emerald-700 font-semibold">
                OCR Confidence: {record.confidenceScore}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Tenure Holder / Owner</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editFormData.ownerName}
                    onChange={(e) => setEditFormData({ ...editFormData, ownerName: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                ) : (
                  <p className="font-bold text-slate-900 text-sm">{record.ownerName}</p>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Relative / Spouse</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editFormData.relativeName}
                    onChange={(e) => setEditFormData({ ...editFormData, relativeName: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                ) : (
                  <p className="font-semibold text-slate-800">{record.relativeName || '—'}</p>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Khasra Number (खसरा)</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editFormData.khasraNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, khasraNumber: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                ) : (
                  <p className="font-mono font-bold text-slate-900">{record.khasraNumber}</p>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Khata Number (खाता)</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editFormData.khataNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, khataNumber: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                ) : (
                  <p className="font-mono font-bold text-slate-900">{record.khataNumber}</p>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Total Parcel Area</label>
                {isEditing ? (
                  <div className="flex gap-1">
                    <input
                      type="number"
                      step="0.01"
                      value={editFormData.landArea}
                      onChange={(e) => setEditFormData({ ...editFormData, landArea: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                    />
                    <span className="self-center font-medium">{record.areaUnit}</span>
                  </div>
                ) : (
                  <p className="font-semibold text-slate-800">
                    {record.landArea} {record.areaUnit}
                  </p>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Land Classification</label>
                <p className="font-semibold text-slate-800">{record.landType}</p>
              </div>

              <div className="col-span-2 pt-2 border-t border-slate-100">
                <label className="text-slate-400 block mb-1">Administrative Location</label>
                <p className="font-medium text-slate-800">
                  Village: <span className="font-bold">{record.village}</span> • Tehsil: <span className="font-bold">{record.tehsil}</span> • District: <span className="font-bold">{record.district}</span> ({record.state})
                </p>
              </div>
            </div>
          </div>

          {/* Verification History & Remarks */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Verification Decisions & Officer Notes</h3>
              <span className="text-[10px] text-slate-400 font-medium">Statutory Remarks</span>
            </div>

            {record.verifications?.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No verification remarks recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {record.verifications.map((v: any) => (
                  <div key={v.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-800">{v.officer?.name || 'Officer'}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(v.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{v.remarks}</p>
                    <span className="inline-block text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      Action: {v.action}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Trail Section */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Immutable Audit Trail</h3>
              <span className="text-[10px] text-slate-400 font-mono">Blockchain/Hash ready</span>
            </div>

            <div className="space-y-3 text-xs">
              {record.auditLogs?.map((log: any) => (
                <div key={log.id} className="flex gap-3 items-start pb-2 border-b border-slate-100 last:border-0">
                  <div className="h-2 w-2 rounded-full bg-emerald-600 mt-1.5 shrink-0"></div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-800 font-mono text-[11px]">{log.action}</span>
                      <span className="text-[10px] text-slate-400">{new Date(log.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-500 text-[11px] mt-0.5">{log.details}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">By: {log.userName || 'System'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Scanned Document Feed & Raw OCR */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <span className="text-xs font-bold text-slate-800">Original Document Extract</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {record.documents?.[0]?.fileName || 'document.pdf'}
              </span>
            </div>

            <div className="bg-slate-900 rounded-xl p-4 font-mono text-[11px] text-emerald-400 leading-relaxed overflow-y-auto max-h-[550px] border border-slate-800 flex-1">
              <div className="text-slate-500 pb-2 border-b border-slate-800 mb-2 flex justify-between">
                <span>OCR STREAM INGESTION</span>
                <span>STATUS: VERIFIED</span>
              </div>
              <pre className="whitespace-pre-wrap">{record.documents?.[0]?.rawOcrText || record.aiSummary}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
