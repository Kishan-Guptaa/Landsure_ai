'use client';

import { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  FileCheck,
  CheckCircle,
  Clock,
  MapPin,
  Calendar,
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

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-2 text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        <span className="text-xs">Computing revenue statistics...</span>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const districtDistribution = data?.charts?.districtDistribution || [];
  const categoryDistribution = data?.charts?.categoryDistribution || [];
  const statusDistribution = data?.charts?.statusDistribution || [];
  const monthlyUploads = data?.charts?.monthlyUploads || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200/80">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Cadastral Digitization Analytics</h1>
        <p className="text-xs text-slate-500 mt-1">
          Statewide land record intake trends, district distribution, extraction confidence, and officer turnaround time.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Ingested</span>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.totalRecords}</p>
          <p className="text-[11px] text-emerald-700 font-medium">100% indexed in repository</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Verification Rate</span>
          <p className="text-3xl font-extrabold text-emerald-700">{metrics.completionRate}%</p>
          <p className="text-[11px] text-slate-400">Verified by Revenue Magistrates</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg OCR Accuracy</span>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.averageConfidence}%</p>
          <p className="text-[11px] text-emerald-700 font-medium">Above 80% tolerance gate</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Processing Latency</span>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.averageProcessingTime}</p>
          <p className="text-[11px] text-slate-400">Per document page extraction</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* District Wise Breakdown */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">District-wise Records Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtDistribution}>
                <XAxis dataKey="district" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                />
                <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Land Classification Distribution */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Land Classification (Category)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution}>
                <XAxis dataKey="type" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
