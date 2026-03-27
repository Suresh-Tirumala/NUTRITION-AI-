
import React from 'react';
import { View } from '../types.ts';

interface NavbarProps {
  currentView: View;
  onViewChange: (view: View) => void;
  onLogout?: () => void;
  user: { name: string; email: string } | null;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onViewChange, onLogout, user }) => {
  const navItems = [
    { id: View.DASHBOARD, label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: View.MEAL_PLANNER, label: 'Meal Planner', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
    { id: View.INSIGHTS, label: 'Insights', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
    { id: View.COACH, label: 'Virtual Coach', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
  ];

  const BrandLogo = () => (
    <span className="text-4xl font-black text-white select-none">N</span>
  );

  return (
    <nav className="w-full md:w-72 md:h-screen bg-white border-r border-slate-200 flex flex-col sticky top-0 z-50">
      <div className="p-8 pb-10">
        <div 
          className="flex items-center gap-4 cursor-pointer group" 
          onClick={() => onViewChange(View.DASHBOARD)}
        >
          <div className="w-16 h-16 bg-emerald-500 rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-emerald-200 group-hover:scale-105 transition-transform duration-300">
            <BrandLogo />
          </div>
          <span className="text-3xl font-black tracking-tighter text-slate-800 leading-none">
            Nutri<span className="text-emerald-500">AI</span>
          </span>
        </div>
      </div>
      
      <div className="flex-1 px-4 space-y-2">
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-4">Main Navigation</div>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-base font-bold transition-all ${
              currentView === item.id 
                ? 'bg-emerald-50 text-emerald-600 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <svg 
              className={`w-6 h-6 ${currentView === item.id ? 'text-emerald-500' : 'text-slate-400'}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
            </svg>
            {item.label}
            {currentView === item.id && (
              <div className="ml-auto w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
            )}
          </button>
        ))}

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-base font-bold text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all mt-4"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout Session
        </button>
      </div>

      <div className="p-6 border-t border-slate-100">
        <div className="bg-slate-900 rounded-2xl p-6 text-white overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-transparent"></div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm shrink-0">
              <span className="font-black text-emerald-400 uppercase">
                {user?.name?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-widest text-emerald-400 truncate">
                {user?.name || 'User Profile'}
              </p>
              <p className="text-[10px] font-medium text-slate-400 mt-0.5 truncate">
                {user?.email || 'nutriai@science.com'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
