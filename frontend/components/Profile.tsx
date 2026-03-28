
import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { translations } from '../translations';
import { User, Mail, MapPin, Camera, Shield, Save, Bell, Trash2, Globe, BadgeCheck, Leaf, Calendar, Award } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, lang, theme, updateUser, logout } = useApp();
  const t = translations[lang];
  const isHi = lang === 'hi';

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    location: user?.location || '',
    bio: isHi ? 'आधुनिक कृषि विशेषज्ञ, स्मार्टएग्री IoT सिस्टम से बेहतर उपज पर कार्यरत। टिकाऊ डिजिटल खेती के प्रति समर्पित।' : 'Modern agriculture professional utilizing SmartAgree IoT systems for optimized crop yield. Passionate about sustainable digital farming.'
  });

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ name: formData.name, location: formData.location });
    alert(isHi ? 'प्रोफाइल सफलतापूर्वक अपडेट हो गई।' : 'Profile updated successfully!');
  };

  const handleDeactivateAccount = () => {
    const confirmed = window.confirm(
      isHi ? 'क्या आप सच में खाता निष्क्रिय करना चाहते हैं?' : 'Are you sure you want to deactivate your account?'
    );
    if (!confirmed) return;
    logout();
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
      {/* Premium Profile Header Card */}
      <div className="relative mb-16">
        <div className="h-80 w-full bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 rounded-[4rem] overflow-hidden relative shadow-2xl">
           <div className="absolute inset-0 opacity-10 bg-[url('/assets/images/textures/leaf.jpg')]"></div>
           <div className="absolute top-10 right-10 flex space-x-2">
              <span className="px-4 py-1.5 bg-white/20 backdrop-blur-xl border border-white/30 text-white text-[10px] font-black uppercase tracking-widest rounded-full">{isHi ? 'प्रो सदस्य' : 'Pro Member'}</span>
              <span className="px-4 py-1.5 bg-emerald-500/40 backdrop-blur-xl border border-emerald-400/30 text-white text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-2">
                <BadgeCheck size={12} /> {isHi ? 'सत्यापित किसान' : 'Verified Farmer'}
              </span>
           </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-center md:items-end px-12 -mt-24 space-y-8 md:space-y-0 md:space-x-10">
           <div className="relative">
              <div className="w-48 h-48 rounded-[3.5rem] border-[10px] border-white dark:border-slate-900 bg-slate-200 overflow-hidden shadow-2xl ring-1 ring-black/5">
                 <img src="/assets/images/avatars/default.jpg" alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <button className="absolute bottom-4 right-4 p-4 bg-emerald-600 text-white rounded-3xl shadow-xl hover:scale-110 transition-all border-4 border-white dark:border-slate-900">
                <Camera size={22} />
              </button>
           </div>
           
           <div className="flex-1 text-center md:text-left pb-6">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <h2 className={`text-5xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>{user?.name}</h2>
                <div className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 p-1.5 rounded-xl"><Award size={20} /></div>
              </div>
              <div className="flex flex-wrap justify-center md:justify-start gap-6">
                 <div className="flex items-center space-x-2 text-slate-500 font-bold text-sm"><Mail size={16} className="text-emerald-500" /> <span>{user?.email}</span></div>
                 <div className="flex items-center space-x-2 text-slate-500 font-bold text-sm"><MapPin size={16} className="text-emerald-500" /> <span>{user?.location}</span></div>
                 <div className="flex items-center space-x-2 text-slate-500 font-bold text-sm"><Calendar size={16} className="text-emerald-500" /> <span>{isHi ? 'फरवरी 2024 से जुड़े' : 'Joined Feb 2024'}</span></div>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Side Menu & Stats */}
        <div className="lg:col-span-4 space-y-8">
           <div className={`p-8 rounded-[3.5rem] border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-xl shadow-emerald-900/5'}`}>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600"><Leaf size={24} /></div>
                <h4 className="font-black text-lg tracking-tight">{isHi ? 'फार्म अवलोकन' : 'Farm Overview'}</h4>
              </div>
              <div className="space-y-6">
                 <ProfileStat label={isHi ? 'सक्रिय IoT नोड' : 'Active IoT Nodes'} val={isHi ? '03 ऑनलाइन' : '03 Online'} color="bg-emerald-500" />
                 <ProfileStat label={isHi ? 'स्वास्थ्य स्कोर' : 'Health Score'} val="94/100" color="bg-blue-500" />
                 <ProfileStat label={isHi ? 'ज्ञान स्तर' : 'Knowledge Level'} val={isHi ? 'विशेषज्ञ' : 'Expert'} color="bg-amber-500" />
              </div>
           </div>

           <div className="space-y-3">
              <ProfileMenuBtn active icon={<User size={20} />} label={t.personalInfo} theme={theme} />
              <ProfileMenuBtn icon={<Shield size={20} />} label={t.security} theme={theme} />
              <ProfileMenuBtn icon={<Bell size={20} />} label={isHi ? 'सिस्टम अलर्ट' : 'System Alerts'} theme={theme} />
              <ProfileMenuBtn icon={<Globe size={20} />} label={isHi ? 'भाषा: हिंदी' : 'Language: English'} theme={theme} />
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                <ProfileMenuBtn icon={<Trash2 size={20} />} label={isHi ? 'खाता निष्क्रिय करें' : 'Deactivate Account'} theme={theme} danger onClick={handleDeactivateAccount} />
              </div>
           </div>
        </div>

        {/* Right Column: Profile Edit Form */}
        <div className="lg:col-span-8">
           <div className={`p-10 md:p-14 rounded-[4rem] border ${theme === 'dark' ? 'bg-slate-900/30 border-slate-800' : 'bg-white border-emerald-50 shadow-2xl shadow-emerald-900/10'}`}>
              <div className="flex items-center justify-between mb-12">
                <h3 className="text-3xl font-black tracking-tighter flex items-center space-x-4">
                  <span className="w-3 h-10 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/20"></span>
                  <span>{t.accountSettings}</span>
                </h3>
                <div className="hidden md:block">
                   <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{isHi ? 'अंतिम अपडेट: 2 दिन पहले' : 'Last updated: 2 days ago'}</span>
                </div>
              </div>
              
              <form onSubmit={handleUpdate} className="space-y-10">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <ProfileInput 
                      label={t.fullName} 
                      value={formData.name} 
                      onChange={(v) => setFormData({...formData, name: v})} 
                      theme={theme} 
                    />
                    <ProfileInput 
                      label={t.email} 
                      value={formData.email} 
                      readOnly
                      theme={theme} 
                    />
                    <ProfileInput 
                      label={t.location} 
                      value={formData.location} 
                      onChange={(v) => setFormData({...formData, location: v})} 
                      theme={theme} 
                    />
                    <div className="flex flex-col">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">{isHi ? 'सिस्टम एक्सेस भूमिका' : 'System Access Role'}</label>
                       <div className={`px-5 py-4 rounded-[1.5rem] border font-black text-sm uppercase tracking-widest flex items-center gap-3 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
                          <BadgeCheck size={18} /> {user?.role}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t.bio}</label>
                    <textarea 
                      className={`w-full px-6 py-6 rounded-[2rem] border font-medium focus:ring-4 focus:ring-emerald-500/20 outline-none transition-all h-40 resize-none leading-relaxed ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200'}`}
                      placeholder={isHi ? 'अपने खेत और डिजिटल कृषि यात्रा के बारे में बताएं...' : 'Tell us about your farm and your digital agriculture journey...'}
                      value={formData.bio}
                      onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    />
                 </div>

                 <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                   <button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-[11px] hover:bg-emerald-500 hover:scale-[1.02] active:scale-95 transition-all shadow-3xl shadow-emerald-500/40 flex items-center justify-center space-x-4">
                      <Save size={20} />
                      <span>{t.saveProfile}</span>
                   </button>
                 </div>
              </form>
           </div>
        </div>
      </div>
    </div>
  );
};

const ProfileStat = ({ label, val, color }: { label: string, val: string, color: string }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className={`w-2 h-2 rounded-full ${color}`}></div>
      <span className="text-sm font-bold text-slate-500">{label}</span>
    </div>
    <span className="font-black text-sm tracking-tight">{val}</span>
  </div>
);

const ProfileMenuBtn = ({ active, icon, label, theme, danger, onClick }: { active?: boolean, icon: any, label: string, theme: string, danger?: boolean, onClick?: () => void }) => (
  <button onClick={onClick} className={`w-full flex items-center space-x-4 px-8 py-4.5 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.1em] transition-all transform active:scale-95 ${
    active 
    ? 'bg-emerald-600 text-white shadow-2xl shadow-emerald-600/30' 
    : danger 
      ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10' 
      : theme === 'dark' ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-50'
  }`}>
    {icon}
    <span>{label}</span>
  </button>
);

const ProfileInput = ({ label, value, onChange, theme, readOnly }: { label: string, value: string, onChange?: (v: string) => void, theme: string, readOnly?: boolean }) => (
  <div className="flex flex-col">
    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-2">{label}</label>
    <input 
      type="text" 
      value={value} 
      readOnly={readOnly}
      onChange={(e) => onChange?.(e.target.value)}
      className={`w-full px-6 py-4 rounded-[1.5rem] border font-black text-sm focus:ring-4 focus:ring-emerald-500/20 outline-none transition-all ${
        readOnly ? 'bg-slate-100 dark:bg-slate-900/50 cursor-not-allowed text-slate-400' : 
        theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
      }`}
    />
  </div>
);

export default Profile;

