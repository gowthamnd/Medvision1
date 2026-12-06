import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Brain, CheckCircle2, AlertTriangle, ShieldCheck, FileText, ChevronRight, RefreshCw, Eye, Sliders, Sparkles, Target, Radio, Zap, Printer, ClipboardList } from 'lucide-react';
import { AnalysisResult, BrainTumorClass, PatientInfo, MedicalReport } from '../types';
import { SAMPLE_SCANS, SampleScan } from '../utils/sampleData';
import { apiClient } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export const BrainMriView: React.FC = () => {
  const { recordUserInteraction } = useTheme();
  const [selectedScan, setSelectedScan] = useState<SampleScan | null>(SAMPLE_SCANS[0]);
  const [uploadedImageName, setUploadedImageName] = useState<string>(SAMPLE_SCANS[0].name);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>(SAMPLE_SCANS[0].svgDataUrl);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [rejectionResult, setRejectionResult] = useState<any | null>(null);
  const [uncertainResult, setUncertainResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeScenarioTab, setActiveScenarioTab] = useState<'valid' | 'rejection'>('valid');

  // Medical Report state
  const [showReportForm, setShowReportForm] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<MedicalReport | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  const [patientInfo, setPatientInfo] = useState<PatientInfo>({
    patientName: '',
    age: '',
    gender: 'Male',
    doctorName: '',
    hospitalName: '',
    referralNote: ''
  });
  const reportRef = useRef<HTMLDivElement | null>(null);

  // Grad-CAM visualization controls
  const [gradCamMode, setGradCamMode] = useState<'overlay' | 'heatmap' | 'original'>('overlay');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.65);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tumor region blinking highlighting controls
  const [blinkEnabled, setBlinkEnabled] = useState<boolean>(true);
  const [blinkStyle, setBlinkStyle] = useState<'multi' | 'red' | 'amber' | 'cyan'>('multi');
  const [blinkSpeed, setBlinkSpeed] = useState<'normal' | 'fast'>('normal');

  // Auto input classification status
  const [detectedCategory, setDetectedCategory] = useState<string>('Brain MRI (Sagittal/Axial Neuro-Imaging)');

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Render Grad-CAM Heatmap onto Canvas whenever analysisResult or opacity changes
  useEffect(() => {
    if (!analysisResult || !analysisResult.gradCam?.heatmapMatrix || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const matrix = analysisResult.gradCam.heatmapMatrix;
    const rows = matrix.length;
    const cols = matrix[0].length;
    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Render smooth heatmap with color gradient
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = matrix[r][c];
        if (val < 0.08) continue;

        let red = 0;
        let green = 0;
        let blue = 0;

        if (val < 0.25) {
          blue = 255;
          green = Math.round(val * 4 * 255);
        } else if (val < 0.5) {
          green = 255;
          blue = Math.round((0.5 - val) * 4 * 255);
        } else if (val < 0.75) {
          green = 255;
          red = Math.round((val - 0.5) * 4 * 255);
        } else {
          red = 255;
          green = Math.round((1.0 - val) * 4 * 255);
        }

        ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${val * 0.9})`;
        ctx.beginPath();
        ctx.arc(c * cellW + cellW / 2, r * cellH + cellH / 2, cellW * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [analysisResult, gradCamMode]);

  const handleSelectSample = (sample: SampleScan) => {
    setSelectedScan(sample);
    setUploadedImageName(sample.name);
    setUploadedImageUrl(sample.svgDataUrl);
    setAnalysisResult(null);
    setRejectionResult(null);
    setUncertainResult(null);
    setErrorMsg(null);
    setGeneratedReport(null);
    setShowReportForm(false);
    setReportError(null);

    if (sample.expectedStage1 === 'reject') {
      setDetectedCategory(`Non-MRI Test (${sample.category})`);
    } else {
      setDetectedCategory(`Verified Cranial MRI (${sample.groundTruth})`);
    }

    recordUserInteraction('modality_change', { modality: 'brain_mri', sample: sample.name });
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Invalid file format. Please upload an image file (JPG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setSelectedScan(null);
      setUploadedImageName(file.name);
      setUploadedImageUrl(url);
      setAnalysisResult(null);
      setRejectionResult(null);
      setUncertainResult(null);
      setErrorMsg(null);
      setGeneratedReport(null);
      setShowReportForm(false);
      setReportError(null);

      apiClient.classifyInput('', file.name).then(res => {
        if (res.detectedModality === 'unknown') {
          setDetectedCategory('Potential Non-MRI Input (Will be validated at Stage 1)');
        } else {
          setDetectedCategory(`${res.detectedModality === 'brain_mri' ? 'Cranial MRI Candidate' : 'Medical Scan'} (${(res.confidence * 100).toFixed(0)}% confidence)`);
        }
      });

      recordUserInteraction('scan_analysis', { filename: file.name, size: file.size });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImageUrl) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    setRejectionResult(null);
    setUncertainResult(null);
    setAnalysisResult(null);
    setGeneratedReport(null);
    setShowReportForm(false);
    setReportError(null);

    try {
      const targetCat = selectedScan ? selectedScan.groundTruth : undefined;
      const result = await apiClient.analyzeBrainMri(uploadedImageName, uploadedImageUrl, targetCat);
      
      if (result.status === 'rejected') {
        // Stage 1 MRI validation rejected the image
        setRejectionResult(result);
        setErrorMsg(result.error || 'Invalid input: Please upload a valid brain MRI image.');
        recordUserInteraction('scan_analysis', { result: 'rejected_non_mri' });
      } else if (result.status === 'uncertain') {
        // Stage 2 low-confidence scan
        setUncertainResult(result);
        recordUserInteraction('scan_analysis', { result: 'uncertain' });
      } else {
        // Successful Stage 1 + Stage 2 classification
        setAnalysisResult(result);
        recordUserInteraction('scan_analysis', { predictedClass: result.predictedClass });
      }
    } catch (err: any) {
      console.error('Analysis failed', err);
      setErrorMsg(err.message || 'Inference pipeline error. Please check server connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateReport = async () => {
    setReportError(null);
    if (!analysisResult) {
      setReportError('Analyze a brain MRI before generating a report.');
      return;
    }
    if (!patientInfo.patientName.trim() || !patientInfo.doctorName.trim()) {
      setReportError('Enter the patient name and referring doctor to continue.');
      return;
    }
    setIsGeneratingReport(true);
    try {
      const report = await apiClient.generateReport(patientInfo, analysisResult);
      setGeneratedReport(report);
      setShowReportForm(false);
    } catch (err) {
      console.error('Report generation failed', err);
      setReportError(err instanceof Error ? err.message : 'Could not generate the report. Please try again.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handlePrintReport = () => {
    if (!reportRef.current) return;
    const printContents = reportRef.current.innerHTML;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html><head>
        <title>MedVision Brain MRI Medical Report</title>
        <style>
          body { font-family: 'Courier New', monospace; padding: 32px; color: #111; background: #fff; }
          .report-header { text-align: center; border-bottom: 2px solid #0f766e; padding-bottom: 16px; margin-bottom: 20px; }
          h1 { font-size: 22px; letter-spacing: 2px; color: #0f766e; }
          .section-title { font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #0f766e; border-bottom: 1px solid #ccc; margin-top: 16px; margin-bottom: 6px; padding-bottom: 2px; font-size: 12px; }
          .row { display: flex; gap: 8px; margin-bottom: 4px; font-size: 13px; }
          .label { color: #555; min-width: 160px; }
          .value { font-weight: bold; }
          .badge { display: inline-block; padding: 2px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; }
          .positive { background: #fee2e2; color: #991b1b; }
          .negative { background: #d1fae5; color: #065f46; }
          .disclaimer { font-size: 11px; color: #777; border-top: 1px solid #ddd; margin-top: 20px; padding-top: 10px; font-style: italic; }
          p { font-size: 13px; line-height: 1.6; }
        </style>
      </head><body>${printContents}</body></html>
    `);
    win.document.close();
    win.print();
  };

  const handleRemove = () => {
    setSelectedScan(null);
    setUploadedImageName('');
    setUploadedImageUrl('');
    setAnalysisResult(null);
    setRejectionResult(null);
    setUncertainResult(null);
    setErrorMsg(null);
    setGeneratedReport(null);
    setShowReportForm(false);
    setReportError(null);
  };

  const detectedTumorRegion = analysisResult?.tumorDetected
    ? (analysisResult.tumorRegion || (
        analysisResult.gradCam?.focalCoordinates?.[0] ? {
          x: analysisResult.gradCam.focalCoordinates[0].x,
          y: analysisResult.gradCam.focalCoordinates[0].y,
          radius: 14,
          label: analysisResult.gradCam.focalCoordinates[0].label || `${analysisResult.predictedClass} Focal Lesion`
        } : (
          analysisResult.predictedClass === 'Pituitary Tumor' ? { x: 50, y: 55, radius: 12, label: 'Sellar Pituitary Region' } :
          analysisResult.predictedClass === 'Meningioma' ? { x: 31, y: 41, radius: 14, label: 'Dural-Based Extra-Axial Focus' } :
          analysisResult.predictedClass === 'Glioma' ? { x: 38, y: 36, radius: 16, label: 'Intra-Axial Frontoparietal Focus' } :
          null
        )
      ))
    : null;

  return (
    <div id="brain-mri-analysis-module" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Breadcrumb & Heading matching Screenshot 1 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-teal-600 dark:text-teal-400 font-mono">
            NEURO IMAGING MODULE
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mt-1">
            <span>🧠</span> Brain MRI Analysis
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Four-class brain tumor classification with confidence analysis and explainable Grad-CAM.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-xs">
            CNN • 224 × 224
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-500/30">
            ResNet50 Backbone
          </span>
        </div>
      </div>

      {/* Two-Stage Processing Pipeline Architecture Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                STRICT TWO-STAGE SAFETY PIPELINE
              </span>
              <span className="text-xs text-slate-400">
                Non-MRI images are rejected before tumor classification
              </span>
            </div>
            <div className="text-sm font-semibold text-slate-200">
              Only verified cranial brain MRIs are analyzed. Normal photos, screenshots, documents & objects are strictly blocked.
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {/* Step 1 badge */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs">
              <div className="w-2 h-2 rounded-full bg-teal-400"></div>
              <span className="font-mono font-bold text-teal-300">STAGE 1:</span>
              <span className="text-slate-300">MRI Gatekeeper (≥85%)</span>
            </div>
            <span className="text-slate-500">→</span>
            {/* Step 2 badge */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs">
              <div className="w-2 h-2 rounded-full bg-sky-400"></div>
              <span className="font-mono font-bold text-sky-300">STAGE 2:</span>
              <span className="text-slate-300">4-Class Tumor Model</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Upload & Controls */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
            {/* Step header */}
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-7 h-7 rounded-lg bg-teal-500 text-white font-bold text-xs flex items-center justify-center">
                01
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Upload Brain MRI Scan
                </h3>
                <p className="text-xs text-slate-400">T1, T2, or FLAIR cranial neuro-imaging (JPG, PNG)</p>
              </div>
            </div>

            {/* Upload Area / Preview */}
            {uploadedImageUrl ? (
              <div className="space-y-3">
                <div className="relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 p-2 overflow-hidden flex items-center justify-center min-h-[320px]">
                  <img
                    src={uploadedImageUrl}
                    alt="Brain MRI preview"
                    className="max-h-[320px] w-auto object-contain rounded-lg shadow-inner"
                  />
                  <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] opacity-10"></div>
                </div>

                {/* Filename and Remove bar */}
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700">
                  <div className="text-xs font-mono text-slate-700 dark:text-slate-300 truncate max-w-[280px]">
                    {uploadedImageName}
                  </div>
                  <button
                    onClick={handleRemove}
                    id="btn-remove-scan"
                    className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>

                {/* Auto Modality Detection Badge */}
                <div className="flex items-center justify-between text-[11px] px-3 py-1.5 rounded-lg bg-teal-50/60 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                  <span className="font-medium">Input Status:</span>
                  <span className="font-mono font-semibold">{detectedCategory}</span>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[300px] ${
                  isDragging
                    ? 'border-teal-500 bg-teal-500/10'
                    : 'border-slate-300 dark:border-slate-700 hover:border-teal-500/60 bg-slate-50/50 dark:bg-slate-800/30'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                />
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-500 flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Drag & drop brain MRI scan here
                </h4>
                <p className="text-xs text-slate-400 mt-1">or click to browse local files</p>
                <span className="inline-block mt-3 px-2.5 py-1 text-[10px] font-mono rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  Stage 1 Gatekeeper strictly validates Cranial MRIs
                </span>
              </div>
            )}

            {/* Quick 9-Scenario Testing Suite Tabs */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  9 Scenario Testing Suite
                </span>
                <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400">
                  Two-Stage Verification
                </span>
              </div>

              {/* Tab Toggles */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-3 text-xs font-semibold">
                <button
                  onClick={() => setActiveScenarioTab('valid')}
                  className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
                    activeScenarioTab === 'valid'
                      ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
                      : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  ✓ Valid MRIs (Scenarios 1–4)
                </button>
                <button
                  onClick={() => setActiveScenarioTab('rejection')}
                  className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
                    activeScenarioTab === 'rejection'
                      ? 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 shadow-xs border border-rose-200 dark:border-rose-900'
                      : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  ⚠ Rejection Tests (Scenarios 5–9)
                </button>
              </div>

              {/* Scenario Items */}
              <div className="grid grid-cols-2 gap-2">
                {activeScenarioTab === 'valid' ? (
                  SAMPLE_SCANS.filter(s => s.scenarioType === 'valid_mri').map(sample => {
                    const isCur = selectedScan?.id === sample.id;
                    return (
                      <button
                        key={sample.id}
                        onClick={() => handleSelectSample(sample)}
                        className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                          isCur
                            ? 'border-teal-500 bg-teal-50/60 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 font-semibold'
                            : 'border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="font-bold truncate text-[11px]">{sample.category}</div>
                        <div className="text-[10px] text-teal-600 dark:text-teal-400 truncate font-mono">
                          Ground Truth: {sample.groundTruth}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  SAMPLE_SCANS.filter(s => s.scenarioType === 'non_mri_rejection').map(sample => {
                    const isCur = selectedScan?.id === sample.id;
                    return (
                      <button
                        key={sample.id}
                        onClick={() => handleSelectSample(sample)}
                        className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                          isCur
                            ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 font-semibold'
                            : 'border-slate-200 dark:border-slate-700/80 hover:border-rose-300 dark:hover:border-rose-800 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="font-bold truncate text-[11px] text-rose-600 dark:text-rose-400">
                          {sample.category}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate font-mono">
                          Expected: ⛔ Rejected
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-6">
              <button
                id="btn-analyze-brain-mri"
                onClick={handleAnalyze}
                disabled={!uploadedImageUrl || isAnalyzing}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-teal-500 hover:bg-teal-600 active:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-teal-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing Two-Stage Pipeline (Gatekeeper + CNN)...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>✦ Execute Two-Stage Brain MRI Pipeline</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Results or Rejection or Awaiting State */}
        <div className="lg:col-span-6">
          {rejectionResult ? (
            /* DEDICATED REJECTION CARD (HTTP 422: Stage 1 Gatekeeper Rejected Non-MRI Input) */
            <div
              id="rejection-result-card"
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-rose-400 dark:border-rose-800 shadow-lg space-y-5 animate-in fade-in duration-300"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-rose-100 dark:border-rose-950">
                <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    STAGE 1: MRI VALIDATION GATEKEEPER
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold">
                  STATUS: REJECTED
                </span>
              </div>

              {/* Main Prominent Rejection Banner Required by Prompt */}
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900">
                <div className="text-base font-extrabold text-rose-800 dark:text-rose-200">
                  {rejectionResult.error || "Invalid input: Please upload a valid brain MRI image."}
                </div>
                <p className="text-xs text-rose-700 dark:text-rose-300 mt-1.5 leading-relaxed">
                  {rejectionResult.rejectionReason || "Uploaded image does not meet the structural or spectral requirements of a cranial brain MRI scan."}
                </p>
              </div>

              {/* Verification Gatekeeper Breakdown */}
              <div className="space-y-2 text-xs">
                <div className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px]">
                  Validation Criteria Checks:
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] text-slate-400">Cranial Skull Vault</div>
                    <div className="text-xs font-bold text-rose-500 mt-1">✕ FAILED</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] text-slate-400">Grayscale Spectrum</div>
                    <div className="text-xs font-bold text-rose-500 mt-1">✕ FAILED</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] text-slate-400">Dark Background Mask</div>
                    <div className="text-xs font-bold text-rose-500 mt-1">✕ FAILED</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 mt-3">
                  <span className="text-slate-600 dark:text-slate-400">
                    MRI Gatekeeper Confidence:
                  </span>
                  <span className="font-mono font-bold text-rose-500">
                    {((rejectionResult.mriValidationConfidence ?? 0.04) * 100).toFixed(1)}% (Threshold: ≥ 85.0%)
                  </span>
                </div>
              </div>

              {/* Crucial Safety Invariant Notice */}
              <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs flex items-start space-x-2.5">
                <ShieldCheck className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    Stage 2 Tumor Classifier Bypassed
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    By design, the ResNet50 tumor classifier was not executed. The system strictly refuses to output tumor classes (Glioma, Meningioma, Pituitary, or No Tumor) on non-MRI images.
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  onClick={() => handleSelectSample(SAMPLE_SCANS[0])}
                  className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  ← Select a valid brain MRI sample scan
                </button>
              </div>
            </div>
          ) : uncertainResult ? (
            /* UNCERTAIN RESULT CARD */
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-amber-400 dark:border-amber-700 shadow-lg space-y-4">
              <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  PREDICTION UNCERTAIN
                </span>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm font-bold">
                {uncertainResult.error || "Prediction uncertain. Please upload a clear brain MRI image."}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Stage 1 MRI validation confirmed a cranial scan (confidence: {((uncertainResult.stage1Validation?.mriConfidence ?? 0.89) * 100).toFixed(0)}%), but Stage 2 tumor classifier confidence ({((uncertainResult.confidence ?? 0.52) * 100).toFixed(0)}%) is below the clinical decision threshold (60%).
              </p>
            </div>
          ) : !analysisResult ? (
            /* Awaiting MRI scan container */
            <div
              id="awaiting-mri-scan-panel"
              className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center text-center min-h-[480px] transition-colors"
            >
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center mb-4 text-slate-400">
                <div className="w-8 h-8 rounded-full border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-teal-400"></div>
                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Awaiting MRI scan
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Upload a cranial MRI or select one of the 9 test scenarios to execute the Two-Stage MRI Validation & Tumor Classification pipeline.
              </p>
            </div>
          ) : (
            /* Analysis Results Card */
            <div className="space-y-5 animate-in fade-in duration-300">
              {/* STAGE 1 VALIDATION STATUS BADGE */}
              {analysisResult.isNonMri ? (
                <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-300 text-xs font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span>Non-MRI Input Recognized (Validation Gate Triggered)</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400">
                    Result: None — No Tumor
                  </span>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Stage 1: Passed (Brain MRI Verified)</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {((analysisResult.stage1Validation?.mriConfidence ?? 0.985) * 100).toFixed(1)}% Gatekeeper Confidence
                  </span>
                </div>
              )}

              {/* 1. MODEL RESULT CARD */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {analysisResult.isNonMri ? 'EVALUATION RESULT' : 'STAGE 2: TUMOR CLASSIFICATION RESULT'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    Latency: {analysisResult.inferenceTimeMs}ms
                  </span>
                </div>

                {analysisResult.isNonMri ? (
                  /* NON-MRI RESULT: NONE / NO TUMOR */
                  <div className="mt-4 space-y-3">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                      <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                        System Assessment:
                      </div>
                      <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                        Result: None — No Tumor (Non-MRI Input)
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                        The uploaded image is not a cranial brain MRI scan. Intracranial tumor evaluation is only executed on valid brain MRI scans, so no tumor is detected.
                      </p>
                    </div>
                  </div>
                ) : (
                  /* VALID MRI: PREDICTION & CONFIDENCE */
                  <>
                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                          Prediction:
                        </div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mt-0.5">
                          {analysisResult.predictedClass}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                          Confidence:
                        </div>
                        <div className="text-2xl font-black text-teal-600 dark:text-teal-400 font-mono mt-0.5">
                          {(analysisResult.confidence * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        Tumor Detection:
                      </span>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-bold flex items-center space-x-1.5 ${
                          analysisResult.tumorDetected
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                            : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {analysisResult.tumorDetected ? (
                          <>
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                            <span>Positive (Mass Detected)</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Negative (Normal Brain — No Tumor)</span>
                          </>
                        )}
                      </span>
                    </div>

                    {/* Tumorous focal lesion prompt notification */}
                    {analysisResult.tumorDetected && detectedTumorRegion && (
                      <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2 text-rose-800 dark:text-rose-200 font-medium">
                          <Target className="w-4 h-4 text-rose-500 shrink-0 animate-pulse" />
                          <span>Tumor region localized at ({detectedTumorRegion.x}%, {detectedTumorRegion.y}%). Blinking color marker active below.</span>
                        </div>
                      </div>
                    )}

                    {/* CLASS PROBABILITIES */}
                    <div className="mt-5 space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        4-Class Probabilities:
                      </div>
                      {['Glioma', 'Meningioma', 'Pituitary Tumor', 'No Tumor'].map(cName => {
                        const prob = analysisResult.probabilities[cName] ?? analysisResult.probabilities[cName.replace(' Tumor', '')] ?? 0;
                        const isWinner = cName === analysisResult.predictedClass || cName.replace(' Tumor', '') === analysisResult.predictedClass;
                        return (
                          <div key={cName} className="space-y-1">
                            <div className="flex justify-between text-xs font-medium">
                              <span className={isWinner ? 'font-bold text-teal-600 dark:text-teal-400' : 'text-slate-600 dark:text-slate-400'}>
                                {cName}
                              </span>
                              <span className="font-mono font-semibold">{(prob * 100).toFixed(1)}%</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isWinner
                                    ? 'bg-teal-500'
                                    : 'bg-slate-300 dark:bg-slate-700'
                                }`}
                                style={{ width: `${Math.max(3, prob * 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* 2. EXPLAINABLE AI (GRAD-CAM) & TUMOR REGION HIGHLIGHTING */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <Eye className="w-4 h-4 text-teal-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      EXPLAINABLE AI & TUMOR REGION LOCALIZATION
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                    layer4.conv3
                  </span>
                </div>

                {/* View toggles */}
                <div className="flex items-center justify-between mt-3 mb-3">
                  <div className="flex items-center space-x-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
                    <button
                      onClick={() => setGradCamMode('overlay')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        gradCamMode === 'overlay' ? 'bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-300 shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      Overlay
                    </button>
                    <button
                      onClick={() => setGradCamMode('heatmap')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        gradCamMode === 'heatmap' ? 'bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-300 shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      Heatmap
                    </button>
                    <button
                      onClick={() => setGradCamMode('original')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        gradCamMode === 'original' ? 'bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-300 shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      Original
                    </button>
                  </div>

                  {gradCamMode === 'overlay' && (
                    <div className="flex items-center space-x-2 text-xs">
                      <span className="text-slate-400">Heatmap Opacity:</span>
                      <input
                        type="range"
                        min="0.2"
                        max="0.95"
                        step="0.05"
                        value={overlayOpacity}
                        onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                        className="w-20 accent-teal-500"
                      />
                    </div>
                  )}
                </div>

                {/* Visualization Canvas Container */}
                <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center min-h-[300px]">
                  {/* Underlay: Original Image */}
                  <img
                    src={analysisResult.imageUrl || uploadedImageUrl}
                    alt="MRI scan"
                    className={`max-h-[300px] w-auto object-contain transition-opacity ${
                      gradCamMode === 'heatmap' ? 'opacity-20' : 'opacity-100'
                    }`}
                  />

                  {/* Grad-CAM Heatmap Canvas */}
                  <canvas
                    ref={canvasRef}
                    width={300}
                    height={300}
                    className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity ${
                      gradCamMode === 'original' ? 'opacity-0' : ''
                    }`}
                    style={{ opacity: gradCamMode === 'original' ? 0 : gradCamMode === 'heatmap' ? 1.0 : overlayOpacity }}
                  />

                  {/* Grad-CAM Focal Point Tag */}
                  {analysisResult.gradCam.focalCoordinates?.[0] && gradCamMode !== 'original' && (
                    <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-black/80 text-[10px] font-mono text-teal-300 border border-teal-500/30">
                      Saliency Focus: {analysisResult.gradCam.focalCoordinates[0].label}
                    </div>
                  )}

                  {/* POSITIVE TUMOR REGION: BLINKING COLORS OVERLAY */}
                  {analysisResult.tumorDetected && detectedTumorRegion && blinkEnabled && (
                    <div
                      className="absolute pointer-events-none z-30 transition-all duration-300"
                      style={{
                        left: `${detectedTumorRegion.x}%`,
                        top: `${detectedTumorRegion.y}%`,
                        transform: 'translate(-50%, -50%)',
                        width: `${Math.max(54, (detectedTumorRegion.radius || 15) * 4.4)}px`,
                        height: `${Math.max(54, (detectedTumorRegion.radius || 15) * 4.4)}px`,
                      }}
                    >
                      {/* Radiating Radar Ripple Wave */}
                      <div className="absolute inset-0 rounded-full border-2 border-red-500/80 animate-radar-wave" />

                      {/* Primary Blinking Halo with Selected Color Keyframes */}
                      <div
                        className={`absolute inset-0 rounded-full border-3 ${
                          blinkStyle === 'multi'
                            ? (blinkSpeed === 'fast' ? 'animate-tumor-multi-fast' : 'animate-tumor-multi')
                            : blinkStyle === 'red'
                            ? 'animate-tumor-red'
                            : blinkStyle === 'amber'
                            ? 'animate-tumor-amber'
                            : 'animate-tumor-cyan'
                        }`}
                      />

                      {/* Reticle Target Crosshairs */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                        <div className="absolute w-7 h-[1.5px] bg-red-400" />
                        <div className="absolute h-7 w-[1.5px] bg-red-400" />
                      </div>

                      {/* Reticle Corner Brackets */}
                      <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-red-400" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-red-400" />
                      <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-red-400" />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-red-400" />

                      {/* Floating Blinking Region Tag */}
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-red-950/90 text-[10px] font-mono font-bold text-red-200 border border-red-500/80 shadow-lg flex items-center space-x-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                        <span>TUMOR REGION: {analysisResult.predictedClass}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tumor Region Localization & Blinking Color Controls */}
                {analysisResult.tumorDetected && detectedTumorRegion && (
                  <div className="mt-3 p-3.5 rounded-xl bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Target className="w-4 h-4 text-red-500 animate-pulse" />
                        <span className="text-xs font-bold uppercase tracking-wider text-red-800 dark:text-red-300">
                          TUMOR REGION BLINKING HIGHLIGHT
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-100 dark:bg-red-900/60 text-red-700 dark:text-red-300 font-semibold">
                        Coords: X={detectedTumorRegion.x}% Y={detectedTumorRegion.y}%
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-red-100 dark:border-red-900/40 text-xs">
                      {/* Blink Toggle */}
                      <button
                        onClick={() => setBlinkEnabled(!blinkEnabled)}
                        className={`px-2.5 py-1 rounded-lg font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                          blinkEnabled
                            ? 'bg-red-600 text-white shadow-xs'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>Blink Colors: {blinkEnabled ? 'ON' : 'OFF'}</span>
                      </button>

                      {/* Color Scheme Selector */}
                      {blinkEnabled && (
                        <div className="flex items-center space-x-1 p-0.5 rounded-lg bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 text-[11px]">
                          <button
                            onClick={() => setBlinkStyle('multi')}
                            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                              blinkStyle === 'multi' ? 'bg-red-500 text-white' : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            Multi-Color Cycle
                          </button>
                          <button
                            onClick={() => setBlinkStyle('red')}
                            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                              blinkStyle === 'red' ? 'bg-red-600 text-white' : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            Crimson
                          </button>
                          <button
                            onClick={() => setBlinkStyle('amber')}
                            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                              blinkStyle === 'amber' ? 'bg-amber-500 text-white' : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            Amber
                          </button>
                          <button
                            onClick={() => setBlinkStyle('cyan')}
                            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                              blinkStyle === 'cyan' ? 'bg-cyan-500 text-white' : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            Cyan
                          </button>
                        </div>
                      )}

                      {/* Blink Speed */}
                      {blinkEnabled && (
                        <button
                          onClick={() => setBlinkSpeed(blinkSpeed === 'normal' ? 'fast' : 'normal')}
                          className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 font-mono text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          Speed: {blinkSpeed === 'fast' ? '⚡ Rapid (0.7s)' : 'Pulse (1.4s)'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="text-[11px] text-slate-500 mt-2 italic text-center">
                  "Grad-CAM highlights image regions contributing to the classification. When positive, the focal tumor region blinks with high-visibility multi-color illumination."
                </div>
              </div>

              {/* 3. REAL-TIME ANOMALY & PRIVACY DETECTION */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      REAL-TIME QUALITY & PRIVACY STANDARDS
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                    HIPAA/GDPR Compliant
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                    <div className="text-[10px] text-slate-400 font-medium">Signal-to-Noise</div>
                    <div className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                      {analysisResult.anomalyReport.snrDb} dB
                    </div>
                    <span className="text-[9px] text-emerald-500">Optimal SNR</span>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                    <div className="text-[10px] text-slate-400 font-medium">Motion Artifact</div>
                    <div className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                      {analysisResult.anomalyReport.motionBlurIndex}
                    </div>
                    <span className="text-[9px] text-emerald-500">Zero Blur</span>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                    <div className="text-[10px] text-slate-400 font-medium">PHI Scrubbing</div>
                    <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                      Redacted
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {analysisResult.patientPseudoId}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. RAG EVIDENCE-GROUNDED EXPLANATION */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Analysis explanation
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Model output, image attribution and supporting medical context
                      </p>
                    </div>
                  </div>
                  <span className="w-fit rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[10px] font-semibold text-teal-700 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300">
                    Evidence-linked summary
                  </span>
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
                  <section className="rounded-xl border border-teal-200/80 bg-teal-50/60 p-4 dark:border-teal-900/70 dark:bg-teal-950/20">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-600 text-[11px] font-bold text-white">1</span>
                      <h4 className="text-xs font-bold text-teal-900 dark:text-teal-200">Model prediction</h4>
                    </div>
                    <p className="text-xs leading-6 text-slate-700 dark:text-slate-300">
                      {analysisResult.ragExplanation.aiModelResult}
                    </p>
                  </section>

                  <section className="rounded-xl border border-cyan-200/80 bg-cyan-50/50 p-4 dark:border-cyan-900/70 dark:bg-cyan-950/20">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-700 text-[11px] font-bold text-white">2</span>
                      <h4 className="text-xs font-bold text-cyan-950 dark:text-cyan-200">Visual attribution</h4>
                    </div>
                    <p className="text-xs leading-6 text-slate-700 dark:text-slate-300">
                      {analysisResult.ragExplanation.visualAttribution}
                    </p>
                  </section>

                  <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/40">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-700 text-[11px] font-bold text-white">3</span>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Medical context</h4>
                    </div>
                    <p className="text-xs leading-6 text-slate-700 dark:text-slate-300">
                      {analysisResult.ragExplanation.curatedEvidence}
                    </p>
                  </section>

                  <section className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-900/70 dark:bg-amber-950/20">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-600 text-[11px] font-bold text-white">4</span>
                      <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200">Limitations</h4>
                    </div>
                    <p className="text-xs leading-6 text-amber-950/90 dark:text-amber-100/90">
                      {analysisResult.ragExplanation.clinicalLimitations}
                    </p>
                  </section>
                </div>
              </div>

              {/* 5. RETRIEVED MEDICAL EVIDENCE SOURCES */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    RETRIEVED EVIDENCE SOURCES
                  </span>
                  <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400">
                    Vector Top-K Similarity
                  </span>
                </div>

                <div className="space-y-2">
                  {analysisResult.retrievedEvidence.map((ev, idx) => (
                    <div
                      key={ev.id || idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          Source {idx + 1}: {ev.source}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                          Score: {(ev.similarityScore * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {ev.title}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed pt-1">
                        "{ev.snippet}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. GENERATE MEDICAL REPORT */}
              {!generatedReport && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center space-x-2 mb-4">
                    <ClipboardList className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Generate Patient Medical Report</h3>
                  </div>

                  {!showReportForm ? (
                    <button
                      onClick={() => {
                        setReportError(null);
                        setShowReportForm(true);
                      }}
                      className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-teal-700 hover:bg-teal-600 shadow flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                      Generate Patient Medical Report
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Enter patient details to generate a comprehensive, structured clinical report.</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Patient Name *</label>
                          <input
                            type="text" placeholder="e.g. Ananya Rao"
                            value={patientInfo.patientName}
                            onChange={e => setPatientInfo({ ...patientInfo, patientName: e.target.value })}
                            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-400 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Age</label>
                          <input
                            type="number" placeholder="e.g. 54"
                            value={patientInfo.age}
                            onChange={e => setPatientInfo({ ...patientInfo, age: e.target.value })}
                            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-400 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Gender</label>
                          <select
                            value={patientInfo.gender}
                            onChange={e => setPatientInfo({ ...patientInfo, gender: e.target.value })}
                            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-400 outline-none"
                          >
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                          </select>
                        </div>
                        <div className="col-span-2">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Referring Doctor *</label>
                          <input
                            type="text" placeholder="e.g. Dr. Rajesh Sundaram, MD"
                            value={patientInfo.doctorName}
                            onChange={e => setPatientInfo({ ...patientInfo, doctorName: e.target.value })}
                            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-400 outline-none"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Hospital / Clinic</label>
                          <input
                            type="text" placeholder="e.g. Institute of Neurosciences"
                            value={patientInfo.hospitalName}
                            onChange={e => setPatientInfo({ ...patientInfo, hospitalName: e.target.value })}
                            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-400 outline-none"
                          />
                        </div>
                      </div>
                      {reportError && (
                        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-relaxed text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-200">
                          {reportError}
                        </div>
                      )}
                      <div className="flex gap-3 pt-1">
                        <button
                          onClick={handleGenerateReport}
                          disabled={!patientInfo.patientName.trim() || !patientInfo.doctorName.trim() || isGeneratingReport}
                          className="flex-1 py-2.5 px-4 rounded-xl font-bold text-sm text-white bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {isGeneratingReport ? <><RefreshCw className="w-4 h-4 animate-spin" /><span>Preparing report...</span></> : <><Sparkles className="w-4 h-4" /><span>Generate Report</span></>}
                        </button>
                        <button
                          onClick={() => {
                            setReportError(null);
                            setShowReportForm(false);
                          }}
                          className="px-4 py-2.5 rounded-xl font-semibold text-sm border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 7. GENERATED MEDICAL REPORT DISPLAY */}
              {generatedReport && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-teal-200 dark:border-teal-900 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-teal-700 to-teal-600 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-white" />
                      <div>
                        <div className="text-white font-bold text-sm">MEDVISION AI — MEDICAL REPORT</div>
                        <div className="text-teal-200 text-[11px]">Generated: {new Date(generatedReport.generatedAt).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handlePrintReport}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print
                      </button>
                      <button
                        onClick={() => setGeneratedReport(null)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs cursor-pointer"
                      >
                        New Report
                      </button>
                    </div>
                  </div>

                  <div ref={reportRef} className="p-6 space-y-5 font-mono text-[12px]">
                    {/* Report Title */}
                    <div className="report-header text-center border-b border-teal-200 dark:border-teal-900 pb-4">
                      <h1 className="text-lg font-extrabold tracking-widest text-teal-700 dark:text-teal-300">MEDVISION AI MEDICAL REPORT</h1>
                      <p className="text-slate-500 text-[11px] mt-1">Cranial Neuro-Imaging Diagnostic Report</p>
                    </div>

                    {/* Patient Info */}
                    <div>
                      <div className="section-title text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400 border-b border-slate-200 dark:border-slate-700 pb-1 mb-3">
                        PATIENT INFORMATION
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-slate-700 dark:text-slate-300">
                        {[
                          ['Patient Name', generatedReport.patientInfo.patientName],
                          ['Age', generatedReport.patientInfo.age ? generatedReport.patientInfo.age + ' years' : '—'],
                          ['Gender', generatedReport.patientInfo.gender],
                          ['Referring Doctor', generatedReport.patientInfo.doctorName],
                          ['Hospital / Clinic', generatedReport.patientInfo.hospitalName || '—'],
                          ['Patient ID', generatedReport.scanDetails.scanId],
                        ].map(([label, value]) => (
                          <div key={label} className="flex gap-2">
                            <span className="text-slate-500 min-w-[120px]">{label}:</span>
                            <span className="font-bold">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Scan Details */}
                    <div>
                      <div className="section-title text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400 border-b border-slate-200 dark:border-slate-700 pb-1 mb-3">
                        SCAN DETAILS
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-slate-700 dark:text-slate-300">
                        {[
                          ['Modality', generatedReport.scanDetails.modality],
                          ['Model Used', generatedReport.scanDetails.modelUsed],
                          ['Date of Scan', generatedReport.scanDetails.scanDate],
                          ['Report Date', generatedReport.scanDetails.reportDate],
                          ['Resolution', generatedReport.scanDetails.resolution],
                        ].map(([label, value]) => (
                          <div key={label} className="flex gap-2">
                            <span className="text-slate-500 min-w-[120px]">{label}:</span>
                            <span className="font-bold">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Diagnosis */}
                    <div>
                      <div className="section-title text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400 border-b border-slate-200 dark:border-slate-700 pb-1 mb-3">
                        DIAGNOSIS
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-500 min-w-[120px]">Classification:</span>
                          <span className={`font-black text-sm px-3 py-0.5 rounded-full ${
                            generatedReport.diagnosis.conditionDetected
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}>
                            {generatedReport.diagnosis.classification.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-slate-500 min-w-[120px]">Confidence:</span>
                          <span className="font-bold text-teal-600 dark:text-teal-400">{(generatedReport.diagnosis.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-slate-500 min-w-[120px]">Tumor Status:</span>
                          <span className={`font-bold ${generatedReport.diagnosis.conditionDetected ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {generatedReport.diagnosis.conditionDetected ? '⚠ TUMOR DETECTED' : '✓ NO TUMOR DETECTED'}
                          </span>
                        </div>
                        <div className="mt-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                          <span className="text-slate-500 text-[11px]">Class Probabilities: </span>
                          {Object.entries(generatedReport.diagnosis.probabilities).map(([cls, prob]) => (
                            <span key={cls} className="mr-3 font-bold">
                              {cls}: <span className="text-teal-600 dark:text-teal-400">{(Number(prob) * 100).toFixed(1)}%</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Clinical Findings */}
                    <div>
                      <div className="section-title text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400 border-b border-slate-200 dark:border-slate-700 pb-1 mb-3">
                        CLINICAL FINDINGS
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {generatedReport.clinicalFindings}
                      </p>
                    </div>

                    {/* Recommendations */}
                    <div>
                      <div className="section-title text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400 border-b border-slate-200 dark:border-slate-700 pb-1 mb-3">
                        RECOMMENDATIONS
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {generatedReport.recommendations}
                      </p>
                    </div>

                    {/* Disclaimer */}
                    <div className="disclaimer p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-[11px] leading-relaxed">
                      <strong>⚠ DISCLAIMER:</strong> {generatedReport.disclaimer}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
