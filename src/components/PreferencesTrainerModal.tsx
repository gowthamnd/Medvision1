import React, { useState } from 'react';
import { X, Sparkles, Sliders, Check, RefreshCw, Moon, Sun, Cpu, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface PreferencesTrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PreferencesTrainerModal: React.FC<PreferencesTrainerModalProps> = ({ isOpen, onClose }) => {
  const {
    themeMode,
    setThemeMode,
    effectiveTheme,
    learnedPreferences,
    trainPreferenceModel,
    isTraining,
    accuracyScore
  } = useTheme();

  const [feedbackTheme, setFeedbackTheme] = useState<'light' | 'dark'>('dark');
  const [trainingMessage, setTrainingMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTrain = async () => {
    setTrainingMessage('Optimizing preference vector weights via gradient descent...');
    const updated = await trainPreferenceModel({ preferredTheme: feedbackTheme });
    setTrainingMessage(
      `Model trained! Confidence increased to ${updated.modelConfidence}%. Recommendation: ${updated.adaptiveRecommendation.toUpperCase()} mode.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
      <div
        id="preference-trainer-modal"
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 md:p-8 space-y-6 transition-colors"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                AI User Preference Model
              </h3>
              <p className="text-xs text-slate-400">
                Automated heuristic & behavioral preference training engine
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Model Status Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <div className="text-[11px] text-slate-400 font-medium">Model Confidence</div>
            <div className="text-2xl font-black text-teal-600 dark:text-teal-400 font-mono">
              {learnedPreferences.modelConfidence}%
            </div>
            <div className="text-[10px] text-slate-500">
              Based on {learnedPreferences.totalInteractions} recorded actions
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <div className="text-[11px] text-slate-400 font-medium">AI Recommended Theme</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white capitalize flex items-center gap-1.5">
              {learnedPreferences.adaptiveRecommendation === 'dark' ? (
                <>
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light</span>
                </>
              )}
            </div>
            <div className="text-[10px] text-teal-600 dark:text-teal-400 font-medium">
              Optimal for high-dynamic-range MRI reading
            </div>
          </div>
        </div>

        {/* Learned Weights Visualizer */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Feature Influence Weights (Online Learning):</span>
            <span className="font-mono text-[10px]">Normalized [0-1]</span>
          </div>

          <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-300">Ambient Contrast Need:</span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                {(learnedPreferences.featureWeights.ambientContrastWeight * 100).toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-300">Circadian Time-of-Day:</span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                {(learnedPreferences.featureWeights.timeOfDayWeight * 100).toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-300">Modality Selection (Brain MRI bias):</span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                {(learnedPreferences.featureWeights.modalityFrequencyWeight * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        </div>

        {/* Training Action Box */}
        <div className="p-4 rounded-2xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-500/30 space-y-3">
          <div className="text-xs font-bold text-teal-900 dark:text-teal-200">
            Train Preference Model Automatically:
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Provide feedback or let the model auto-tune its weights to your work patterns:
          </p>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setFeedbackTheme('dark')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                feedbackTheme === 'dark'
                  ? 'border-teal-500 bg-teal-500 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              🌙 Prefer Dark for Contrast
            </button>
            <button
              onClick={() => setFeedbackTheme('light')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                feedbackTheme === 'light'
                  ? 'border-teal-500 bg-teal-500 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              ☀️ Prefer Light for Clinical Clarity
            </button>
          </div>

          <button
            id="btn-trigger-model-training"
            onClick={handleTrain}
            disabled={isTraining}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 active:bg-teal-700 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-sm shadow-teal-600/30"
          >
            {isTraining ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Training Neural Preference Weights...</span>
              </>
            ) : (
              <>
                <Cpu className="w-3.5 h-3.5" />
                <span>Update & Train Preference AI Model</span>
              </>
            )}
          </button>

          {trainingMessage && (
            <div className="text-xs text-teal-700 dark:text-teal-300 font-mono bg-teal-100/60 dark:bg-teal-900/40 p-2.5 rounded-lg">
              {trainingMessage}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => setThemeMode('adaptive')}
            className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition-colors cursor-pointer ${
              themeMode === 'adaptive'
                ? 'bg-teal-500 text-white border-teal-500'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {themeMode === 'adaptive' ? '✓ Adaptive Mode Active' : 'Switch to AI Adaptive Mode'}
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
