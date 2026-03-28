
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, SensorData, Alert } from './types';
import { API_BASE_URL } from './constants';

interface IoTSettings {
  moistureThreshold: number;
  tempThreshold: number;
  syncInterval: number;
  autoAlerts: boolean;
}

interface AppContextType {
  user: User | null;
  sensorData: SensorData[];
  alerts: Alert[];
  farmers: User[];
  login: (email: string, pass: string, role: UserRole) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  updateSensorData: (data: Partial<SensorData>) => void;
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void;
  lang: 'en' | 'hi';
  toggleLang: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isIoTConnected: boolean;
  setIoTConnected: (val: boolean) => void;
  iotSettings: IoTSettings;
  setIotSettings: (settings: IoTSettings) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('smartagree_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [lang, setLang] = useState<'en' | 'hi'>(() => {
    return (localStorage.getItem('smartagree_lang') as 'en' | 'hi') || 'en';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('smartagree_theme') as 'light' | 'dark') || 'light';
  });

  const [isIoTConnected, setIoTConnected] = useState(() => {
    // Ensuring it always defaults to false on first visit to prevent showing sensor data before connection
    const saved = localStorage.getItem('smartagree_iot_active');
    return saved === 'true';
  });

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [farmers, setFarmers] = useState<User[]>(() => {
    const saved = localStorage.getItem('smartagree_farmers');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [sensorData, setSensorData] = useState<SensorData[]>(() => {
    const saved = localStorage.getItem('smartagree_sensors');
    return saved ? JSON.parse(saved) : [];
  });

  const [iotSettings, setIotSettings] = useState<IoTSettings>(() => {
    const saved = localStorage.getItem('smartagree_settings');
    return saved ? JSON.parse(saved) : {
      moistureThreshold: 30,
      tempThreshold: 40,
      syncInterval: 5000,
      autoAlerts: true
    };
  });

  useEffect(() => {
    localStorage.setItem('smartagree_lang', lang);
    localStorage.setItem('smartagree_theme', theme);
    localStorage.setItem('smartagree_iot_active', String(isIoTConnected));
    localStorage.setItem('smartagree_settings', JSON.stringify(iotSettings));
    if (user) localStorage.setItem('smartagree_user', JSON.stringify(user));
    localStorage.setItem('smartagree_farmers', JSON.stringify(farmers));
    localStorage.setItem('smartagree_sensors', JSON.stringify(sensorData));
  }, [lang, theme, isIoTConnected, iotSettings, user, farmers, sensorData]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const toggleLang = () => setLang(l => l === 'en' ? 'hi' : 'en');

  const login = async (email: string, pass: string, role: UserRole) => {
    let loggedInUser: User | null = null;

    try {
      const nameFromEmail = email?.split('@')[0] || 'user';
      const apiRole = role === UserRole.ADMIN ? 'admin' : 'farmer';

      const response = await fetch('http://localhost:5000/api/farmer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: apiRole,
          name: nameFromEmail
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Login failed');
      }

      if (role === UserRole.ADMIN) {
        loggedInUser = {
          id: result?.data?._id || 'admin',
          name: result?.data?.name || 'Super Admin',
          email,
          role: UserRole.ADMIN
        };
      } else {
        const farmerId = result?.data?._id || `user_${Date.now()}`;
        loggedInUser = {
          id: farmerId,
          name: result?.data?.name || nameFromEmail,
          email,
          role: UserRole.FARMER,
          location: result?.data?.village || 'Central Farm Zone'
        };

        setFarmers(prev => {
          const exists = prev.some((f) => f.id === farmerId);
          return exists ? prev : [...prev, loggedInUser as User];
        });

        const newSensor: SensorData = {
          id: `s_${Date.now()}`,
          farmerId,
          soilMoisture: 41.3,
          temperature: 26.7,
          humidity: 64.8,
          status: 'offline',
          lastUpdated: new Date().toISOString()
        };

        setSensorData(prev => {
          const exists = prev.some((s) => s.farmerId === farmerId);
          return exists ? prev : [...prev, newSensor];
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      alert(message);
      return;
    }

    if (loggedInUser) {
      setUser(loggedInUser);
    }
  };

  const logout = async () => {
    if (user) {
      try {
        await fetch(`${API_BASE_URL}/api/farmer/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            userRole: user.role === UserRole.ADMIN ? 'Admin' : 'Farmer',
            userName: user.name
          })
        });
      } catch (error) {
        console.error('Logout tracking failed:', error);
      }
    }
    setUser(null);
    localStorage.removeItem('smartagree_user');
    setIoTConnected(false);
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) return;

    const updatedLocal = { ...user, ...data };
    setUser(updatedLocal);

    const roleHeader = user.role === UserRole.ADMIN ? 'admin' : 'farmer';
    const endpoint = user.role === UserRole.ADMIN 
      ? `${API_BASE_URL}/api/admin/${user.id}` 
      : `${API_BASE_URL}/api/farmer/${user.id}`;

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': roleHeader
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Profile update failed');
      }

      const updatedUserFromServer = {
        ...updatedLocal,
        ...(result.data || {})
      };

      setUser(updatedUserFromServer);

      setFarmers((prev) =>
        prev.map((f) =>
          f.id === user.id ? { ...f, ...updatedUserFromServer } : f
        )
      );

    } catch (error) {
      console.error('Failed to persist profile update:', error);
      alert('Unable to save profile to database. Please refresh and try again.');
      setUser(user); // rollback local update
    }
  };

  const updateSensorData = (newData: Partial<SensorData>) => {
    if (!newData.farmerId) return;

    setSensorData(prev => {
      const existing = prev.find((s) => s.farmerId === newData.farmerId);
      const timestamp = newData.lastUpdated || new Date().toISOString();
      const nextStatus = newData.status || (isIoTConnected ? 'online' : 'offline');

      if (existing) {
        return prev.map((s) =>
          s.farmerId === newData.farmerId
            ? { ...s, ...newData, status: nextStatus, lastUpdated: timestamp }
            : s
        );
      }

      return [
        ...prev,
        {
          id: newData.id || `s_${Date.now()}`,
          farmerId: newData.farmerId,
          soilMoisture: newData.soilMoisture ?? 0,
          temperature: newData.temperature ?? 0,
          humidity: newData.humidity ?? 0,
          status: nextStatus,
          lastUpdated: timestamp
        }
      ];
    });
  };

  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    const syncFarmerMoisture = async () => {
      try {
        const roleQuery = user.role === UserRole.ADMIN ? 'admin' : 'farmer';
        const response = await fetch(`${API_BASE_URL}/api/farmer/${user.id}/moisture/live?role=${roleQuery}`, {
          headers: {
            'x-user-role': user.role === UserRole.ADMIN ? 'admin' : 'farmer'
          }
        });
        
        // Handle 404 gracefully if no moisture data exists yet
        if (!response.ok) {
          if (response.status === 404) {
            // No moisture data for this farmer yet, that's okay
            return;
          }
          const errorResult = await response.json();
          throw new Error(errorResult.message || 'Failed to fetch moisture data');
        }

        const result = await response.json();

        if (!result.success || !result.data || !isMounted) {
          return;
        }

        const latest = result.data;
        setSensorData((prev) => {
          const existingSensor = prev.find((sensor) => sensor.farmerId === user.id);

          if (existingSensor) {
            return prev.map((sensor) =>
              sensor.farmerId === user.id
                ? {
                    ...sensor,
                    soilMoisture: latest.moistureLevel,
                    status: 'online',
                    lastUpdated: latest.timestamp
                  }
                : sensor
            );
          }

          return [
            ...prev,
            {
              id: `s_${Date.now()}`,
              farmerId: user.id,
              soilMoisture: latest.moistureLevel,
              temperature: 0,
              humidity: 0,
              status: 'online',
              lastUpdated: latest.timestamp
            }
          ];
        });
        setIoTConnected(true);
      } catch (error) {
        console.error('Failed to sync farmer moisture data', error);
      }
    };

    syncFarmerMoisture();
    const intervalId = window.setInterval(syncFarmerMoisture, 15000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [user]);

  const addAlert = (alert: Omit<Alert, 'id' | 'timestamp'>) => {
    const newAlert = { ...alert, id: `a_${Date.now()}`, timestamp: new Date().toISOString() };
    setAlerts(prev => [newAlert, ...prev]);
  };

  return (
    <AppContext.Provider value={{ 
      user, sensorData, alerts, farmers, 
      login, logout, updateUser, updateSensorData, addAlert, 
      lang, toggleLang, theme, toggleTheme,
      isIoTConnected, setIoTConnected,
      iotSettings, setIotSettings
    }}>
      <div className={theme}>
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
