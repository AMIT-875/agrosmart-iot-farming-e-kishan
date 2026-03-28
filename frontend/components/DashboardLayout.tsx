
// Fix: Add missing useMemo import from react
import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../AppContext';
import { BANNER_SETS } from '../constants';
import { translations } from '../translations';
import { LayoutDashboard, BookOpen, LogOut, Languages, Moon, Sun, Home, User, Mail, Facebook, Twitter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  children: React.ReactNode;
  onNavigate: (page: 'home' | 'mfind' | 'ekishan' | 'profile') => void;
  currentPage: 'home' | 'mfind' | 'ekishan' | 'profile';
}

const DashboardLayout: React.FC<Props> = ({ children, onNavigate, currentPage }) => {
  const { logout, lang, toggleLang, theme, toggleTheme, user } = useApp();
  const t = translations[lang];
  const [slideIndex, setSlideIndex] = useState(0);
  const activeBanners = useMemo(() => {
    if (currentPage === 'mfind') return BANNER_SETS.MFIND;
    if (currentPage === 'ekishan') return BANNER_SETS.EKISHAN;
    return BANNER_SETS.HOME;
  }, [currentPage]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, [activeBanners]);

  return (
    <div className={`min-h-screen flex flex-col transition-all duration-500 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : currentPage === 'profile' ? 'bg-white text-slate-900' : 'light-side-fade text-slate-900'}`}>
      {/* Centered 4-Pillar Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 border-b ${theme === 'dark' ? 'bg-slate-950/80 border-slate-800 shadow-2xl' : 'bg-white/90 border-emerald-100 shadow-lg shadow-emerald-900/5'} backdrop-blur-2xl`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-20 py-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-3 cursor-pointer group shrink-0" onClick={() => onNavigate('home')}>
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xl shadow-emerald-500/20 transform group-hover:rotate-6 transition-all">
              SA
            </div>
            <span className={`hidden sm:block font-black text-xl tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-emerald-950'}`}>{t.title}</span>
          </div>

          <div className="order-3 w-full md:order-none md:w-auto overflow-x-auto no-scrollbar">
          <div className={`inline-flex items-center min-w-max p-1.5 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/70 border-slate-700' : 'bg-slate-200/90 border-slate-300'}`}>
            <NavBtn active={currentPage === 'home'} onClick={() => onNavigate('home')} icon={<Home size={18} />} label={t.home} theme={theme} />
            <NavBtn active={currentPage === 'mfind'} onClick={() => onNavigate('mfind')} icon={<LayoutDashboard size={18} />} label={t.mfind} theme={theme} />
            <NavBtn active={currentPage === 'ekishan'} onClick={() => onNavigate('ekishan')} icon={<BookOpen size={18} />} label={t.ekishan} theme={theme} />
            <NavBtn active={currentPage === 'profile'} onClick={() => onNavigate('profile')} icon={<User size={18} />} label={t.profile} theme={theme} />
          </div>
          </div>

          <div className="ml-auto flex items-center space-x-2 sm:space-x-3 shrink-0">
            <button onClick={toggleTheme} className={`p-2.5 rounded-xl transition-all ${theme === 'dark' ? 'bg-slate-800 text-amber-400' : 'bg-slate-50 text-slate-600 shadow-sm'}`}>
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button onClick={toggleLang} className={`px-4 py-2.5 rounded-xl border transition-all font-black text-[10px] uppercase shadow-sm ${lang === 'hi' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'}`}>
              {lang === 'en' ? 'Hindi' : 'English'}
            </button>
            <div className="relative group">
               <button onClick={logout} className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                <LogOut size={19} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Banner Section */}
      <AnimatePresence mode="wait">
        {currentPage !== 'profile' && (
          <motion.div 
            key={`hero-banner-${currentPage}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 600 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full relative overflow-hidden mt-28 md:mt-20"
          >
            {activeBanners.map((img, idx) => (
              <div key={idx} className={`absolute inset-0 transition-all duration-[1500ms] ${idx === slideIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}>
                <img src={img} className="w-full h-full object-cover" alt="Farm" />
                <div className={`absolute inset-0 bg-gradient-to-b from-black/20 via-transparent ${theme === 'dark' ? 'to-slate-950' : 'to-white'}`}></div>
              </div>
            ))}
            <div className="absolute inset-0 flex flex-col justify-end p-12 md:p-24 pointer-events-none">
              <div className="max-w-7xl mx-auto w-full">
                <motion.h1 
                  key={`title-${currentPage}`}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  className="text-white text-4xl sm:text-5xl md:text-8xl font-black mb-4 tracking-tighter drop-shadow-2xl"
                >
                  {currentPage === 'home' ? t.welcomeFarmer : currentPage === 'mfind' ? t.mfind : t.ekishan}
                </motion.h1>
                <motion.p 
                  key={`sub-${currentPage}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                  className="text-emerald-50 text-xl md:text-2xl max-w-2xl font-medium drop-shadow-lg opacity-90"
                >
                  {currentPage === 'home' ? t.homeSub : currentPage === 'mfind' ? t.iotSub : t.portalSub}
                </motion.p>
              </div>
            </div>
            <div className="absolute bottom-10 right-10 flex space-x-2">
              {[0, 1, 2, 3].map(i => <div key={i} className={`h-1 rounded-full transition-all duration-700 ${i === slideIndex ? 'w-10 bg-emerald-500' : 'w-2 bg-white/40'}`} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Container with Framer Motion Switcher */}
      <main className={`flex-1 relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 mb-24 transition-all duration-700 ${currentPage === 'profile' ? 'mt-36 md:mt-32' : '-mt-10 md:-mt-20'}`}>
        <div className={`rounded-[3.5rem] shadow-2xl transition-all duration-700 ${theme === 'dark' ? 'bg-slate-900/90 border border-slate-800 backdrop-blur-3xl' : 'bg-white/95 border border-emerald-50 shadow-emerald-900/5 backdrop-blur-3xl'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="p-5 sm:p-8 md:p-14"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className={`${theme === 'dark' ? 'bg-slate-950' : 'bg-emerald-950'} text-white py-14 md:py-20 px-5 md:px-8 mt-auto`}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
          <div className="space-y-6">
            <div className="flex items-center justify-center md:justify-start space-x-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-black">SA</div>
              <span className="font-black text-xl tracking-tighter">{t.title}</span>
            </div>
            <p className="text-emerald-200/60 text-sm leading-relaxed">Pioneering the next generation of smart agriculture through IoT and digital data integration.</p>
          </div>
          <div>
            <h4 className="font-black uppercase text-xs tracking-widest text-emerald-500 mb-6">Quick Links</h4>
            <ul className="space-y-4 text-emerald-200/60 text-sm font-bold">
              <li className="cursor-pointer hover:text-emerald-400 transition-colors" onClick={() => onNavigate('ekishan')}>Digital Library</li>
              <li className="cursor-pointer hover:text-emerald-400 transition-colors" onClick={() => onNavigate('mfind')}>Sensor Status</li>
              <li className="cursor-pointer hover:text-emerald-400 transition-colors" onClick={() => onNavigate('profile')}>Account Management</li>
            </ul>
          </div>
          <div>
            <h4 className="font-black uppercase text-xs tracking-widest text-emerald-500 mb-6">Support</h4>
            <ul className="space-y-4 text-emerald-200/60 text-sm font-bold">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Platform FAQ</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black uppercase text-xs tracking-widest text-emerald-500 mb-6">Connect</h4>
            <div className="flex justify-center md:justify-start space-x-4">
              <FooterIcon icon={<Twitter size={20} />} />
              <FooterIcon icon={<Facebook size={20} />} />
              <FooterIcon icon={<Mail size={20} />} />
            </div>
            <div className="mt-8 pt-6 border-t border-white/5">
               <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Network Status: Secured</span>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-white/5 text-center">
          <p className="text-emerald-200/20 text-[10px] font-black uppercase tracking-[0.6em]">&copy; 2024 {t.title.toUpperCase()} LTD • ALL RIGHTS RESERVED</p>
        </div>
      </footer>
    </div>
  );
};

const FooterIcon = ({ icon }: { icon: any }) => (
  <a href="#" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all">
    {icon}
  </a>
);

const NavBtn = ({ active, onClick, icon, label, theme }: { active: boolean, onClick: () => void, icon: any, label: string, theme: string }) => (
  <button onClick={onClick} className={`flex items-center space-x-2 px-4 sm:px-6 py-3 rounded-xl font-black transition-all text-[11px] uppercase tracking-widest ${active ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-500/20' : theme === 'dark' ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-emerald-700'}`}>
    {icon}
    <span className="hidden sm:inline opacity-100">{label}</span>
  </button>
);

export default DashboardLayout;
