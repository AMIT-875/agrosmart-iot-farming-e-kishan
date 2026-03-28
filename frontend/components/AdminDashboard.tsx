
import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../AppContext';
import { API_BASE_URL } from '../constants';
import { translations } from '../translations';
import { Users, Activity, Settings, Plus, Edit2, CheckCircle, Clock, Search, LogOut, Languages, ArrowLeft, Droplets, Thermometer, Wind, Eye, Bell, Sun, Moon, Save, Sliders, User, RefreshCw, Radio, Settings2, Unplug } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Profile from './Profile';

type AdminView = 'overview' | 'farmers' | 'details' | 'iotSettings' | 'profile';

const AdminDashboard: React.FC<{ onNavigateProfile: () => void, currentPage: string }> = ({ onNavigateProfile, currentPage }) => {
  const { farmers, logout, updateSensorData, lang, toggleLang, theme, toggleTheme, iotSettings, setIotSettings, isIoTConnected, setIoTConnected } = useApp();
  const [activeTab, setActiveTab] = useState<AdminView>((currentPage as AdminView) || 'overview');
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null);
  const [dbFarmers, setDbFarmers] = useState<any[]>([]);
  const [moistureByFarmer, setMoistureByFarmer] = useState<Record<string, { moistureLevel: number; timestamp: string }>>({});
  const [searchTerm, setSearchTerm] = useState('');
  
  const [localSettings, setLocalSettings] = useState(iotSettings);
  const t = translations[lang];

  const [manualData, setManualData] = useState({
    moisture: 41.3,
    temp: 26.7,
    humidity: 64.8
  });

  useEffect(() => {
    let isMounted = true;

    const fetchAdminData = async () => {
      try {
        const fetchOptions = {
          headers: {
            'Content-Type': 'application/json',
            'x-user-role': 'admin'
          }
        };

        const farmersRes = await fetch(`${API_BASE_URL}/api/admin/farmers?role=admin`, fetchOptions);
        const farmersJson = await farmersRes.json();
        const moistureRes = await fetch(`${API_BASE_URL}/api/admin/moisture?role=admin`, fetchOptions);
        const moistureJson = await moistureRes.json();

        if (farmersRes.ok && farmersJson.success && Array.isArray(farmersJson.data)) {
          if (!isMounted) return;

          setDbFarmers(farmersJson.data);
          const updates: Record<string, { moistureLevel: number; timestamp: string }> = {};

          if (moistureRes.ok && moistureJson.success && Array.isArray(moistureJson.data)) {
            moistureJson.data.forEach((entry: any) => {
              const farmerId = entry?.farmerId?._id;
              if (!farmerId || updates[farmerId]) {
                return;
              }

              updates[farmerId] = {
                moistureLevel: entry.moistureLevel,
                timestamp: entry.timestamp
              };
            });
          }

          if (!isMounted) return;

          setMoistureByFarmer(updates);
          Object.entries(updates).forEach(([farmerId, data]) => {
            updateSensorData({
              farmerId,
              soilMoisture: data.moistureLevel,
              status: 'online',
              lastUpdated: data.timestamp
            });
          });

          if (Object.keys(updates).length) {
            setIoTConnected(true);
          }
        }
      } catch (error) {
        console.error('Failed to fetch admin moisture data', error);
      }
    };

    fetchAdminData();
    const intervalId = window.setInterval(fetchAdminData, 15000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const mergedFarmers = useMemo(() => {
    if (dbFarmers.length) {
      return dbFarmers.map((f) => ({
        id: f._id,
        name: f.name,
        email: f.phone || f.village || 'N/A',
        village: f.village || 'Not provided',
        landArea: f.landArea ?? null,
        loginCount: f.loginCount || 0,
        lastLoginAt: f.lastLoginAt || null,
        sensorUsageCount: f.sensorUsageCount || 0,
        lastSensorSyncAt: f.lastSensorSyncAt || null,
        latestMoisture: f.latestMoisture ?? null
      }));
    }
    return farmers;
  }, [dbFarmers, farmers]);

  const filteredFarmers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return mergedFarmers;
    }

    return mergedFarmers.filter((farmer: any) =>
      farmer.name?.toLowerCase().includes(query) ||
      farmer.email?.toLowerCase().includes(query) ||
      farmer.village?.toLowerCase().includes(query)
    );
  }, [mergedFarmers, searchTerm]);

  const handleUpdate = (farmerId: string) => {
    if (!isIoTConnected) {
       alert("IoT Connection is not established. Please enable 'Hardware Signal Source' first.");
       return;
    }
    updateSensorData({ 
      farmerId, 
      soilMoisture: manualData.moisture,
      temperature: manualData.temp,
      humidity: manualData.humidity,
      status: 'online'
    });
    alert('Real-time device data updated for this farmer node.');
  };

  const selectedFarmer = useMemo(() => 
    mergedFarmers.find(f => f.id === selectedFarmerId), 
    [mergedFarmers, selectedFarmerId]
  );
  
  const selectedData = useMemo(() => {
    const moisture = selectedFarmerId ? moistureByFarmer[selectedFarmerId] : null;

    if (!moisture && !(selectedFarmer as any)?.lastSensorSyncAt) {
      return null;
    }

    return {
      soilMoisture: moisture?.moistureLevel ?? ((selectedFarmer as any)?.latestMoisture ?? 0),
      temperature: 0,
      humidity: 0,
      lastUpdated: moisture?.timestamp ?? (selectedFarmer as any)?.lastSensorSyncAt,
      status: 'online'
    };
  }, [selectedFarmer, selectedFarmerId, moistureByFarmer]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIotSettings(localSettings);
    alert('System Configuration Updated.');
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 text-slate-200' : 'bg-slate-50 text-slate-900'}`}>
      {/* Sidebar */}
      <aside className={`w-full md:w-64 p-6 flex flex-col shrink-0 border-r transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 border-slate-900' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center space-x-3 mb-12">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-900/20">SA</div>
          <span className={`font-bold text-xl tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.title}</span>
        </div>

        <nav className="flex-1 space-y-1">
          <SidebarBtn onClick={() => setActiveTab('overview')} active={activeTab === 'overview'} icon={<Activity size={20} />} label={t.overview} theme={theme} />
          <SidebarBtn onClick={() => setActiveTab('farmers')} active={activeTab === 'farmers'} icon={<Users size={20} />} label={t.farmersTab} theme={theme} />
          <SidebarBtn onClick={() => setActiveTab('iotSettings')} active={activeTab === 'iotSettings'} icon={<Settings size={20} />} label={t.iotSettings} theme={theme} />
          <SidebarBtn onClick={() => setActiveTab('profile')} active={activeTab === 'profile'} icon={<User size={20} />} label={t.profile} theme={theme} />
        </nav>

        <div className={`mt-auto space-y-3 pt-6 border-t ${theme === 'dark' ? 'border-slate-900' : 'border-slate-100'}`}>
          <button onClick={toggleTheme} className={`w-full flex items-center space-x-3 transition-all p-3 rounded-xl ${theme === 'dark' ? 'text-slate-400 hover:text-amber-400 hover:bg-slate-900' : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'}`}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            <span className="text-sm font-medium">{t.toggleTheme}</span>
          </button>
          <button onClick={toggleLang} className={`w-full flex items-center space-x-3 transition-all p-3 rounded-xl ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-slate-900' : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'}`}>
            <Languages size={20} />
            <span className="text-sm font-medium">{lang === 'en' ? 'Hindi' : 'English'}</span>
          </button>
          <button onClick={logout} className="w-full flex items-center space-x-3 text-red-500 transition-all p-3 rounded-xl hover:bg-red-500/10">
            <LogOut size={20} />
            <span className="text-sm font-medium">{t.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab === 'details' ? `details-${selectedFarmerId}` : activeTab}
            initial={{ opacity: 0, scale: 0.98, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -5 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="h-full"
          >
            {activeTab === 'profile' ? (
              <Profile />
            ) : (
              <>
                <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
                  <div className="flex items-center space-x-4">
                    {activeTab === 'details' && (
                      <button onClick={() => setActiveTab('farmers')} className={`p-2.5 rounded-xl transition-all shadow-lg ${theme === 'dark' ? 'bg-slate-900 text-slate-400 hover:text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>
                        <ArrowLeft size={20} />
                      </button>
                    )}
                    <div>
                      <h1 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>
                        {activeTab === 'details' ? selectedFarmer?.name : (activeTab === 'farmers' ? t.farmersTab : activeTab === 'iotSettings' ? t.iotSettings : t.sysManagement)}
                      </h1>
                    </div>
                  </div>
                  {activeTab === 'iotSettings' && (
                    <div className="flex items-center space-x-3 px-6 py-2 rounded-2xl bg-emerald-600/10 text-emerald-600 font-black text-[10px] uppercase tracking-widest border border-emerald-500/20">
                       <Radio size={14} className={isIoTConnected ? 'animate-pulse' : ''} />
                       <span>{isIoTConnected ? 'Broadcasting Signal' : 'Signal Offline'}</span>
                    </div>
                  )}
                </header>

                {activeTab === 'iotSettings' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* System Config */}
                    <div className={`rounded-[2.5rem] p-8 md:p-12 border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-2xl'}`}>
                      <div className="flex items-center space-x-3 mb-8">
                        <Sliders size={28} className="text-emerald-500" />
                        <h3 className="text-2xl font-black">System Configuration</h3>
                      </div>
                      <form onSubmit={handleSaveSettings} className="space-y-8">
                        <div className="space-y-6">
                          <SettingsInput label={t.moistureLimit} value={localSettings.moistureThreshold} onChange={(v) => setLocalSettings({...localSettings, moistureThreshold: parseInt(v)})} theme={theme} />
                          <SettingsInput label={t.tempLimit} value={localSettings.tempThreshold} onChange={(v) => setLocalSettings({...localSettings, tempThreshold: parseInt(v)})} theme={theme} />
                          <SettingsInput label={t.interval} value={localSettings.syncInterval} onChange={(v) => setLocalSettings({...localSettings, syncInterval: parseInt(v)})} theme={theme} />
                          <div className="flex flex-col justify-end">
                            <label className="flex items-center space-x-3 cursor-pointer group">
                                <div className={`w-12 h-6 rounded-full p-1 transition-all ${localSettings.autoAlerts ? 'bg-emerald-600' : 'bg-slate-700'}`}>
                                  <div className={`w-4 h-4 bg-white rounded-full transition-all ${localSettings.autoAlerts ? 'translate-x-6' : 'translate-x-0'}`} />
                                </div>
                                <input type="checkbox" className="hidden" checked={localSettings.autoAlerts} onChange={() => setLocalSettings({...localSettings, autoAlerts: !localSettings.autoAlerts})} />
                                <span className="text-sm font-bold text-slate-500 group-hover:text-emerald-500">Auto Alerts</span>
                            </label>
                          </div>
                        </div>
                        <button type="submit" className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-lg hover:bg-emerald-500 transition-all flex items-center justify-center space-x-2 shadow-xl shadow-emerald-900/20 active:scale-95">
                          <Save size={20} />
                          <span>Save Settings</span>
                        </button>
                      </form>
                    </div>

                    {/* Hardware Signal Source */}
                    <div className={`rounded-[2.5rem] p-8 md:p-12 border transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-2xl'} ${!isIoTConnected ? 'grayscale' : ''}`}>
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center space-x-3">
                          <RefreshCw size={28} className="text-sky-500" />
                          <h3 className="text-2xl font-black">Hardware Signal Source</h3>
                        </div>
                        <button 
                          onClick={() => setIoTConnected(!isIoTConnected)}
                          className={`px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest border transition-all ${isIoTConnected ? 'bg-red-600 text-white border-red-600' : 'bg-emerald-600 text-white border-emerald-600'}`}
                        >
                          {isIoTConnected ? 'Disconnect Node' : 'Initialize Node'}
                        </button>
                      </div>
                      <div className="space-y-8">
                        <p className="text-slate-500 font-bold text-sm">Directly mock the signal sent from physical IoT nodes. Farmers will see these exact values when they connect.</p>
                        <div className="space-y-6">
                          <SettingsInput label="Direct Moisture (%)" value={manualData.moisture} onChange={(v) => setManualData({...manualData, moisture: parseFloat(v)})} theme={theme} />
                          <SettingsInput label="Direct Temp (°C)" value={manualData.temp} onChange={(v) => setManualData({...manualData, temp: parseFloat(v)})} theme={theme} />
                          <SettingsInput label="Direct Humidity (%)" value={manualData.humidity} onChange={(v) => setManualData({...manualData, humidity: parseFloat(v)})} theme={theme} />
                        </div>
                        {isIoTConnected && (
                           <div className="pt-4 flex items-center gap-3 text-sky-600 font-black text-[10px] uppercase tracking-widest animate-pulse">
                              <Radio size={14} /> 
                              <span>Transmitting data stream to farm cloud...</span>
                           </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : activeTab === 'details' && selectedFarmer ? (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                      <FarmerInsightCard label="Total Logins" value={String((selectedFarmer as any).loginCount || 0)} sub={(selectedFarmer as any).lastLoginAt ? `Last: ${new Date((selectedFarmer as any).lastLoginAt).toLocaleString()}` : 'No login history'} theme={theme} />
                      <FarmerInsightCard label="Sensor Uses" value={String((selectedFarmer as any).sensorUsageCount || 0)} sub={(selectedFarmer as any).lastSensorSyncAt ? `Last sync: ${new Date((selectedFarmer as any).lastSensorSyncAt).toLocaleString()}` : 'No sensor sync yet'} theme={theme} />
                      <FarmerInsightCard label="Village" value={(selectedFarmer as any).village || 'N/A'} sub={(selectedFarmer as any).landArea ? `${(selectedFarmer as any).landArea} acre registered` : 'Land area not added'} theme={theme} />
                      <FarmerInsightCard label="Latest Moisture" value={selectedData ? `${selectedData.soilMoisture.toFixed(1)}%` : '--'} sub={selectedData?.lastUpdated ? `Updated: ${new Date(selectedData.lastUpdated).toLocaleString()}` : 'Awaiting device data'} theme={theme} />
                    </div>

                    {!selectedData ? (
                       <div className={`p-20 rounded-[3.5rem] border border-dashed text-center space-y-6 ${theme === 'dark' ? 'bg-slate-900/20 border-slate-800' : 'bg-white border-slate-200 shadow-xl'}`}>
                          <Unplug size={64} className="mx-auto text-slate-400" />
                          <h3 className="text-3xl font-black tracking-tight">No IoT Data Yet</h3>
                          <p className="text-slate-500 font-bold max-w-lg mx-auto">This farmer has logged in, but no moisture packet has been received from the sensor yet.</p>
                       </div>
                    ) : !isIoTConnected ? (
                       <div className={`p-20 rounded-[3.5rem] border border-dashed text-center space-y-6 ${theme === 'dark' ? 'bg-slate-900/20 border-slate-800' : 'bg-white border-slate-200 shadow-xl'}`}>
                          <Unplug size={64} className="mx-auto text-slate-400" />
                          <h3 className="text-3xl font-black tracking-tight">Node Disconnected</h3>
                          <p className="text-slate-500 font-bold max-w-lg mx-auto">Hardware signal source is offline. Please enable the signal source in IoT Settings to see real-time data for this farmer.</p>
                       </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <DetailStatCard label={t.soilMoisture} value={`${selectedData.soilMoisture.toFixed(1)}%`} icon={<Droplets />} color="border-emerald-500" sub="Live Sensor" theme={theme} />
                          <DetailStatCard label={t.airTemp} value={`${selectedData.temperature.toFixed(1)}°C`} icon={<Thermometer />} color="border-amber-500" sub="Live Sensor" theme={theme} />
                          <DetailStatCard label={t.humidity} value={`${selectedData.humidity.toFixed(1)}%`} icon={<Wind />} color="border-sky-500" sub="Live Sensor" theme={theme} />
                        </div>
                        <div className="flex justify-end">
                           <button 
                            onClick={() => handleUpdate(selectedFarmer.id)}
                            className="px-10 py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-emerald-500 transition-all flex items-center space-x-3"
                           >
                             <RefreshCw size={20} />
                             <span>Sync From Signal Source</span>
                           </button>
                        </div>
                      </>
                    )}
                  </div>
                ) : activeTab === 'overview' ? (
                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                      <StatCard label={t.totalFarmers} value={mergedFarmers.length.toString()} icon={<Users />} color="bg-blue-500" theme={theme} />
                      <StatCard label={t.activeSensors} value={isIoTConnected ? Object.keys(moistureByFarmer).length.toString() : '0'} icon={<Activity />} color="bg-emerald-500" theme={theme} />
                      <StatCard label={t.networkHealth} value={isIoTConnected ? '98%' : '0%'} icon={<CheckCircle />} color="bg-amber-500" theme={theme} />
                      <StatCard label={t.avgUptime} value={isIoTConnected ? '23.5h' : '0h'} icon={<Clock />} color="bg-indigo-500" theme={theme} />
                    </div>
                    <div className={`rounded-[2.5rem] p-12 border text-center backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xl'}`}>
                       <Activity size={48} className={`mx-auto mb-6 ${isIoTConnected ? 'text-emerald-500' : 'text-slate-500'}`} />
                       <h3 className="text-2xl font-bold mb-3">{isIoTConnected ? 'System Health: Excellent' : 'System Status: Waiting for Hardware'}</h3>
                       <p className="text-slate-400 max-w-lg mx-auto">
                        {isIoTConnected ? 'All agricultural IoT nodes are currently transmitting data within normal parameters.' : 'The IoT telemetry core is active. Connect hardware nodes in IoT Settings to begin data aggregation.'}
                       </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className={`rounded-[2.5rem] overflow-hidden border backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-xl'}`}>
                      <div className="p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-inherit">
                        <div>
                          <h3 className="font-bold text-lg">{t.farmerDeviceMon}</h3>
                          <p className="text-sm text-slate-500 mt-1">One farmer profile stays fixed. Admin can open it to inspect login count and sensor usage history.</p>
                        </div>
                        <div className="relative w-full md:w-72">
                          <Search className="absolute left-3 top-3 text-slate-500" size={18} />
                          <input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={t.searchFarmers}
                            className={`w-full border rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'}`}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      {filteredFarmers.map((farmer: any) => (
                        <button
                          key={farmer.id}
                          onClick={() => { setSelectedFarmerId(farmer.id); setActiveTab('details'); }}
                          className={`text-left p-8 rounded-[2rem] border transition-all hover:-translate-y-1 ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800 hover:border-emerald-500/40' : 'bg-white border-slate-200 shadow-xl hover:shadow-2xl'}`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="text-2xl font-black tracking-tight">{farmer.name}</div>
                              <div className="text-sm text-slate-500 mt-1">{farmer.village || farmer.email}</div>
                            </div>
                            <div className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${farmer.sensorUsageCount ? 'bg-emerald-600 text-white' : theme === 'dark' ? 'bg-slate-950 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                              {farmer.sensorUsageCount ? 'Device Active' : 'Awaiting IoT'}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mt-6">
                            <MiniInfo label="Logins" value={String(farmer.loginCount || 0)} />
                            <MiniInfo label="Sensor Uses" value={String(farmer.sensorUsageCount || 0)} />
                            <MiniInfo label="Latest Moisture" value={moistureByFarmer[farmer.id]?.moistureLevel !== undefined ? `${moistureByFarmer[farmer.id].moistureLevel.toFixed(1)}%` : farmer.latestMoisture !== null && farmer.latestMoisture !== undefined ? `${Number(farmer.latestMoisture).toFixed(1)}%` : '--'} />
                            <MiniInfo label="Last Login" value={farmer.lastLoginAt ? new Date(farmer.lastLoginAt).toLocaleDateString() : '--'} />
                          </div>

                          <div className="mt-6 flex items-center justify-between text-sm font-bold text-emerald-600">
                            <span>Open farmer details</span>
                            <Eye size={18} />
                          </div>
                        </button>
                      ))}
                    </div>

                    {filteredFarmers.length === 0 && (
                      <div className={`p-12 rounded-[2rem] border text-center ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xl'}`}>
                        <p className="font-bold text-slate-500">No farmers matched your search.</p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

const SettingsInput = ({ label, value, onChange, theme }: { label: string, value: number, onChange: (v: string) => void, theme: string }) => (
  <div>
    <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">{label}</label>
    <input 
      type="number" 
      step="0.1"
      value={value} 
      onChange={(e) => onChange(e.target.value)}
      className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'}`}
    />
  </div>
);

const SidebarBtn = ({ onClick, active, icon, label, theme }: { onClick: () => void, active: boolean, icon: any, label: string, theme: string }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold transition-all text-sm ${active ? 'bg-emerald-600 text-white shadow-lg' : theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-slate-900' : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'}`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const StatCard = ({ label, value, icon, color, theme }: { label: string, value: string, icon: any, color: string, theme: string }) => (
  <div className={`p-6 rounded-[2rem] border shadow-xl backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'}`}>
    <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center text-white mb-4`}>{icon}</div>
    <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{label}</div>
    <div className={`text-3xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{value}</div>
  </div>
);

const MiniInfo = ({ label, value }: { label: string, value: string }) => (
  <div className="rounded-2xl bg-slate-100/70 dark:bg-slate-950/60 px-4 py-3">
    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</div>
    <div className="mt-2 text-lg font-black text-slate-900 dark:text-white">{value}</div>
  </div>
);

const FarmerInsightCard = ({ label, value, sub, theme }: { label: string, value: string, sub: string, theme: string }) => (
  <div className={`p-6 rounded-[2rem] border shadow-xl backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'}`}>
    <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">{label}</div>
    <div className={`text-3xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{value}</div>
    <div className="mt-3 text-sm font-semibold text-slate-500">{sub}</div>
  </div>
);

const DetailStatCard = ({ label, value, icon, color, sub, theme }: { label: string, value: string, icon: any, color: string, sub: string, theme: string }) => (
  <div className={`p-8 rounded-[2.5rem] border-l-8 ${color} shadow-2xl backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-800/60 border-slate-800' : 'bg-white border-slate-100'}`}>
    <div className="flex justify-between items-start mb-6">
      <div className="p-3 bg-slate-950 text-white rounded-2xl border border-slate-800">{icon}</div>
      <div className="px-3 py-1 bg-slate-950 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-800">{sub}</div>
    </div>
    <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{label}</div>
    <div className={`text-4xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{value}</div>
  </div>
);

export default AdminDashboard;

