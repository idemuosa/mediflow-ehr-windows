import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  Activity, 
  Receipt, 
  Settings,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Pill,
  FlaskConical,
  Bed,
  Calendar,
  BarChart3,
  Package,
  Image as ImageIcon
} from 'lucide-react';
import RecordsDashboard from './RecordsDashboard';
import NurseDashboard from './NurseDashboard';
import DoctorDashboard from './DoctorDashboard';
import BillingDashboard from './BillingDashboard';
import PharmacyDashboard from './PharmacyDashboard';
import LabDashboard from './LabDashboard';
import RadiologyDashboard from './RadiologyDashboard';
import InpatientDashboard from './InpatientDashboard';
import OutpatientDashboard from './OutpatientDashboard';
import OutpatientPharmacyDashboard from './OutpatientPharmacyDashboard';
import InventoryDashboard from './InventoryDashboard';
import AnalyticsDashboard from './AnalyticsDashboard';
import StaffManagement from './StaffManagement';
import AdminDashboard from './AdminDashboard';
import Unauthorized from './Unauthorized';
import Login from './Login';
import SettingsDashboard from './SettingsDashboard';
import { ROLES } from './types';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useEHR } from './useEHR';

function Layout({ children, currentRole, user, hospitalSettings }: { children: React.ReactNode, currentRole: string, user: any, hospitalSettings: any }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Admin Hub', path: '/admin', icon: LayoutDashboard, role: 'admin' },
    { name: 'Records', path: '/records', icon: Users, role: 'records' },
    { name: 'Nurse', path: '/nurse', icon: Activity, role: 'nurse' },
    { name: 'Inpatient', path: '/inpatient', icon: Bed, role: 'nurse' },
    { name: 'Outpatient', path: '/outpatient', icon: Calendar, role: 'nurse' },
    { name: 'Doctor', path: '/doctor', icon: Stethoscope, role: 'doctor' },
    { name: 'Pharmacy', path: '/pharmacy', icon: Pill, role: 'pharmacy' },
    { name: 'Inventory', path: '/inventory', icon: Package, role: 'pharmacy' },
    { name: 'Outpatient Pharmacy', path: '/outpatient-pharmacy', icon: Pill, role: 'pharmacy' },
    { name: 'Lab', path: '/lab', icon: FlaskConical, role: 'lab' },
    { name: 'Radiology', path: '/radiology', icon: ImageIcon, role: 'radiology' },
    { name: 'Billing', path: '/billing', icon: Receipt, role: 'billing' },
    { name: 'Analytics', path: '/analytics', icon: BarChart3, role: 'admin' },
    { name: 'Staff', path: '/staff', icon: Users, role: 'admin' },
    { name: 'Settings', path: '/settings', icon: Settings, role: 'admin' },
  ].filter(item => item.role === currentRole || currentRole === 'admin');

  const handleLogout = () => signOut(auth);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        ${isSidebarOpen ? 'w-64' : 'w-20'} 
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col fixed h-full z-40
      `}>
        <div className="p-6 flex items-center justify-between">
          {(isSidebarOpen || isMobileMenuOpen) && (
            <h1 className="text-xl font-bold text-white tracking-tight">
              {hospitalSettings?.info?.name?.split(' ')[0] || 'MediFlow'} <span className="text-emerald-500">{hospitalSettings?.info?.name?.split(' ').slice(1).join(' ') || 'EHR'}</span>
            </h1>
          )}
          <button 
            onClick={() => isMobileMenuOpen ? setIsMobileMenuOpen(false) : setIsSidebarOpen(!isSidebarOpen)} 
            className="p-1 hover:bg-slate-800 rounded lg:block hidden"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(false)} 
            className="p-1 hover:bg-slate-800 rounded lg:hidden block"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                location.pathname === item.path 
                  ? 'bg-emerald-600 text-white' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              {(isSidebarOpen || isMobileMenuOpen) && <span className="font-medium">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 p-2">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="User" className="w-8 h-8 rounded-full" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold">
                {user?.displayName?.[0] || 'U'}
              </div>
            )}
            {(isSidebarOpen || isMobileMenuOpen) && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{user?.displayName || 'User'}</p>
                <p className="text-xs text-slate-500 truncate capitalize">{currentRole}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'lg:ml-64' : 'lg:ml-20'} ml-0`}>
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 hover:bg-slate-100 rounded lg:hidden"
            >
              <Menu size={20} className="text-slate-600" />
            </button>
            <div className="flex items-center gap-2 text-slate-500 text-sm hidden sm:flex">
              <span>Dashboard</span>
              <ChevronRight size={14} />
              <span className="text-slate-900 font-medium capitalize">{location.pathname.replace('/', '')}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <Link to="/settings" className="p-2 text-slate-400 hover:text-emerald-600 transition-colors">
              <Settings size={20} />
            </Link>
            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
              <LogOut size={20} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

function ProtectedRoute({ children, allowedRole, currentRole }: { children: React.ReactNode, allowedRole: string | string[], currentRole: string }) {
  const isAllowed = Array.isArray(allowedRole) 
    ? allowedRole.includes(currentRole) 
    : currentRole === allowedRole || currentRole === 'admin';

  if (!isAllowed) {
    return <Unauthorized />;
  }

  return <>{children}</>;
}

export default function App() {
  const { userProfile, loading, hospitalSettings } = useEHR();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          <p className="text-slate-500 font-medium animate-pulse">Initializing MediFlow EHR...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (user && !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          <p className="text-slate-500 font-medium italic">Setting up your secure workspace...</p>
        </div>
      </div>
    );
  }

  const role = userProfile?.role || 'records';

  return (
    <Router>
      <Layout currentRole={role} user={user} hospitalSettings={hospitalSettings}>
        <Routes>
          <Route path="/records" element={
            <ProtectedRoute allowedRole="records" currentRole={role}>
              <RecordsDashboard />
            </ProtectedRoute>
          } />
          <Route path="/nurse" element={
            <ProtectedRoute allowedRole="nurse" currentRole={role}>
              <NurseDashboard />
            </ProtectedRoute>
          } />
          <Route path="/inpatient" element={
            <ProtectedRoute allowedRole="nurse" currentRole={role}>
              <InpatientDashboard />
            </ProtectedRoute>
          } />
          <Route path="/outpatient" element={
            <ProtectedRoute allowedRole="nurse" currentRole={role}>
              <OutpatientDashboard />
            </ProtectedRoute>
          } />
          <Route path="/doctor" element={
            <ProtectedRoute allowedRole="doctor" currentRole={role}>
              <DoctorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/pharmacy" element={
            <ProtectedRoute allowedRole="pharmacy" currentRole={role}>
              <PharmacyDashboard />
            </ProtectedRoute>
          } />
          <Route path="/inventory" element={
            <ProtectedRoute allowedRole="pharmacy" currentRole={role}>
              <InventoryDashboard />
            </ProtectedRoute>
          } />
          <Route path="/outpatient-pharmacy" element={
            <ProtectedRoute allowedRole="pharmacy" currentRole={role}>
              <OutpatientPharmacyDashboard />
            </ProtectedRoute>
          } />
          <Route path="/lab" element={
            <ProtectedRoute allowedRole="lab" currentRole={role}>
              <LabDashboard />
            </ProtectedRoute>
          } />
          <Route path="/radiology" element={
            <ProtectedRoute allowedRole="radiology" currentRole={role}>
              <RadiologyDashboard />
            </ProtectedRoute>
          } />
          <Route path="/billing" element={
            <ProtectedRoute allowedRole="billing" currentRole={role}>
              <BillingDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute allowedRole="admin" currentRole={role}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute allowedRole="admin" currentRole={role}>
              <AnalyticsDashboard />
            </ProtectedRoute>
          } />
          <Route path="/staff" element={
            <ProtectedRoute allowedRole="admin" currentRole={role}>
              <StaffManagement />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute allowedRole="admin" currentRole={role}>
              <SettingsDashboard />
            </ProtectedRoute>
          } />
          <Route path="/" element={<Navigate to={`/${role === 'admin' ? 'admin' : role}`} replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}
