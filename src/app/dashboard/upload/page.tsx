'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Loader2,
  RefreshCw,
  Sparkles,
  Info,
  ShieldCheck,
  Building,
  MapPin,
  Save
} from 'lucide-react';

export default function DocumentUploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [previewName, setPreviewName] = useState('');
  const [state, setState] = useState('Uttar Pradesh');
  const [district, setDistrict] = useState('Lucknow');
  const [tehsil, setTehsil] = useState('Bakshi Ka Talab');
  const [village, setVillage] = useState('Chandrika Puram');
  const [documentType, setDocumentType] = useState('KHASRA_KHATAUNI');

  // Multi-step lifecycle state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [processing, setProcessing] = useState(false);
  const [extractionResult, setExtractionResult] = useState<any>(null);
  const [validationResult, setValidationResult] = useState<any>(null);

  // Editable fields after extraction
  const [formData, setFormData] = useState<any>({
    ownerName: '',
    relativeName: '',
    relationType: 'Father',
    khasraNumber: '',
    khataNumber: '',
    landArea: '',
    areaUnit: 'Acres',
    landType: 'Agricultural',
    ownershipDetails: 'Single Ownership',
    registrationNumber: '',
  });

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setPreviewName(selected.name);
    }
  };

  const handleStartProcessing = async () => {
    setProcessing(true);
    setCurrentStep(2); // Step 2: Processing

    try {
      const body = new FormData();
      if (file) body.append('file', file);
      body.append('state', state);
      body.append('district', district);
      body.append('tehsil', tehsil);
      body.append('village', village);
      body.append('documentType', documentType);

      const res = await fetch('/api/ocr/process', {
        method: 'POST',
        body,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Extraction failed');

      setExtractionResult(data.extracted);
      setValidationResult(data.validation);

      // Populate form for review
      setFormData({
        ownerName: data.extracted.ownerName,
        relativeName: data.extracted.relativeName || '',
        relationType: data.extracted.relationType || 'Father',
        khasraNumber: data.extracted.khasraNumber,
        khataNumber: data.extracted.khataNumber,
        landArea: data.extracted.landArea,
        areaUnit: data.extracted.areaUnit,
        landType: data.extracted.landType,
        ownershipDetails: data.extracted.ownershipDetails,
        registrationNumber: data.extracted.registrationNumber || '',
      });

      setCurrentStep(3); // Step 3: Extracted & Ready for Edit
    } catch (err: any) {
      alert(err.message);
      setCurrentStep(1);
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveRecord = async (submitForVerification: boolean) => {
    setSaving(true);
    try {
      const payload = {
        ...formData,
        state,
        district,
        tehsil,
        village,
        documentType,
        documentName: previewName || 'digitized_deed.pdf',
        fileSize: file?.size || 1540000,
        fileType: file?.type || 'application/pdf',
        confidenceScore: extractionResult?.overallConfidence || 92.5,
        lowConfidenceFields: extractionResult?.lowConfidenceFields || [],
        rawOcrText: extractionResult?.rawOcrText || '',
        aiSummary: extractionResult?.aiSummary || '',
        submitForVerification,
      };

      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Failed to save');

      setSaveSuccess(true);
      setTimeout(() => {
        router.push(`/dashboard/records/${resData.record.id}`);
      }, 1000);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const workflowSteps = [
    { num: 1, label: 'Document Upload' },
    { num: 2, label: 'OCR Extraction' },
    { num: 3, label: 'Data Validation' },
    { num: 4, label: 'Ready for Verification' },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200/80">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Land Record Document Ingestion</h1>
        <p className="text-xs text-slate-500 mt-1">
          Upload cadastral surveys, sale deeds, Patta records, and Khataunis for automated OCR parsing and validation.
        </p>
      </div>

      {/* Processing Lifecycle Stepper */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="grid grid-cols-4 gap-2">
          {workflowSteps.map((s) => (
            <div
              key={s.num}
              className={`flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold ${
                currentStep >= s.num
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                  : 'text-slate-400 bg-slate-50'
              }`}
            >
              <span
                className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  currentStep >= s.num ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {s.num}
              </span>
              <span className="truncate">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Upload & Metadata Input */}
      {currentStep === 1 && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Upload Land Record Document</h2>
              <p className="text-xs text-slate-500 mt-0.5">Accepts PDF, JPG, JPEG, and PNG files up to 25MB.</p>
            </div>

            {/* Dropzone */}
            <div className="border-2 border-dashed border-slate-300 hover:border-emerald-600 rounded-2xl p-8 text-center transition flex flex-col items-center justify-center bg-slate-50/50">
              <UploadCloud className="h-10 w-10 text-emerald-700/80 mb-3" />
              <p className="text-xs font-semibold text-slate-800">
                Drag and drop your scanned deed or survey map here, or{' '}
                <label className="text-emerald-700 hover:underline cursor-pointer">
                  browse files
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Single or multi-page legacy revenue documents</p>

              {previewName && (
                <div className="mt-4 px-3 py-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs flex items-center gap-2 font-medium">
                  <FileText className="h-4 w-4" />
                  <span>Selected: {previewName}</span>
                </div>
              )}
            </div>

            {/* Document Type Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Document Type</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              >
                <option value="KHASRA_KHATAUNI">Khasra / Khatauni (Record of Rights - ROR)</option>
                <option value="SALE_DEED">Registered Sale Deed (बैनामा)</option>
                <option value="PATTA_CERTIFICATE">Patta Certificate (पट्टा आवंटन)</option>
                <option value="MUTATION_REGISTER">Mutation Register (दाखिल खारिज)</option>
                <option value="SURVEY_SETTLEMENT">Cadastral Survey Settlement Sheet</option>
              </select>
            </div>
          </div>

          {/* Revenue Hierarchy Hints */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Revenue Administrative Hierarchy</h2>
              <p className="text-xs text-slate-500 mt-0.5">Provide regional context to assist OCR disambiguation.</p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Tehsil / Taluka</label>
                  <input
                    type="text"
                    value={tehsil}
                    onChange={(e) => setTehsil(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Village (Mauza)</label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleStartProcessing}
              disabled={processing}
              className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-70 rounded-xl shadow-sm transition flex items-center justify-center gap-2 mt-4"
            >
              <Sparkles className="h-4 w-4" />
              <span>Submit for AI Digitization & OCR</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Processing Spinner */}
      {currentStep === 2 && (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-700 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Processing Cadastral Document</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Extracting owner names, parcel boundaries, Khasra numbers, and running cadastral integrity rules...
          </p>
        </div>
      )}

      {/* Step 3: Extracted Data Review & Side-by-Side Comparison */}
      {currentStep === 3 && (
        <div className="space-y-6">
          {/* AI Extraction Confidence Banner */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">OCR Extraction Completed</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {extractionResult?.overallConfidence}% Overall Confidence
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{extractionResult?.aiSummary}</p>
              </div>
            </div>

            {/* Validation Pill */}
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  validationResult?.overallStatus === 'PASSED'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : validationResult?.overallStatus === 'WARNING'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                Validation: {validationResult?.overallStatus} ({validationResult?.score}%)
              </span>
            </div>
          </div>

          {/* Validation Warnings List if any */}
          {validationResult?.issues?.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <span>Automated Validation Flags ({validationResult.issues.length})</span>
              </div>
              <ul className="text-xs text-amber-800 space-y-1 pl-6 list-disc">
                {validationResult.issues.map((iss: any, idx: number) => (
                  <li key={idx}>
                    <span className="font-semibold uppercase text-[10px] bg-amber-200/60 px-1 rounded mr-1">
                      {iss.severity}
                    </span>
                    {iss.message} (Field: {iss.field})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Side by Side: Document Preview (Left) vs Extracted Editable Form (Right) */}
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Left: Original Document Preview Simulation */}
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <span className="text-xs font-bold text-slate-800">Scanned Document OCR Feed</span>
                <span className="text-[10px] text-slate-400 font-mono">{previewName || 'sample_record.pdf'}</span>
              </div>

              <div className="flex-1 bg-slate-900 rounded-xl p-4 font-mono text-[11px] text-emerald-400 leading-relaxed overflow-y-auto max-h-[500px] border border-slate-800">
                <p className="text-slate-400 pb-2 border-b border-slate-800 mb-2">// RAW REVENUE OCR STREAM</p>
                <pre className="whitespace-pre-wrap">{extractionResult?.rawOcrText}</pre>
              </div>
            </div>

            {/* Right: Editable Extracted Fields */}
            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Extracted Revenue Attributes</h3>
                  <p className="text-xs text-slate-400">Review and correct OCR extractions before submitting</p>
                </div>
                <span className="text-xs text-slate-500 font-medium">Editable Fields</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700">Owner Name</label>
                    <span className="text-[10px] text-emerald-700 font-bold">
                      {extractionResult?.fieldConfidences?.ownerName || 95}% conf
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700">Relative / Spouse Name</label>
                    <span className="text-[10px] text-emerald-700 font-bold">
                      {extractionResult?.fieldConfidences?.relativeName || 91}% conf
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.relativeName}
                    onChange={(e) => setFormData({ ...formData, relativeName: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700">Khasra Number (खसरा)</label>
                    <span className="text-[10px] text-emerald-700 font-bold">
                      {extractionResult?.fieldConfidences?.khasraNumber || 88}% conf
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.khasraNumber}
                    onChange={(e) => setFormData({ ...formData, khasraNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700">Khata Number (खाता)</label>
                    <span className="text-[10px] text-emerald-700 font-bold">
                      {extractionResult?.fieldConfidences?.khataNumber || 96}% conf
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.khataNumber}
                    onChange={(e) => setFormData({ ...formData, khataNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700">Land Area</label>
                    <span className="text-[10px] text-emerald-700 font-bold">
                      {extractionResult?.fieldConfidences?.landArea || 84}% conf
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.001"
                      value={formData.landArea}
                      onChange={(e) => setFormData({ ...formData, landArea: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 font-mono"
                    />
                    <select
                      value={formData.areaUnit}
                      onChange={(e) => setFormData({ ...formData, areaUnit: e.target.value })}
                      className="px-2 py-2 text-xs rounded-xl border border-slate-300"
                    >
                      <option value="Acres">Acres</option>
                      <option value="Hectares">Hectares</option>
                      <option value="Bigha">Bigha</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700">Land Classification</label>
                    <span className="text-[10px] text-emerald-700 font-bold">95% conf</span>
                  </div>
                  <select
                    value={formData.landType}
                    onChange={(e) => setFormData({ ...formData, landType: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  >
                    <option value="Agricultural">Agricultural</option>
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Industrial">Industrial</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-300 rounded-xl transition"
                >
                  Reprocess Document
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveRecord(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1.5"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Draft</span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveRecord(true)}
                    className="px-5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-70 rounded-xl shadow-sm transition flex items-center gap-1.5"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit for Verification</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {saveSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-medium text-center">
                  Record saved successfully! Redirecting to record details...
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
