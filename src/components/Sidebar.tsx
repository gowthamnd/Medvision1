import React from 'react';
import { LayoutDashboard, Brain, BarChart2, Info, Sparkles } from 'lucide-react';

export type NavView = 'dashboard' | 'brain_mri' | 'analytics' | 'about';

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    {
      id: 'dashboard' as NavView,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'brain_mri' as NavView,
      label: 'Brain MRI',
      icon: Brain,
      badge: '4-Class'
    },
    {
      id: 'analytics' as NavView,
      label: 'Analytics',
      icon: BarChart2,
      badge: 'Live'
    },
    {
      id: 'about' as NavView,
      label: 'About System',
      icon: Info,
      badge: null
    }
  ];

  return (
    <aside
      id="medvision-sidebar"
      className="w-64 shrink-0 bg-[#091724] text-slate-300 flex flex-col justify-between border-r border-[#152e47] select-none h-screen sticky top-0 z-40 transition-colors duration-200"
    >
      {/* Top Branding */}
      <div>
        <div className="p-5 flex items-center space-x-3 border-b border-[#13283e]">
          <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-teal-400 to-cyan-400 flex items-center justify-center text-slate-950 shadow-md shadow-teal-500/20">
            <Sparkles className="w-5 h-5 text-slate-900 fill-slate-900" />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5">
              MedVision
            </div>
            <div className="text-[10px] font-semibold tracking-wider uppercase text-teal-400/90 font-mono">
              AI Medical System
            </div>
          </div>
        </div>

        {/* Navigation items matching the screenshot */}
        <nav className="p-3 space-y-1.5 mt-2">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#102d44] text-teal-300 border border-teal-500/40 shadow-inner'
                    : 'text-slate-400 hover:text-white hover:bg-[#0e2236]'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                      isActive
                        ? 'bg-teal-500/20 text-teal-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status Card (Identical to user's screenshots) */}
      <div className="p-4 space-y-3">
        <div className="p-3.5 rounded-xl bg-[#0e2236] border border-[#17334d]">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-xs shadow-emerald-400/80 animate-pulse"></span>
            <span className="text-xs font-semibold text-white">Models Ready</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 pl-4.5">
            AI inference engine
          </div>
        </div>

        <p className="text-[10px] leading-relaxed text-slate-500 px-1">
          Academic and research prototype. Not intended for clinical diagnosis.
        </p>
      </div>
    </aside>
  );
};
