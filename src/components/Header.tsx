import React from 'react';
import { Sun, Moon, Sparkles, ShieldCheck, Activity, User as UserIcon, LogOut, Sliders } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onOpenPreferencesModal: () => void;
  onOpenAuthModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPreferencesModal, onOpenAuthModal }) => {
  const { themeMode, effectiveTheme, toggleTheme, setThemeMode, learnedPreferences } = useTheme();
  const { user, logout, isAuthenticated, switchDemoUser } = useAuth();

  return (
    <header
      id="main-app-header"
      className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-6 py-3 transition-colors duration-200"
    >
      {/* Left: Breadcrumb / Real-time System State */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>SYSTEM ACTIVE</span>
        </div>
        <span className="text-slate-300 dark:text-slate-700">|</span>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 hidden sm:inline">
          CUDA READY • RESNET50 v2.3
        </span>
      </div>

      {/* Right: Controls above the fold */}
      <div className="flex items-center space-x-3">
        {/* AI Preference Recognition Indicator */}
        <button
          id="btn-open-ai-preference-trainer"
          onClick={onOpenPreferencesModal}
          title="Inspect & Train AI User Preference Model"
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-full border border-teal-500/30 bg-teal-50/70 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-all cursor-pointer shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-500 animate-spin-slow" />
          <span className="hidden md:inline">AI Adaptive Prefs:</span>
          <span className="font-semibold">{learnedPreferences.modelConfidence}%</span>
          <Sliders className="w-3 h-3 ml-0.5 opacity-60" />
        </button>

        {/* ABOVE THE FOLD: LIGHT / DARK MODE TOGGLE BUTTON */}
        <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700">
          <button
            id="btn-toggle-light-dark"
            onClick={toggleTheme}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-xs hover:text-teal-600 dark:hover:text-teal-400 transition-all cursor-pointer"
            title={`Current: ${effectiveTheme.toUpperCase()} mode. Click to toggle.`}
          >
            {effectiveTheme === 'dark' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Light</span>
              </>
            )}
          </button>

          {/* Quick toggle to AI Adaptive Mode */}
          <button
            id="btn-set-adaptive-theme"
            onClick={() => setThemeMode(themeMode === 'adaptive' ? 'light' : 'adaptive')}
            title="Toggle AI Automatic Preference Mode"
            className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
              themeMode === 'adaptive'
                ? 'bg-teal-500 text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Auto
          </button>
        </div>

        {/* Privacy & Anomaly Guard Status */}
        <div className="hidden lg:flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Zero PHI</span>
        </div>

        {/* User Account / Persistent Session */}
        {isAuthenticated && user ? (
          <div className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <button
              id="btn-user-profile"
              onClick={onOpenAuthModal}
              className="flex items-center space-x-2 text-left cursor-pointer group"
              title="Click to view user profile & data persistence settings"
            >
              <div className="w-8 h-8 rounded-full bg-linear-to-tr from-teal-500 to-cyan-600 flex items-center justify-center text-white text-xs font-bold shadow-xs">
                {user.name.charAt(0)}
              </div>
              <div className="hidden xl:block">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors leading-tight">
                  {user.name.split(',')[0]}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                  {user.role}
                </div>
              </div>
            </button>
          </div>
        ) : (
          <button
            id="btn-header-login"
            onClick={onOpenAuthModal}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white transition-colors cursor-pointer"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
