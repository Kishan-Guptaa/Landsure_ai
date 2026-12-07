'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileSpreadsheet,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileUp,
  Search,
  ExternalLink,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

export default function DashboardOverviewPage() {
  const [data, setData] = useState<any>(null);
  const [recentRecords, setRecentRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [analyticsRes, recordsRes] = await Promise.all([
          fetch('/api/analytics'),
          fetch('/api/records?limit=6'),
        ]);

        const analytics = await analyticsRes.json();
        const recordsData = await recordsRes.json();

        setData(analytics);
        setRecentRecords(recordsData.records || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        <p className="text-xs font-semibold">Aggregating statewide land records...</p>
      </div>
    );
  }

  const metrics = data?.metrics || {
    totalRecords: 7,
    digitizedRecords: 6,
    pendingVerification: 2,
    verifiedRecords: 2,
    rejectedRecords: 1,
    averageConfidence: 89.4,
  };

  const statCards = [
    { label: 'Total Land Records', value: metrics.totalRecords, icon: FileSpreadsheet, color: 'text-slate-900', sub: 'Indexed in repository' },
    { label: 'Digitized Records', value: metrics.digitizedRecords, icon: Sparkles, color: 'text-emerald-700', sub: 'Extracted via OCR' },
    { label: 'Pending Review', value: metrics.pendingVerification, icon: Clock, color: 'text-amber-600', sub: 'Awaiting officer sign-off' },
    { label: 'Verified Titles', value: metrics.verifiedRecords, icon: CheckCircle, color: 'text-emerald-700', sub: 'Legally validated' },
    { label: 'Rejected Records', value: metrics.rejectedRecords, icon: XCircle, color: 'text-rose-600', sub: 'Defective / conflicted' },
    { label: 'OCR Accuracy', value: `${metrics.averageConfidence}%`, icon: TrendingUp, color: 'text-emerald-700', sub: 'Mean confidence' },
  ];

  const statusData = data?.charts?.statusDistribution || [];
  const monthlyData = data?.charts?.monthlyUploads || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900">
            Land Records Intelligence Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Real-time cadastral extraction metrics, automated boundary validations, and officer verification status.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/upload"
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-2"
          >
            <FileUp className="h-4 w-4" />
            <span>Upload Document</span>
          </Link>
          <Link
            href="/dashboard/verification"
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition flex items-center gap-2"
          >
            <CheckCircle className="h-4 w-4 text-emerald-700" />
            <span>Verification Queue</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="premium-card p-4.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">{card.label}</span>
                <Icon className={`h-4 w-4 ${card.color} opacity-85`} />
              </div>
              <div className="text-2xl lg:text-[26px] font-black text-slate-900 tracking-tight leading-none">{card.value}</div>
              <p className="text-[11px] text-slate-400 font-semibold">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Monthly Trend Chart */}
        <div className="lg:col-span-8 premium-card p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Digitization & Verification Velocity</h3>
              <p className="text-xs text-slate-400 font-medium">Monthly progression of documents uploaded vs verified</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">6-Month Trend</span>
          </div>

          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px', fontWeight: 600 }}
                />
                <Line type="monotone" dataKey="count" name="Uploaded" stroke="#047857" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="verified" name="Verified" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Verification Status Distribution */}
        <div className="lg:col-span-4 premium-card p-6 space-y-4 flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Verification Status Ratio</h3>
            <p className="text-xs text-slate-400 font-medium">Current state of ingested records</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 text-xs">
            {statusData.map((s: any, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: s.color }}></span>
                <span className="text-slate-600 truncate text-[11px] font-medium">{s.name}:</span>
                <span className="font-extrabold text-slate-900 text-xs">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Records Table */}
      <div className="premium-card overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Recently Processed Land Records</h3>
            <p className="text-xs text-slate-400 font-medium">Latest digitized revenue parcels and cadastral validations</p>
          </div>
          <Link
            href="/dashboard/records"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5"
          >
            <span>View All Records</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-5">Record ID</th>
                <th className="py-3.5 px-5">Owner Name</th>
                <th className="py-3.5 px-5">Khasra / Plot</th>
                <th className="py-3.5 px-5">Khata No.</th>
                <th className="py-3.5 px-5">District / Tehsil</th>
                <th className="py-3.5 px-5">Area</th>
                <th className="py-3.5 px-5">Confidence</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentRecords.map((r) => {
                const badgeClass =
                  r.status === 'VERIFIED'
                    ? 'badge-verified'
                    : r.status === 'PENDING_VERIFICATION'
                    ? 'badge-pending'
                    : r.status === 'REJECTED'
                    ? 'badge-rejected'
                    : 'bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-0.5 rounded-full font-semibold text-[11px]';

                return (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-5 font-mono font-semibold text-slate-800">{r.recordNumber}</td>
                    <td className="py-4 px-5 font-bold text-slate-900">{r.ownerName}</td>
                    <td className="py-4 px-5 font-mono text-slate-700 font-semibold">{r.khasraNumber}</td>
                    <td className="py-4 px-5 font-mono text-slate-500">{r.khataNumber}</td>
                    <td className="py-4 px-5 text-slate-600 font-medium">{r.district}, {r.tehsil}</td>
                    <td className="py-4 px-5 font-semibold text-slate-800">{r.landArea} {r.areaUnit}</td>
                    <td className="py-4 px-5">
                      <span className={`font-bold ${r.confidenceScore < 85 ? 'text-amber-600' : 'text-emerald-700'}`}>
                        {r.confidenceScore}%
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <span className={badgeClass}>
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <Link
                        href={`/dashboard/records/${r.id}`}
                        className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-bold"
                      >
                        <span>Details</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
