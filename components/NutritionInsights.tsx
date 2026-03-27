import React, { useState, useRef } from 'react';
import { analyzeFood } from '../groqService.ts';
import { FoodAnalysis, Nutrient, AIConfig } from '../types.ts';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface NutritionInsightsProps {
  config: AIConfig;
}

const NutritionInsights: React.FC<NutritionInsightsProps> = ({ config }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [inputText, setInputText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const result = await analyzeFood({ data: base64Data, mimeType: file.type }, config);
        setAnalysis(result);
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setErrorMessage("Scan failed via LPU Vision.");
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setLoading(true);
    try {
      const result = await analyzeFood(inputText, config);
      setAnalysis(result);
    } catch (error) { setErrorMessage('LPU extraction error.'); }
    finally { setLoading(false); }
  };

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6'];
  const macroData = analysis ? [
    { name: 'Protein', value: analysis.macros.protein.amount },
    { name: 'Fat', value: analysis.macros.fat.amount },
    { name: 'Carbs', value: analysis.macros.carbs.amount },
  ] : [];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-200 p-8 text-center space-y-10">
        <h2 className="text-4xl font-black text-slate-900">LPU Vision Analysis</h2>
        <div className="flex flex-col gap-6">
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" id="food-image" />
          <label htmlFor="food-image" className="bg-emerald-50 text-emerald-700 px-10 py-5 rounded-[2rem] font-black cursor-pointer border border-emerald-100 hover:bg-emerald-100 transition-all">
            Scan with Llama Vision Preview
          </label>
          <div className="flex items-center gap-4"><div className="flex-1 border-t"></div><span className="text-xs font-black text-slate-300">OR TEXT</span><div className="flex-1 border-t"></div></div>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Describe your meal..." className="w-full min-h-[140px] p-6 bg-slate-50 border rounded-[2rem] outline-none font-medium" />
            <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black transition-all hover:bg-black disabled:opacity-50">
              {loading ? 'Processing via LPU...' : 'Extract Nutrients'}
            </button>
          </form>
          {errorMessage && <p className="text-red-500 text-xs font-bold">{errorMessage}</p>}
        </div>
      </div>

      {analysis && (
        <div className="grid lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-8">
          <div className="bg-white rounded-[3rem] p-10 border shadow-sm flex flex-col items-center">
             <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={macroData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"><Cell fill={COLORS[0]} /><Cell fill={COLORS[1]} /><Cell fill={COLORS[2]} /></Pie><Tooltip /></PieChart>
                </ResponsiveContainer>
             </div>
             <h3 className="text-4xl font-black mt-4">{analysis.name}</h3>
             <p className="text-2xl font-bold text-emerald-600">{analysis.calories} Kcal</p>
          </div>
          <div className="bg-white rounded-[3rem] p-10 border shadow-sm space-y-6">
            <h4 className="font-black uppercase tracking-widest text-slate-400 text-xs">Micros & Insights</h4>
            <div className="grid grid-cols-2 gap-4">
              {analysis.micros.slice(0, 4).map(m => <div key={m.name} className="p-4 bg-slate-50 rounded-2xl font-bold text-sm">{m.name}: {m.amount}{m.unit}</div>)}
            </div>
            <div className="space-y-2">{analysis.tips.map((t, i) => <p key={i} className="text-xs text-slate-500 font-medium leading-relaxed">• {t}</p>)}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NutritionInsights;