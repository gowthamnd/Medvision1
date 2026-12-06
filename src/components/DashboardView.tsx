import React from 'react';
import { ArrowRight, Sparkles, Brain, Activity, Check, Layers, Target, ShieldCheck, BarChart3, Cpu } from 'lucide-react';
import { NavView } from './Sidebar';

interface DashboardViewProps {
  onNavigate: (view: NavView) => void;
  onOpenPreferenceTrainer: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenPreferenceTrainer }) => {
  return (
    <div id="medical-ai-dashboard-view" className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Top Header matching Screenshot 3 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-teal-600 dark:text-teal-400 font-mono">
            MEDICAL IMAGE INTELLIGENCE
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
            Medical AI Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            AI-assisted brain MRI classification with explainability and RAG.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping opacity-75"></span>
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Models Online
            </span>
          </div>
        </div>
      </div>

      {/* HERO BANNER matching Screenshot 3 */}
      <div
        id="hero-platform-banner"
        className="relative overflow-hidden rounded-3xl bg-[#091b2c] text-white p-8 md:p-12 border border-[#17334d] shadow-xl"
      >
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="text-[11px] font-bold tracking-widest uppercase text-teal-400 font-mono">
            DEEP LEARNING PLATFORM
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            One platform. <br />
            One intelligent <span className="text-teal-300">medical model.</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            Upload a brain MRI and analyze it using a specialized deep-learning model for brain tumor classification with real-time Grad-CAM explainability.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-4">
            <button
              id="btn-hero-analyze-brain"
              onClick={() => onNavigate('brain_mri')}
              className="px-6 py-3 rounded-xl font-bold text-sm bg-teal-400 hover:bg-teal-300 text-slate-950 transition-all shadow-lg shadow-teal-400/20 flex items-center space-x-2 cursor-pointer"
            >
              <span>Analyze Brain MRI</span>
            </button>
          </div>
        </div>

        {/* Radar concentric circular graphic matching Screenshot 3 */}
        <div className="absolute right-[-40px] top-1/2 -translate-y-1/2 hidden md:block pointer-events-none opacity-90">
          <div className="relative w-[340px] h-[340px]">
            {/* Concentric rings */}
            <div className="absolute inset-0 rounded-full border border-teal-500/20"></div>
            <div className="absolute inset-8 rounded-full border border-teal-500/30"></div>
            <div className="absolute inset-16 rounded-full border border-teal-500/40"></div>
            <div className="absolute inset-24 rounded-full border border-teal-500/50"></div>
            
            {/* Center star */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 rounded-xl bg-teal-400/20 backdrop-blur-xs flex items-center justify-center border border-teal-400/40">
                <Sparkles className="w-5 h-5 text-teal-300 fill-teal-300" />
              </div>
            </div>

            {/* Radar pill 1: MRI */}
            <div className="absolute top-16 right-10 flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-900/90 border border-pink-500/40 text-[11px] font-mono text-pink-300 shadow-md animate-pulse">
              <span>🧠</span>
              <span>MRI</span>
            </div>

          </div>
        </div>
      </div>

      {/* 4 STAT CARDS matching Screenshot 3 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">1</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">AI Models</div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">1</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Imaging Modality</div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">4</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Classification Outcomes</div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Check className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">Local</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">AI Inference</div>
          </div>
        </div>
      </div>

      {/* ANALYSIS MODULES WORKFLOW SECTION matching Screenshot 2 */}
      <div className="space-y-4 pt-2">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-teal-600 dark:text-teal-400 font-mono">
            ANALYSIS MODULES
          </span>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
            Choose an imaging workflow
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* Card 1: Brain Tumor Classification */}
          <div
            id="workflow-card-brain-mri"
            className="rounded-2xl p-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-teal-500/50 transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-pink-50 dark:bg-pink-950/40 text-2xl flex items-center justify-center">
                  🧠
                </div>
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-500/30">
                  BRAIN MRI
                </span>
              </div>

              <div>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  Brain Tumor Classification
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Classifies MRI scans across four brain tumor categories using a convolutional neural network.
                </p>
              </div>

              {/* Class Pills matching Screenshot 2 */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['No Tumor', 'Glioma', 'Meningioma', 'Pituitary'].map(c => (
                  <span
                    key={c}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <button
                onClick={() => onNavigate('brain_mri')}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <span>Open Brain Analyzer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* SYSTEM WORKFLOW STEPS matching Screenshot 2 */}
      <div className="p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <span className="text-[11px] font-bold tracking-wider uppercase text-teal-600 dark:text-teal-400 font-mono">
          SYSTEM WORKFLOW
        </span>
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5 mb-6">
          From image to AI prediction
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="space-y-1.5 relative">
            <div className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">01</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Select Module</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Choose the Brain MRI workflow.
            </div>
          </div>

          {/* Step 2 */}
          <div className="space-y-1.5 relative">
            <div className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">02</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Upload Scan</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Add a JPG, JPEG or PNG image.
            </div>
          </div>

          {/* Step 3 */}
          <div className="space-y-1.5 relative">
            <div className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">03</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">AI Inference</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              PyTorch processes the medical image.
            </div>
          </div>

          {/* Step 4 */}
          <div className="space-y-1.5 relative">
            <div className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">04</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Classification</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              View prediction and confidence scores.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
