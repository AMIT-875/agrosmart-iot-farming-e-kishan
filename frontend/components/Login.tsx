
import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { translations } from '../translations';
import { UserRole } from '../types';
import { Shield, User as UserIcon, Lock, Mail, Leaf, Languages } from 'lucide-react';

const Login: React.FC = () => {
  const { login, lang, toggleLang } = useApp();
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const t = translations[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password, isAdmin ? UserRole.ADMIN : UserRole.FARMER);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      {/* Farm Landscape Background SVG */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
        {/* Sky gradient */}
        <defs>
          <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#00D4FF', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#90EE90', stopOpacity: 1 }} />
          </linearGradient>
          <linearGradient id="fieldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#90EE90', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#228B22', stopOpacity: 1 }} />
          </linearGradient>
        </defs>
        
        {/* Sky */}
        <rect width="1920" height="700" fill="url(#skyGradient)" />
        
        {/* Clouds */}
        <ellipse cx="300" cy="150" rx="150" ry="80" fill="white" opacity="0.7" />
        <ellipse cx="400" cy="130" rx="180" ry="90" fill="white" opacity="0.6" />
        <ellipse cx="1600" cy="200" rx="200" ry="100" fill="white" opacity="0.5" />
        <ellipse cx="1800" cy="180" rx="150" ry="80" fill="white" opacity="0.6" />
        
        {/* Field */}
        <rect y="700" width="1920" height="380" fill="url(#fieldGradient)" />
        
        {/* Rolling hills */}
        <ellipse cx="0" cy="700" rx="400" ry="200" fill="#7CB342" opacity="0.8" />
        <ellipse cx="1920" cy="750" rx="500" ry="250" fill="#558B2F" opacity="0.7" />
        <ellipse cx="960" cy="820" rx="600" ry="300" fill="#33691E" opacity="0.6" />
        
        {/* Wheat/Crops on left */}
        <g>
          {Array.from({ length: 40 }).map((_, i) => (
            <g key={`wheat-${i}`}>
              <line x1={100 + i * 30} y1="750" x2={100 + i * 30} y2="650" stroke="#D4A574" strokeWidth="3" />
              <circle cx={100 + i * 30} cy="640" r="8" fill="#F5DEB3" />
            </g>
          ))}
        </g>
        
        {/* Scarecrow/Farmer figure */}
        <g transform="translate(300, 600)">
          {/* Head */}
          <circle cx="0" cy="0" r="25" fill="#FFB6C1" />
          {/* Hat */}
          <ellipse cx="0" cy="-30" rx="35" ry="20" fill="#8B4513" />
          {/* Body */}
          <rect x="-20" y="20" width="40" height="50" fill="#DC143C" rx="5" />
          {/* Arms */}
          <line x1="-20" y1="30" x2="-70" y2="20" stroke="#FFB6C1" strokeWidth="6" strokeLinecap="round" />
          <line x1="20" y1="30" x2="70" y2="20" stroke="#FFB6C1" strokeWidth="6" strokeLinecap="round" />
          {/* Legs */}
          <line x1="-10" y1="70" x2="-15" y2="120" stroke="#8B4513" strokeWidth="6" strokeLinecap="round" />
          <line x1="10" y1="70" x2="15" y2="120" stroke="#8B4513" strokeWidth="6" strokeLinecap="round" />
        </g>
        
        {/* Tractor */}
        <g transform="translate(1200, 750)">
          {/* Body */}
          <rect x="0" y="0" width="150" height="80" fill="#DC143C" rx="10" />
          {/* Cabin */}
          <rect x="100" y="-20" width="50" height="40" fill="#228B22" rx="5" />
          {/* Big wheels */}
          <circle cx="30" cy="90" r="40" fill="#333" />
          <circle cx="140" cy="90" r="40" fill="#333" />
          {/* Small wheels */}
          <circle cx="75" cy="75" r="10" fill="#555" />
          <circle cx="75" cy="85" r="10" fill="#555" />
        </g>
        
        {/* Barn/House */}
        <g transform="translate(1500, 600)">
          {/* Barn structure */}
          <rect x="0" y="50" width="120" height="100" fill="#DC143C" />
          {/* Roof */}
          <polygon points="0,50 60,0 120,50" fill="#8B0000" />
          {/* Door */}
          <rect x="40" y="80" width="40" height="60" fill="#654321" />
          {/* Small window */}
          <rect x="15" y="70" width="20" height="20" fill="#87CEEB" />
        </g>
        
        {/* Sun */}
        <circle cx="150" cy="100" r="60" fill="#FFD700" opacity="0.9" />
      </svg>
      
      <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-sm"></div>
      
      {/* Top Language Toggle for Unauthenticated Users */}
      <div className="absolute top-6 right-6">
        <button 
          onClick={toggleLang}
          className="flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-xl border border-white/30 text-white rounded-full font-bold hover:bg-white/30 transition-all"
        >
          <Languages size={18} />
          <span>{lang === 'en' ? 'Hindi' : 'English'}</span>
        </button>
      </div>

      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
        <div className={`p-8 transition-colors duration-500 ${isAdmin ? 'bg-slate-900 text-white' : 'bg-emerald-600 text-white'}`}>
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
              {isAdmin ? <Shield size={32} /> : <Leaf size={32} />}
            </div>
          </div>
          <h2 className="text-3xl font-bold text-center">
            {isAdmin ? t.adminPortal : t.farmerLogin}
          </h2>
          <p className="text-center mt-2 opacity-80">
            {isAdmin ? t.secureAccess : t.farmingStarts}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={20} />
              <input 
                type="email" 
                required 
                placeholder={t.email}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
              <input 
                type="password"
                autoComplete="current-password"
                required 
                placeholder={t.password}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transform active:scale-95 transition-all ${isAdmin ? 'bg-slate-900 hover:bg-slate-800' : 'bg-emerald-600 hover:bg-emerald-700'}`}
          >
            {t.signIn}
          </button>

          <div className="text-center">
            <button 
              type="button" 
              onClick={() => setIsAdmin(!isAdmin)}
              className="text-emerald-600 font-semibold hover:underline"
            >
              {isAdmin ? t.switchToFarmer : t.switchToAdmin}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;

