
import React, { useState } from 'react';

interface AuthProps {
  onLogin: (userData: { name: string; email: string }) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate authentication with entered data
    onLogin({ 
      name: name || email.split('@')[0], 
      email: email 
    });
  };

  const BrandLogo = () => (
    <span className="text-4xl font-black text-white select-none">N</span>
  );

  return (
    <div className="fixed inset-0 bg-slate-50 flex items-center justify-center p-6 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100 rounded-full blur-[120px] opacity-50 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-50 animate-pulse delay-700"></div>

      <div className="relative w-full max-w-[420px] h-[680px] perspective-1000">
        <div 
          className={`relative w-full h-full transition-transform duration-700 preserve-3d shadow-2xl rounded-[3rem] ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Sign In Face (Front) */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-[3rem] p-10 flex flex-col justify-between border border-white">
            <div className="space-y-8">
              <div className="flex flex-col items-center gap-4 text-center pt-4">
                <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                  <BrandLogo />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Welcome Back</h1>
                  <p className="text-slate-500 font-medium text-sm mt-1">Access your nutritional metrics</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-black text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl shadow-slate-200 active:scale-[0.98]"
                >
                  Sign In
                </button>
              </form>
            </div>

            <div className="text-center pb-4">
              <p className="text-slate-500 text-sm font-medium">
                New to NutriAI?{' '}
                <button 
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  className="text-emerald-600 font-black hover:underline"
                >
                  Create account
                </button>
              </p>
            </div>
          </div>

          {/* Sign Up Face (Back) */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-[3rem] p-10 flex flex-col justify-between border border-white rotate-y-180">
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4 text-center pt-4">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                  <BrandLogo />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Join NutriAI</h1>
                  <p className="text-slate-500 font-medium text-sm mt-1">Start your scientific diet today</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-black text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl shadow-slate-200 active:scale-[0.98] mt-4"
                >
                  Create Account
                </button>
              </form>
            </div>

            <div className="text-center pb-4">
              <p className="text-slate-500 text-sm font-medium">
                Have an account?{' '}
                <button 
                  type="button"
                  onClick={() => setIsFlipped(false)}
                  className="text-blue-600 font-black hover:underline"
                >
                  Sign in instead
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};

export default Auth;
