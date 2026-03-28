import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../AppContext';
import { translations } from '../translations';
import { CROP_DATA } from '../constants';
import {
  Sprout, CloudSun, ShieldCheck, TrendingUp, ChevronRight, Loader2, Unplug, FileDown,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const FarmerHome: React.FC = () => {
  const { lang, theme, user, sensorData, isIoTConnected } = useApp();
  const t = translations[lang];
  const isHi = lang === 'hi';
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const currentMonth = new Date().getMonth();
  const currentSeason = useMemo(() => {
    if (currentMonth >= 2 && currentMonth <= 5) return 'Summer';
    if (currentMonth >= 6 && currentMonth <= 9) return 'Monsoon';
    return 'Winter';
  }, [currentMonth]);

  const recommendedCrops = useMemo(() => {
    return CROP_DATA.filter((crop) =>
      crop.season.toLowerCase().includes(currentSeason.toLowerCase()) ||
      crop.season.toLowerCase().includes('year-round')).slice(0, 3);
  }, [currentSeason]);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnalyzing(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const farmerData = useMemo(() => sensorData.find((s) => s.farmerId === user?.id), [sensorData, user]);

  const handleExportReport = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      doc.setFont('helvetica', 'normal');

      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, 210, 45, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text('SmartAgree Farm Performance Report', 15, 25);
      doc.setFontSize(10);
      doc.text('Official Digital Agriculture Telemetry Summary', 15, 35);

      doc.setTextColor(60, 60, 60);
      doc.setFontSize(12);
      doc.text(`Farmer Name: ${user?.name}`, 15, 55);
      doc.text(`Farm Location: ${user?.location || 'Registered Zone'}`, 15, 62);
      doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 15, 69);

      doc.setFontSize(16);
      doc.setTextColor(16, 185, 129);
      doc.text('Environmental Telemetry Data', 15, 85);

      autoTable(doc, {
        startY: 90,
        head: [['Measurement Category', 'Metric Value', 'Sensor Status']],
        body: [
          ['Soil Moisture Level', `${farmerData?.soilMoisture || '--'}%`, isIoTConnected ? 'Active' : 'Offline'],
          ['Ambient Air Temperature', `${farmerData?.temperature || '--'} Degrees C`, isIoTConnected ? 'Active' : 'Offline'],
          ['Atmospheric Humidity', `${farmerData?.humidity || '--'}%`, isIoTConnected ? 'Active' : 'Offline'],
        ],
        theme: 'grid',
        styles: { font: 'helvetica', fontSize: 10, cellPadding: 5 },
        headStyles: { fillColor: [16, 185, 129] },
      });

      doc.setFontSize(16);
      doc.setTextColor(16, 185, 129);
      doc.text('Seasonal Crop Strategy', 15, (doc as any).lastAutoTable.finalY + 15);

      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Recommended Crop', 'Optimal Growth Cycle', 'Projected Yield']],
        body: recommendedCrops.map((c) => [c.name, c.growthTimeline, c.yieldEstimate]),
        theme: 'striped',
        styles: { font: 'helvetica', fontSize: 10, cellPadding: 5 },
        headStyles: { fillColor: [51, 65, 85] },
      });

      doc.save(`Farm_Report_${user?.name?.replace(/\s+/g, '_') || 'user'}.pdf`);
    } catch (error) {
      console.error('PDF Export error:', error);
      alert(isHi ? 'PDF बनाते समय त्रुटि हुई।' : 'An error occurred during PDF generation.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-1000 space-y-16 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className={`text-4xl md:text-5xl font-black tracking-tighter mb-4 ${theme === 'dark' ? 'text-white' : 'text-emerald-950'}`}>
            {isHi ? 'नमस्ते' : 'Namaste'}, {user?.name || (isHi ? 'किसान' : 'Farmer')}!
          </h2>
          <p className="text-slate-500 font-bold text-lg">
            {isHi ? 'आपके खेत के टेलीमेट्री पैरामीटर अभी सामान्य स्थिति में हैं।' : 'Your farm telemetry is currently within healthy parameters.'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <button onClick={handleExportReport} disabled={isExporting} className={`flex items-center space-x-3 px-10 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${isExporting ? 'bg-slate-200 text-slate-400' : 'bg-emerald-600 text-white shadow-2xl shadow-emerald-500/20 hover:bg-emerald-500'}`}>
            {isExporting ? <Loader2 size={18} className="animate-spin" /> : <FileDown size={18} />}
            <span>{isExporting ? t.downloading : t.exportPDF}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <HomeCard icon={<Sprout size={24} />} label={t.activeCrops} val={isHi ? '04 सक्रिय' : '04 Active'} color="bg-emerald-500" theme={theme} />
        <HomeCard icon={<CloudSun size={24} />} label={t.weatherToday} val={isHi ? '28C धूप' : '28C Sunny'} color="bg-amber-500" theme={theme} />
        <HomeCard icon={<TrendingUp size={24} />} label={isHi ? 'विकास सूचकांक' : 'Growth Index'} val="+12.5%" color="bg-sky-500" theme={theme} />
        <HomeCard icon={<ShieldCheck size={24} />} label={isHi ? 'सुरक्षा नोड' : 'Security Node'} val={isHi ? 'सत्यापित' : 'Verified'} color="bg-indigo-500" theme={theme} />
      </div>

      <section className="space-y-8">
        <div className="flex items-center space-x-4"><div className="w-2 h-8 bg-emerald-500 rounded-full"></div><h3 className={`text-3xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>{isHi ? 'फील्ड टेलीमेट्री' : 'Field Telemetry'}</h3></div>
        {isIoTConnected ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <TeleCard label={isHi ? 'मिट्टी नमी स्तर' : 'Soil Saturation'} val={`${farmerData?.soilMoisture || 0}%`} color="border-emerald-500" theme={theme} />
            <TeleCard label={isHi ? 'वायु तापमान' : 'Air Temperature'} val={`${farmerData?.temperature || 0}C`} color="border-amber-500" theme={theme} />
            <TeleCard label={isHi ? 'सापेक्ष आर्द्रता' : 'Relative Humidity'} val={`${farmerData?.humidity || 0}%`} color="border-sky-500" theme={theme} />
          </div>
        ) : (
          <div className={`p-20 rounded-[4rem] border-4 border-dashed text-center flex flex-col items-center justify-center space-y-8 ${theme === 'dark' ? 'bg-slate-900/30 border-slate-800' : 'bg-emerald-50/50 border-emerald-100'}`}><Unplug size={64} className="text-slate-300" /><div className="space-y-2"><h4 className="text-3xl font-black tracking-tight">{isHi ? 'नोड कनेक्शन आवश्यक' : 'Node Handshake Required'}</h4><p className="text-slate-500 font-bold">{isHi ? 'लाइव डेटा देखने के लिए एडमिन सेटिंग्स में IoT सिग्नल चालू करें।' : 'Please initialize your IoT hardware signal in the Admin settings to view live data.'}</p></div></div>
        )}
      </section>

      <section className="space-y-12">
        <div className="flex items-center space-x-4"><div className="w-2 h-8 bg-sky-500 rounded-full"></div><h3 className="text-4xl font-black tracking-tighter">{isHi ? 'एआई कृषि सुझाव' : 'AI Agricultural Insights'}</h3></div>
        {isAnalyzing ? (
          <div className="h-64 flex flex-col items-center justify-center gap-6 p-12 rounded-[4rem] border border-dashed border-slate-200"><Loader2 className="animate-spin text-emerald-600" size={56} /><p className="font-black uppercase tracking-[0.3em] text-xs text-slate-400">{isHi ? 'सैटेलाइट डेटा प्रोसेस हो रहा है...' : 'Processing Satellite Data...'}</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {recommendedCrops.map((crop) => (
              <div key={crop.id} className={`group p-10 rounded-[4rem] border transition-all hover:scale-[1.02] ${theme === 'dark' ? 'bg-slate-950 border-slate-800 shadow-2xl' : 'bg-white border-emerald-50 shadow-2xl shadow-emerald-950/5'}`}>
                <div className="h-56 rounded-[3rem] overflow-hidden mb-8 shadow-inner"><img src={crop.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" /></div>
                <h4 className="text-3xl font-black mb-2 group-hover:text-emerald-600 transition-colors">{crop.name}</h4>
                <p className="text-slate-500 text-sm font-bold mb-8 leading-relaxed">
                  {isHi ? `मौजूदा मिट्टी और ${currentSeason} मौसम के अनुसार उपयुक्त फसल।` : `Optimal match for current soil conditions and ${currentSeason} climate trends.`}
                </p>
                <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between"><div className="flex flex-col"><span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{isHi ? 'उपज क्षमता' : 'Yield Potential'}</span><span className="font-black text-emerald-600 text-lg">{crop.yieldEstimate}</span></div><div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><ChevronRight size={24} /></div></div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const HomeCard = ({ icon, label, val, color, theme }: any) => (
  <div className={`p-8 rounded-[3rem] border transition-all hover:scale-105 ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-100 shadow-xl'}`}>
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg`}>{icon}</div>
    <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">{label}</div>
    <div className={`text-3xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{val}</div>
  </div>
);

const TeleCard = ({ label, val, color, theme }: any) => (
  <div className={`p-10 rounded-[3.5rem] border-t-8 ${color} transition-all hover:shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-lg'}`}>
    <div className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">{label}</div>
    <div className={`text-5xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{val}</div>
  </div>
);

export default FarmerHome;
