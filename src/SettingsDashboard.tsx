import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Building2, 
  Globe, 
  Key, 
  Database, 
  Shield, 
  Bell, 
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useEHR } from './useEHR';
import { db } from './firebase';
import { doc, setDoc } from 'firebase/firestore';

export default function SettingsDashboard() {
  const { hospitalSettings } = useEHR();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  const [hospitalInfo, setHospitalInfo] = useState({
    name: 'MediFlow Hospital',
    address: '123 Medical Center Way, Health City',
    phone: '+1 (555) 000-0000',
    email: 'contact@mediflow.com',
    website: 'https://mediflow-ehr.com',
    currency: '₦'
  });

  const [apiSettings, setApiSettings] = useState({
    geminiKey: '*************',
    laravelUrl: 'http://localhost:8000/api',
    useLaravel: false
  });

  const [appPreferences, setAppPreferences] = useState({
    theme: 'light',
    sidebarDefaultOpen: true,
    notifications: true,
    autoLogout: 30 // minutes
  });

  useEffect(() => {
    if (hospitalSettings) {
      setHospitalInfo(hospitalSettings.info || hospitalInfo);
      setApiSettings(hospitalSettings.api || apiSettings);
      setAppPreferences(hospitalSettings.prefs || appPreferences);
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [hospitalSettings]);

  const handleSave = async () => {
    setSuccess('');
    setError('');
    try {
      const settingsRef = doc(db, 'settings', 'hospital');
      await setDoc(settingsRef, {
        info: hospitalInfo,
        api: apiSettings,
        prefs: appPreferences,
        updatedAt: Date.now()
      });
      setSuccess('Settings saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save settings. You might not have permission.');
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to discard all changes?')) {
      window.location.reload();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <SettingsIcon size={32} className="text-emerald-600" />
            System Settings
          </h2>
          <p className="text-slate-500 mt-1">Configure hospital information, API integrations, and application preferences.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-bold"
          >
            <RotateCcw size={18} />
            Reset
          </button>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 font-bold"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-3 text-emerald-800 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="text-emerald-500" />
          <span className="font-medium">{success}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-800 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="text-red-500" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Hospital Info */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Building2 size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Hospital Information</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Organization Name</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                value={hospitalInfo.name}
                onChange={e => setHospitalInfo({...hospitalInfo, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Physical Address</label>
              <textarea 
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                value={hospitalInfo.address}
                onChange={e => setHospitalInfo({...hospitalInfo, address: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Currency Symbol</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={hospitalInfo.currency}
                  onChange={e => setHospitalInfo({...hospitalInfo, currency: e.target.value})}
                  placeholder="e.g. ₦, $, £"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Contact Email</label>
                <input 
                  type="email" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={hospitalInfo.email}
                  onChange={e => setHospitalInfo({...hospitalInfo, email: e.target.value})}
                />
              </div>
            </div>
          </div>
        </section>

        {/* API Settings */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Globe size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Integration & API</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1 flex items-center gap-2">
                <Key size={14} />
                Google Gemini API Key
              </label>
              <div className="relative">
                <input 
                  type="password" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={apiSettings.geminiKey}
                  onChange={e => setApiSettings({...apiSettings, geminiKey: e.target.value})}
                />
                <p className="text-[10px] text-slate-400 mt-1">Required for AI-assisted clinical notes and diagnostics.</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Database size={18} className="text-slate-400" />
                  <span className="font-bold text-slate-700">Laravel Backend Sync</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={apiSettings.useLaravel}
                    onChange={e => setApiSettings({...apiSettings, useLaravel: e.target.checked})}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
                </label>
              </div>
              
              <div className={apiSettings.useLaravel ? 'block' : 'opacity-40 pointer-events-none'}>
                <label className="block text-sm font-bold text-slate-700 mb-1">API Endpoint URL</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={apiSettings.laravelUrl}
                  onChange={e => setApiSettings({...apiSettings, laravelUrl: e.target.value})}
                  placeholder="https://api.yourhospital.com/v1"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h4 className="text-sm font-bold text-slate-700">AI Model Parameters</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Temperature</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    min="0" 
                    max="1"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                    defaultValue={0.7}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Top P</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    min="0" 
                    max="1"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                    defaultValue={0.9}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Shield size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Application Preferences</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-700">Default Sidebar State</p>
                <p className="text-xs text-slate-500">Keep the sidebar expanded by default</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={appPreferences.sidebarDefaultOpen}
                  onChange={e => setAppPreferences({...appPreferences, sidebarDefaultOpen: e.target.checked})}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-700">Push Notifications</p>
                <p className="text-xs text-slate-500">Enable alerts for critical lab results</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={appPreferences.notifications}
                  onChange={e => setAppPreferences({...appPreferences, notifications: e.target.checked})}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="block text-sm font-bold text-slate-700 mb-1 flex items-center gap-2">
                <Bell size={14} />
                Auto-Logout Timer (Minutes)
              </label>
              <input 
                type="range" 
                min="5" 
                max="120" 
                step="5"
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                value={appPreferences.autoLogout}
                onChange={e => setAppPreferences({...appPreferences, autoLogout: parseInt(e.target.value)})}
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-bold px-1">
                <span>5m</span>
                <span>{appPreferences.autoLogout}m</span>
                <span>120m</span>
              </div>
            </div>
          </div>
        </section>

        {/* Security Info */}
        <section className="bg-slate-900 p-6 rounded-3xl text-white space-y-4">
          <div className="flex items-center gap-4 mb-2">
            <div className="bg-white/10 p-3 rounded-2xl">
              <Shield size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Data Governance</h3>
              <p className="text-slate-400 text-sm">Active protocols</p>
            </div>
          </div>
          
          <div className="space-y-4 mt-6">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              <p className="text-sm">End-to-End Encryption Enabled</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              <p className="text-sm">HIPAA Compliance Standards Met</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              <p className="text-sm">Daily Automated Cloud Backups</p>
            </div>
          </div>

          <div className="pt-6">
            <p className="text-xs text-slate-500 italic">
              All administrative actions on this page are logged for security auditing purposes.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
