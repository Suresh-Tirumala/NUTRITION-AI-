
import React, { useState, useEffect } from 'react';
import { View, AIConfig } from './types.ts';
import Navbar from './components/Navbar.tsx';
import Dashboard from './components/Dashboard.tsx';
import MealPlanner from './components/MealPlanner.tsx';
import NutritionInsights from './components/NutritionInsights.tsx';
import VirtualCoach from './components/VirtualCoach.tsx';
import Auth from './components/Auth.tsx';

interface User {
  name: string;
  email: string;
}

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    temperature: 1.0,
  });

  // Check simple persistence
  useEffect(() => {
    const loggedIn = localStorage.getItem('nutriai_auth') === 'true';
    const savedUser = localStorage.getItem('nutriai_user');
    if (loggedIn && savedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    localStorage.setItem('nutriai_auth', 'true');
    localStorage.setItem('nutriai_user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
    setCurrentView(View.DASHBOARD);
  };

  const handleLogout = () => {
    localStorage.removeItem('nutriai_auth');
    localStorage.removeItem('nutriai_user');
    setIsAuthenticated(false);
    setUser(null);
    setCurrentView(View.DASHBOARD);
  };

  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return (
          <Dashboard 
            onViewChange={setCurrentView} 
            aiConfig={aiConfig} 
            setAiConfig={setAiConfig} 
          />
        );
      case View.MEAL_PLANNER:
        return <MealPlanner config={aiConfig} />;
      case View.INSIGHTS:
        return <NutritionInsights config={aiConfig} />;
      case View.COACH:
        return <VirtualCoach config={aiConfig} />;
      default:
        return <Dashboard onViewChange={setCurrentView} aiConfig={aiConfig} setAiConfig={setAiConfig} />;
    }
  };

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <Navbar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        onLogout={handleLogout} 
        user={user}
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-y-auto px-6 py-12 md:px-12">
          <div className="max-w-7xl mx-auto">
            {renderView()}
          </div>
        </main>
        
        <footer className="bg-white border-t border-slate-200 py-8 px-12 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
          <p>&copy; {new Date().getFullYear()} NutriAI Intelligence System</p>
          <div className="flex gap-8">
            <span className="hover:text-emerald-500 cursor-pointer transition-colors">Scientific Integrity</span>
            <span className="hover:text-emerald-500 cursor-pointer transition-colors">Privacy Node</span>
            <span className="hover:text-emerald-500 cursor-pointer transition-colors">System Logs</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
