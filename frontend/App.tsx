
import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './AppContext';
import { UserRole } from './types';
import Login from './components/Login';
import DashboardLayout from './components/DashboardLayout';
import MFind from './components/MFind';
import EKishan from './components/EKishan';
import AdminDashboard from './components/AdminDashboard';
import FarmerHome from './components/FarmerHome';
import Profile from './components/Profile';

type FarmerPage = 'home' | 'mfind' | 'ekishan' | 'profile';

const isFarmerPage = (value: string): value is FarmerPage =>
  value === 'home' || value === 'mfind' || value === 'ekishan' || value === 'profile';

const Main: React.FC = () => {
  const { user } = useApp();
  const [currentPage, setCurrentPage] = useState<FarmerPage>(() => {
    const saved = localStorage.getItem('smartagree_current_page');
    if (saved && isFarmerPage(saved)) {
      return saved;
    }
    return 'home';
  });

  const safeFarmerPage: FarmerPage = isFarmerPage(currentPage) ? currentPage : 'home';

  useEffect(() => {
    localStorage.setItem('smartagree_current_page', safeFarmerPage);
    if (currentPage !== safeFarmerPage) {
      setCurrentPage(safeFarmerPage);
    }
  }, [currentPage, safeFarmerPage]);

  if (!user) return <Login />;

  if (user.role === UserRole.ADMIN) {
    return <AdminDashboard onNavigateProfile={() => setCurrentPage('profile')} currentPage={safeFarmerPage === 'profile' ? 'profile' : 'overview'} />;
  }

  return (
    <DashboardLayout 
      onNavigate={(page: FarmerPage) => setCurrentPage(page)}
      currentPage={safeFarmerPage}
    >
      {safeFarmerPage === 'home' ? <FarmerHome /> :
       safeFarmerPage === 'mfind' ? <MFind /> :
       safeFarmerPage === 'ekishan' ? <EKishan /> :
       safeFarmerPage === 'profile' ? <Profile /> :
       <FarmerHome />}
    </DashboardLayout>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
};

export default App;
