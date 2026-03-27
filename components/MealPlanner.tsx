import React, { useState } from 'react';
import { generateMealPlan, getRecipe } from '../groqService.ts';
import { MealPlanResponse, Meal, Recipe, AIConfig } from '../types.ts';

interface MealPlannerProps {
  config: AIConfig;
}

const MealPlanner: React.FC<MealPlannerProps> = ({ config }) => {
  const [loading, setLoading] = useState(false);
  const [mealPlan, setMealPlan] = useState<MealPlanResponse | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  
  const [preferences, setPreferences] = useState({
    diet: 'Vegan',
    goal: 'Muscle Gain',
    activityLevel: 'Moderate',
    age: '28',
    gender: 'Male',
    weight: '75',
    height: '180',
    allergies: '',
    cuisine: 'Mediterranean'
  });

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const profileString = `
        User Profile:
        - Diet: ${preferences.diet}
        - Goal: ${preferences.goal}
        - Age: ${preferences.age}
        - Gender: ${preferences.gender}
        - Weight: ${preferences.weight}kg
        - Height: ${preferences.height}cm
        - Activity Level: ${preferences.activityLevel}
        - Allergies/Dislikes: ${preferences.allergies || 'None'}
        - Preferred Cuisine: ${preferences.cuisine}
      `;
      const result = await generateMealPlan(profileString, config);
      setMealPlan(result);
    } catch (e) { 
      console.error(e);
      alert("LPU Synthesis Error. Please check your API key."); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleMealClick = async (meal: Meal) => {
    setSelectedMeal(meal);
    setRecipe(null);
    try {
      const result = await getRecipe(meal.title, preferences.diet);
      setRecipe(result);
    } catch (e) {}
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <div className="bg-white rounded-[3rem] p-12 border shadow-sm">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-emerald-200">🧬</div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Metabolic Architect</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Diet Type</label>
            <select className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" value={preferences.diet} onChange={(e) => setPreferences({...preferences, diet: e.target.value})}>
              <option>Vegan</option><option>Keto</option><option>Paleo</option><option>Vegetarian</option><option>Gluten-Free</option><option>Low Carb</option><option>Mediterranean</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Metabolic Goal</label>
            <select className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" value={preferences.goal} onChange={(e) => setPreferences({...preferences, goal: e.target.value})}>
              <option>Fat Loss</option><option>Muscle Gain</option><option>Maintenance</option><option>Performance</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Activity Level</label>
            <select className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" value={preferences.activityLevel} onChange={(e) => setPreferences({...preferences, activityLevel: e.target.value})}>
              <option>Sedentary</option><option>Light</option><option>Moderate</option><option>Active</option><option>Extra Active</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-2">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Age / Gender</label>
              <div className="flex gap-2">
                <input type="number" className="w-1/2 bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10" value={preferences.age} placeholder="Age" onChange={(e) => setPreferences({...preferences, age: e.target.value})} />
                <select className="w-1/2 bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10" value={preferences.gender} onChange={(e) => setPreferences({...preferences, gender: e.target.value})}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Height (cm) / Weight (kg)</label>
              <div className="flex gap-2">
                <input type="number" className="w-1/2 bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10" value={preferences.height} placeholder="Height" onChange={(e) => setPreferences({...preferences, height: e.target.value})} />
                <input type="number" className="w-1/2 bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10" value={preferences.weight} placeholder="Weight" onChange={(e) => setPreferences({...preferences, weight: e.target.value})} />
              </div>
            </div>
          </div>
          <div className="space-y-2 lg:col-span-3">
             <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Allergies & Cuisine Preferences</label>
             <div className="flex gap-4">
               <input type="text" className="flex-1 bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10" value={preferences.allergies} placeholder="e.g. Nuts, Shellfish..." onChange={(e) => setPreferences({...preferences, allergies: e.target.value})} />
               <input type="text" className="flex-1 bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-500/10" value={preferences.cuisine} placeholder="e.g. Mediterranean..." onChange={(e) => setPreferences({...preferences, cuisine: e.target.value})} />
             </div>
          </div>
        </div>

        <button onClick={handleGenerate} disabled={loading} className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black transition-all hover:bg-black disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-slate-200">
          {loading ? (<><div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>Synthesizing on LPUs...</>) : 'Generate 7-Day Metabolic Protocol'}
        </button>
      </div>

      {mealPlan && (
        <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-700">
          <div className="flex justify-between items-end">
            <div><h3 className="text-2xl font-black text-slate-800">Metabolic Roadmap</h3><p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">Processed at High Speed</p></div>
            <div className="bg-emerald-50 border border-emerald-100 px-6 py-3 rounded-2xl"><span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Total Weekly: {mealPlan.totalWeeklyCalories} Kcal</span></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {mealPlan.days.map((d, i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-3xl p-5 space-y-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-center font-black border-b border-slate-50 pb-2 mb-2 text-emerald-600 uppercase text-xs tracking-tighter">{d.day}</div>
                {Object.entries(d.meals).map(([type, meal]) => {
                  const m = meal as Meal;
                  return (
                    <button key={type} onClick={() => handleMealClick(m)} className="w-full text-left p-2.5 hover:bg-emerald-50 rounded-xl transition-all group border border-transparent hover:border-emerald-100">
                      <div className="text-[9px] font-black text-slate-300 uppercase group-hover:text-emerald-500 transition-colors">{type}</div>
                      <div className="text-xs font-bold leading-tight text-slate-700 truncate">{m.title}</div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MealPlanner;