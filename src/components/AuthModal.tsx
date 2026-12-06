import React, { useState } from 'react';
import { X, Lock, User, ShieldCheck, CheckCircle2, Building, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, isAuthenticated, login, logout, switchDemoUser, isLoading } = useAuth();
  const [emailInput, setEmailInput] = useState('');
  const [roleInput, setRoleInput] = useState<'radiologist' | 'oncologist' | 'researcher' | 'student'>('oncologist');

  if (!isOpen) return null;

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    await login(emailInput, roleInput);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
      <div
        id="auth-session-modal"
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 md:p-7 space-y-6 transition-colors"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Clinician & Researcher Access
              </h3>
              <p className="text-xs text-slate-400">
                Data persistence, audit logging & role-based authentication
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

        {/* Current Active Account Status */}
        {isAuthenticated && user && (
          <div className="p-4 rounded-2xl bg-teal-50/50 dark:bg-teal-950/30 border border-teal-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 font-mono">
                ACTIVE PERSISTENT SESSION
              </span>
              <span className="flex items-center space-x-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Authenticated</span>
              </span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {user.name}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-1">
              <Building className="w-3.5 h-3.5" />
              <span>{user.institution}</span>
            </div>
            <div className="pt-2 flex justify-between items-center text-xs">
              <span className="text-[11px] font-mono text-slate-400">Role: {user.role.toUpperCase()}</span>
              <button
                onClick={logout}
                className="text-xs text-rose-500 hover:text-rose-600 font-semibold cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Quick Demo Switcher (Student / Neuro-Oncologist) */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Switch Verified Demo Account:
          </div>
          <div className="space-y-2">
            <button
              onClick={() => {
                switchDemoUser('neuro');
                onClose();
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-500/50 bg-slate-50/60 dark:bg-slate-800/60 text-xs flex items-center justify-between cursor-pointer"
            >
              <div>
                <div className="font-bold text-slate-900 dark:text-white">Dr. Elena Rostova, MD</div>
                <div className="text-[11px] text-slate-400">Lead Neuro-Oncologist (Brain Tumor Specialist)</div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                Select
              </span>
            </button>

            <button
              onClick={() => {
                switchDemoUser('student');
                onClose();
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-500/50 bg-slate-50/60 dark:bg-slate-800/60 text-xs flex items-center justify-between cursor-pointer"
            >
              <div>
                <div className="font-bold text-slate-900 dark:text-white">Gowtham N.D.</div>
                <div className="text-[11px] text-slate-400">BE Computer Science / Final Year Major Project</div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                Select
              </span>
            </button>

          </div>
        </div>

        {/* Custom Login Form */}
        <form onSubmit={handleCustomLogin} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Or Sign In With Custom Email:
          </div>
          <div className="space-y-1">
            <input
              type="email"
              placeholder="e.g. physician@hospital.org"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-teal-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !emailInput}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 disabled:opacity-50 transition-colors cursor-pointer"
          >
            Authenticate & Sync Data
          </button>
        </form>
      </div>
    </div>
  );
};
