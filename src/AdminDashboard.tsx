import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Stethoscope, 
  Activity, 
  Receipt, 
  Pill, 
  FlaskConical, 
  Bed, 
  Calendar, 
  BarChart3, 
  Package,
  LayoutDashboard,
  ShieldCheck
} from 'lucide-react';

export default function AdminDashboard() {
  const departments = [
    { name: 'Medical Records', path: '/records', icon: Users, color: 'bg-blue-500', description: 'Patient registration and records management' },
    { name: 'Nursing (General)', path: '/nurse', icon: Activity, color: 'bg-emerald-500', description: 'Vitals, triage, and patient care' },
    { name: 'Inpatient Care', path: '/inpatient', icon: Bed, color: 'bg-indigo-500', description: 'Ward and bed management' },
    { name: 'Outpatient Care', path: '/outpatient', icon: Calendar, color: 'bg-cyan-500', description: 'Outpatient department management' },
    { name: 'Consultation', path: '/doctor', icon: Stethoscope, color: 'bg-rose-500', description: 'Doctor consultations and prescriptions' },
    { name: 'Pharmacy', path: '/pharmacy', icon: Pill, color: 'bg-teal-500', description: 'Medication dispensing and pharmacy' },
    { name: 'Outpatient Pharmacy', path: '/outpatient-pharmacy', icon: Pill, color: 'bg-emerald-600', description: 'OPD specific pharmacy' },
    { name: 'Inventory', path: '/inventory', icon: Package, color: 'bg-amber-500', description: 'Drug and supply inventory' },
    { name: 'Laboratory', path: '/lab', icon: FlaskConical, color: 'bg-purple-500', description: 'Lab tests and results' },
    { name: 'Radiology', path: '/radiology', icon: LayoutDashboard, color: 'bg-violet-500', description: 'Imaging and radiology reports' },
    { name: 'Billing & Finance', path: '/billing', icon: Receipt, color: 'bg-orange-500', description: 'Invoicing and payment processing' },
    { name: 'Staff Management', path: '/staff', icon: ShieldCheck, color: 'bg-slate-700', description: 'Manage hospital staff and roles' },
    { name: 'Analytics', path: '/analytics', icon: BarChart3, color: 'bg-slate-900', description: 'Hospital performance and statistics' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-slate-800">Hospital Administrator Command Center</h2>
        <p className="text-slate-500">Overview and access to all hospital departments and systems.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {departments.map((dept) => (
          <Link 
            key={dept.path} 
            to={dept.path}
            className="group bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:border-emerald-200 transition-all"
          >
            <div className={`w-12 h-12 ${dept.color} rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
              <dept.icon size={24} />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">{dept.name}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{dept.description}</p>
          </Link>
        ))}
      </div>

      <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl flex items-center gap-6">
        <div className="bg-emerald-500 p-4 rounded-xl text-white">
          <ShieldCheck size={32} />
        </div>
        <div>
          <h4 className="font-bold text-emerald-900 text-lg">Administrative Access Active</h4>
          <p className="text-emerald-700">You have full access to all departments. Changes made here affect the entire hospital system.</p>
        </div>
      </div>
    </div>
  );
}
