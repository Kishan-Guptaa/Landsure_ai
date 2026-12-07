import Link from 'next/link';
import { 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  Search, 
  Layers, 
  ArrowRight, 
  Award, 
  Lock, 
  Cpu, 
  Database,
  Building2,
  FileCheck,
  Check,
  ChevronRight
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F9FBFC] flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Glass Navigation */}
      <header className="sticky top-0 z-40 w-full glass-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-emerald-700 flex items-center justify-center text-white shadow-sm shadow-emerald-700/20 group-hover:bg-emerald-800 transition">
              <ShieldCheck className="h-5.5 w-5.5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-slate-900 flex items-center gap-1">
                LandSure <span className="text-emerald-700 font-black">AI</span>
              </span>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase -mt-1">
                Cadastral Digitization System
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-9 text-[13px] font-semibold text-slate-600">
            <a href="#features" className="hover:text-emerald-700 transition-colors">Features</a>
            <a href="#workflow" className="hover:text-emerald-700 transition-colors">Processing Pipeline</a>
            <a href="#security" className="hover:text-emerald-700 transition-colors">Security & Audit</a>
            <a href="#roles" className="hover:text-emerald-700 transition-colors">Role Architecture</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100/80 rounded-xl transition-all"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2"
            >
              <span>Access Portal</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-18 pb-24 overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-[#F9FBFC] to-[#F1F5F9]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse"></span>
                Sovereign Land Record Intelligence • Version 2.4
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Transform Legacy Land Records Into{' '}
                <span className="text-emerald-700 underline decoration-emerald-300 decoration-wavy decoration-2">
                  Trusted Digital Data
                </span>
                .
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl font-normal leading-relaxed">
                An intelligent OCR and automated validation platform designed for revenue departments, land registries, and district collectors to digitize paper deeds, eliminate cadastral boundary disputes, and streamline title verification.
              </p>

              <div className="pt-2 flex flex-wrap gap-4 items-center">
                <Link
                  href="/login"
                  className="px-6 py-3.5 text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-sm hover:shadow-md shadow-emerald-900/10 transition-all flex items-center gap-2"
                >
                  <span>Launch Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="px-6 py-3.5 text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300/80 rounded-xl shadow-2xs transition-all flex items-center gap-2"
                >
                  <Layers className="h-4 w-4 text-emerald-700" />
                  <span>Explore Demo</span>
                </Link>
              </div>

              {/* Statistics Strip */}
              <div className="pt-6 grid grid-cols-3 gap-6 border-t border-slate-200/80">
                <div>
                  <p className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">99.4%</p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">Field Extraction Accuracy</p>
                </div>
                <div>
                  <p className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">&lt; 1.4s</p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">Mean Processing Time</p>
                </div>
                <div>
                  <p className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">100%</p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">Immutable Audit Trail</p>
                </div>
              </div>
            </div>

            {/* Visual SaaS Simulation / Card */}
            <div className="lg:col-span-5 relative">
              <div className="premium-card p-6 shadow-xl relative overflow-hidden bg-white">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-rose-400"></div>
                    <div className="h-3 w-3 rounded-full bg-amber-400"></div>
                    <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                    <span className="text-xs font-mono text-slate-400 font-medium ml-2">LandSure ROR Intelligence v2.4</span>
                  </div>
                  <span className="badge-verified">
                    Live Validated
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80">
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="font-bold text-slate-800">Khatauni Extract • Lucknow Sadar</span>
                      <span className="text-emerald-700 font-bold text-xs">96.8% Confidence</span>
                    </div>
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex justify-between border-b border-slate-200/50 pb-1">
                        <span className="text-slate-400">Owner:</span>
                        <span className="font-bold text-slate-800">Ramdhani Yadav</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/50 pb-1">
                        <span className="text-slate-400">Khasra No:</span>
                        <span className="font-bold text-slate-800">142/1</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Area:</span>
                        <span className="font-bold text-slate-800">1.45 Acres</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                      <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3" />
                      </div>
                      <span>Cadastral Boundary Validation: Passed</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                      <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3" />
                      </div>
                      <span>Revenue Court Non-Encumbrance: Clean</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                      <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3" />
                      </div>
                      <span>Sub-Divisional Magistrate Seal Verified</span>
                    </div>
                  </div>

                  <div className="pt-3">
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-600 h-2 rounded-full w-[94%]"></div>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 font-medium mt-1.5">
                      <span>Automated Pipeline</span>
                      <span>Verified & Ready for Archive</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <h2 className="text-xs uppercase tracking-wider font-extrabold text-emerald-700">Platform Capabilities</h2>
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
              Engineered for Precision, Scale, and Legal Defensibility
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              A unified pipeline replacing legacy manual data entry and fragmented land registers with high-throughput AI document intelligence.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="premium-card p-6 space-y-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100">
                <Cpu className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">AI Document Digitization</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Optical character extraction tuned for regional scripts, multilingual land deeds, revenue stamps, and faded hand-written records.
              </p>
            </div>

            <div className="premium-card p-6 space-y-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100">
                <FileCheck className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Intelligent Data Validation</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Automated business rules evaluate Khasra sub-division notation, ceiling limits, duplicate parcels, and geo-administrative hierarchies.
              </p>
            </div>

            <div className="premium-card p-6 space-y-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100">
                <Database className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Secure Land Records DB</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Structured normalization with relational indexing across state, district, tehsil, and village for lightning-fast queries.
              </p>
            </div>

            <div className="premium-card p-6 space-y-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Human-in-the-Loop Review</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Dedicated review center for verification officers to inspect original scans side-by-side with OCR extractions and add remarks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Roles */}
      <section id="security" className="py-20 bg-[#F9FBFC] border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-xs uppercase tracking-wider font-extrabold text-emerald-700">Governance & Compliance</h2>
              <p className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
                Built for Government Audits and High-Security Infrastructure
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Land records demand rigorous non-repudiation. LandSure AI features immutable audit logs, tamper-resistant digital trails, and strict role segregation.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex gap-4 items-start">
                  <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Role-Based Access Control (RBAC)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Separation of duties across Operators, Verification Officers, and Chief Administrators.</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Comprehensive Immutable Audit Trail</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Every OCR extraction, field edit, verification remark, and login is stamped with user identity and timestamp.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl space-y-6 border border-slate-800">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <span className="text-xs uppercase font-extrabold text-emerald-400 tracking-wider">Demo Role Accounts</span>
                <span className="text-xs text-slate-400 font-medium">Pre-seeded Credentials</span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex justify-between font-bold text-slate-200 mb-1">
                    <span>Chief Admin</span>
                    <span className="text-emerald-400 font-bold text-[11px]">Full System Access</span>
                  </div>
                  <p className="text-slate-400 font-mono text-[11px]">admin@landsure.gov.in / password123</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex justify-between font-bold text-slate-200 mb-1">
                    <span>Verification Officer (SDM)</span>
                    <span className="text-amber-400 font-bold text-[11px]">Review & Approval</span>
                  </div>
                  <p className="text-slate-400 font-mono text-[11px]">officer@landsure.gov.in / password123</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex justify-between font-bold text-slate-200 mb-1">
                    <span>Data Entry Operator</span>
                    <span className="text-blue-400 font-bold text-[11px]">Upload & OCR Drafts</span>
                  </div>
                  <p className="text-slate-400 font-mono text-[11px]">operator@landsure.gov.in / password123</p>
                </div>
              </div>

              <Link
                href="/login"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-center block transition-colors text-xs"
              >
                Log In to Explore Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-10 text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-emerald-700 flex items-center justify-center text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-extrabold text-sm text-slate-900">LandSure AI</span>
            <span className="text-slate-400 ml-2">© 2026 LandSure AI Platforms Inc. Capstone Project.</span>
          </div>

          <div className="flex items-center gap-6 font-medium">
            <Link href="/login" className="hover:text-emerald-700 transition">Operator Login</Link>
            <Link href="/dashboard" className="hover:text-emerald-700 transition">Demo Portal</Link>
            <a href="#security" className="hover:text-emerald-700 transition">Security Architecture</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
