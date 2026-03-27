import React, { useState } from 'react';
import { View, ModelInfo, AIConfig } from '../types.ts';
import { listAvailableModels } from '../groqService.ts';

interface DashboardProps {
  onViewChange: (view: View) => void;
  aiConfig: AIConfig;
  setAiConfig: (config: AIConfig) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onViewChange, aiConfig, setAiConfig }) => {
  const [verifying, setVerifying] = useState(false);
  const [models, setModels] = useState<ModelInfo[] | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInitialize = async () => {
    setVerifying(true);
    setError(null);
    try {
      const modelList = await listAvailableModels();
      setModels(modelList);
      setIsInitialized(true);
    } catch (err: any) {
      setError(err.message || "Initialization Failed.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-20 py-10">
      <header className="relative text-center space-y-6 max-w-4xl mx-auto">
        <div className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-black uppercase tracking-widest mb-4">
          LPU Powered High-Speed Intelligence
        </div>
        <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-[1.1]">
          NutriAI <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600 uppercase">Precision Nutrition</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
          Experience nutrition analysis at the speed of thought. Powered by Groq's ultra-low latency LPU engine for maximum efficiency.
        </p>
        <div className="flex justify-center gap-4 pt-6">
          <button onClick={() => onViewChange(View.MEAL_PLANNER)} className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold shadow-xl">
            Get Started
          </button>
        </div>
      </header>

      <section className="bg-white border border-slate-200 rounded-[3rem] p-10 md:p-16 shadow-sm overflow-hidden relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h2 className="text-3xl font-black text-slate-900">System Handshake (LPU)</h2>
            <div className="space-y-6 bg-slate-50 p-8 rounded-3xl border border-slate-100">
              <button 
                onClick={handleInitialize}
                disabled={verifying}
                className={`w-full py-5 rounded-2xl font-black transition-all ${isInitialized ? 'bg-slate-900 text-white' : 'bg-emerald-500 text-white shadow-emerald-200 shadow-lg'}`}
              >
                {verifying ? 'Connecting to LPU...' : isInitialized ? 'Inference Node Active' : 'Initialize LPU Logic'}
              </button>
              {error && <p className="text-red-500 text-xs font-bold">{error}</p>}
            </div>
          </div>
          <div className="bg-slate-900 rounded-3xl p-8 font-mono text-[11px] h-[300px] overflow-y-auto">
            <div className="text-emerald-400 font-bold mb-4">SYSTEM PROTOCOL: LPU_ACTIVE</div>
            {isInitialized && models ? (
              <div className="space-y-2">
                <div className="text-blue-400">&gt; Provider: Groq Cloud</div>
                <div className="text-blue-400">&gt; Engine: LPU Inference</div>
                <div className="text-emerald-400">&gt; Available Models: {models.length}</div>
                {models.slice(0, 5).map(m => <div key={m.name} className="text-slate-500">- {m.display_name}</div>)}
              </div>
            ) : <div className="text-slate-500 animate-pulse">Awaiting handshake...</div>}
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-8">
        {[
          { title: 'Fast Planning', icon: '🥗', view: View.MEAL_PLANNER },
          { title: 'Vision Scanning', icon: '🔬', view: View.INSIGHTS },
          { title: 'Live Clinical Coach', icon: '💡', view: View.COACH }
        ].map(f => (
          <div key={f.view} onClick={() => onViewChange(f.view)} className="bg-white p-10 rounded-[2.5rem] border hover:shadow-2xl transition-all cursor-pointer">
            <div className="text-4xl mb-4">{f.icon}</div>
            <h3 className="text-xl font-black mb-2">{f.title}</h3>
            <span className="text-xs font-bold text-slate-400 uppercase">Access LPU Node</span>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Dashboard;