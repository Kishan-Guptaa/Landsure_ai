'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  FileSpreadsheet,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Plus
} from 'lucide-react';

export default function LandRecordsPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [landTypeFilter, setLandTypeFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (districtFilter !== 'ALL') params.append('district', districtFilter);
      if (landTypeFilter !== 'ALL') params.append('landType', landTypeFilter);
      params.append('page', String(page));
      params.append('limit', '10');

      const res = await fetch(`/api/records?${params.toString()}`);
      const data = await res.json();
      setRecords(data.records || []);
      setPagination(data.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [statusFilter, districtFilter, landTypeFilter, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchRecords();
  };

  const statusStyles: Record<string, string> = {
    VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PENDING_VERIFICATION: 'bg-amber-50 text-amber-700 border-amber-200',
    NEEDS_CORRECTION: 'bg-orange-50 text-orange-700 border-orange-200',
    REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Land Records Repository</h1>
          <p className="text-xs text-slate-500 mt-1">
            Searchable cadastral database with automated spatial validations and verification records.
          </p>
        </div>
        <Link
          href="/dashboard/upload"
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center gap-1.5 self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Digitize New Record</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by owner name, Khata, Khasra, or Village..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <Filter className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="PENDING_VERIFICATION">Pending Verification</option>
            <option value="NEEDS_CORRECTION">Needs Correction</option>
            <option value="REJECTED">Rejected</option>
            <option value="DRAFT">Draft</option>
          </select>

          <select
            value={districtFilter}
            onChange={(e) => {
              setDistrictFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs"
          >
            <option value="ALL">All Districts</option>
            <option value="Lucknow">Lucknow</option>
            <option value="Varanasi">Varanasi</option>
            <option value="Bhopal">Bhopal</option>
            <option value="Patna">Patna</option>
            <option value="Jaipur">Jaipur</option>
            <option value="Pune">Pune</option>
            <option value="Ludhiana">Ludhiana</option>
          </select>

          <select
            value={landTypeFilter}
            onChange={(e) => {
              setLandTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs"
          >
            <option value="ALL">All Land Types</option>
            <option value="Agricultural">Agricultural</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Industrial">Industrial</option>
          </select>

          <span className="ml-auto text-slate-400 font-medium">
            Showing {records.length} of {pagination.total} records
          </span>
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
            <span className="text-xs">Loading records repository...</span>
          </div>
        ) : records.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400">
            <FileSpreadsheet className="h-8 w-8 text-slate-300" />
            <p className="text-xs font-semibold text-slate-600">No matching land records found</p>
            <p className="text-[11px] text-slate-400">Try adjusting your search criteria or filter tags.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Record ID</th>
                  <th className="py-3 px-4">Owner Name</th>
                  <th className="py-3 px-4">Relative / Spouse</th>
                  <th className="py-3 px-4">Khasra No.</th>
                  <th className="py-3 px-4">Khata No.</th>
                  <th className="py-3 px-4">Village & District</th>
                  <th className="py-3 px-4">Area</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Validation</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => {
                  const style = statusStyles[r.status] || 'bg-slate-100 text-slate-600';
                  const valStatus = r.validationResult?.overallStatus || 'PASSED';
                  const valStyle =
                    valStatus === 'PASSED'
                      ? 'text-emerald-700 font-bold'
                      : valStatus === 'WARNING'
                      ? 'text-amber-700 font-bold'
                      : 'text-rose-700 font-bold';

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 font-mono font-medium text-slate-800">{r.recordNumber}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{r.ownerName}</td>
                      <td className="py-3 px-4 text-slate-600">{r.relativeName || '—'}</td>
                      <td className="py-3 px-4 font-mono text-slate-700">{r.khasraNumber}</td>
                      <td className="py-3 px-4 font-mono text-slate-500">{r.khataNumber}</td>
                      <td className="py-3 px-4 text-slate-600">
                        {r.village}, {r.district}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700">
                        {r.landArea} {r.areaUnit}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold ${r.confidenceScore < 85 ? 'text-amber-600' : 'text-emerald-700'}`}>
                          {r.confidenceScore}%
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={valStyle}>{valStatus}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${style}`}>
                          {r.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/dashboard/records/${r.id}`}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold"
                        >
                          <span>Review</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page >= pagination.totalPages}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
