'use client';

import { useState } from 'react';
import { Settings, Shield, Bell, Database, Key, Check } from 'lucide-react';

export default function SettingsPage() {
  const [ocrEngine, setOcrEngine] = useState('LandSure-OCR-v2.4');
  const [autoValidation, setAutoValidation] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(80);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200">
      <div className="pb-3 border-b border-slate-200/80">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">System Configuration</h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure OCR engine tolerances, automated boundary rules, and notification dispatchers.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-700" />
            <span>OCR & AI Model Parameters</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Active Extraction Model</label>
              <select
                value={ocrEngine}
                onChange={(e) => setOcrEngine(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="LandSure-OCR-v2.4">LandSure Indian Revenue Devanagari/English v2.4 (Active)</option>
                <option value="AWS-Textract">AWS Textract Document Intelligence (External Adapter)</option>
                <option value="Google-Vision">Google Cloud Vision OCR (External Adapter)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Minimum Verification Confidence Threshold ({confidenceThreshold}%)
              </label>
              <input
                type="range"
                min="60"
                max="95"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Records with overall extraction confidence beneath this threshold will be flagged for officer scrutiny.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            {saved ? (
              <>
                <Check className="h-4 w-4" />
                <span>Configuration Saved!</span>
              </>
            ) : (
              <span>Save System Settings</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
