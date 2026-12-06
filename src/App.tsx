/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Sidebar, NavView } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { BrainMriView } from './components/BrainMriView';
import { AnalyticsView } from './components/AnalyticsView';
import { AboutView } from './components/AboutView';
import { PreferencesTrainerModal } from './components/PreferencesTrainerModal';
import { AuthModal } from './components/AuthModal';

function MainLayout() {
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#f8fafc] dark:bg-[#060b13] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Desktop & Mobile Responsive Sidebar */}
      <div className={`${isMobileMenuOpen ? 'block fixed inset-0 z-50' : 'hidden md:block'}`}>
        <Sidebar
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view);
            setIsMobileMenuOpen(false);
          }}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onOpenPreferencesModal={() => setIsPreferencesModalOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
        />

        {/* Mobile Nav Bar Toggle */}
        <div className="md:hidden flex items-center justify-between px-4 py-2 bg-slate-900 text-white border-b border-slate-800">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 text-teal-400"
          >
            ☰ Menu ({currentView.replace('_', ' ').toUpperCase()})
          </button>
          <span className="text-xs font-bold text-teal-400">MedVision AI</span>
        </div>

        <main className="flex-1 overflow-y-auto pb-12">
          {currentView === 'dashboard' && (
            <DashboardView
              onNavigate={(view) => setCurrentView(view)}
              onOpenPreferenceTrainer={() => setIsPreferencesModalOpen(true)}
            />
          )}
          {currentView === 'brain_mri' && <BrainMriView />}
          {currentView === 'analytics' && <AnalyticsView />}
          {currentView === 'about' && <AboutView />}
        </main>
      </div>

      {/* Modals */}
      <PreferencesTrainerModal
        isOpen={isPreferencesModalOpen}
        onClose={() => setIsPreferencesModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </ThemeProvider>
  );
}
