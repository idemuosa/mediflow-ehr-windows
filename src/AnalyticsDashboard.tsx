import React from 'react';
import { useEHR } from './useEHR';
import { Users, Activity, DollarSign, TrendingUp, Package, FlaskConical } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function AnalyticsDashboard() {
  const { patients, visits, billing, drugInventory, testInventory } = useEHR();

  const totalRevenue = billing.filter(b => b.status === 'paid').reduce((sum, b) => sum + b.total, 0);
  const totalPatients = patients.length;
  const activeVisits = visits.filter(v => v.status !== 'completed' && v.status !== 'discharged').length;
  const lowStockDrugs = drugInventory.filter(d => d.stock < 10).length;

  // Mock data for charts based on real counts
  const visitStats = [
    { name: 'Mon', visits: 4 },
    { name: 'Tue', visits: 7 },
    { name: 'Wed', visits: 5 },
    { name: 'Thu', visits: 9 },
    { name: 'Fri', visits: 12 },
    { name: 'Sat', visits: 3 },
    { name: 'Sun', visits: 2 },
  ];

  const revenueStats = [
    { name: 'Week 1', revenue: totalRevenue * 0.2 },
    { name: 'Week 2', revenue: totalRevenue * 0.3 },
    { name: 'Week 3', revenue: totalRevenue * 0.25 },
    { name: 'Week 4', revenue: totalRevenue * 0.25 },
  ];

  const stats = [
    { label: 'Total Patients', value: totalPatients, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Encounters', value: activeVisits, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Revenue', value: `₦${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Low Stock Items', value: lowStockDrugs, icon: Package, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Hospital Analytics</h2>
        <div className="flex gap-3">
          <a href="/staff" className="bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-900 transition-colors">
            <Users size={18} />
            Manage Staff
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-black text-slate-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-500" />
              Patient Traffic (Weekly)
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={visitStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="visits" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <DollarSign size={18} className="text-emerald-500" />
              Revenue Trends
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-700">
            Recent Financial Transactions
          </div>
          <div className="divide-y divide-slate-100">
            {billing.slice(0, 5).map(bill => {
              const patient = patients.find(p => p.id === bill.patientId);
              return (
                <div key={bill.id} className="p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                      {patient?.name[0]}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800">{patient?.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-slate-800">₦{bill.total.toLocaleString()}</div>
                    <div className={`text-[10px] font-bold uppercase ${bill.status === 'paid' ? 'text-emerald-500' : 'text-orange-500'}`}>
                      {bill.status}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-700">
            Inventory Alerts
          </div>
          <div className="p-4 space-y-4">
            {drugInventory.filter(d => d.stock < 10).map(drug => (
              <div key={drug.id} className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
                <div>
                  <div className="text-sm font-bold text-red-700">{drug.name}</div>
                  <div className="text-[10px] text-red-500 uppercase font-bold">{drug.category}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-red-700">{drug.stock}</div>
                  <div className="text-[10px] text-red-500 uppercase font-bold">Left</div>
                </div>
              </div>
            ))}
            {drugInventory.filter(d => d.stock < 10).length === 0 && (
              <div className="p-8 text-center text-slate-400 italic text-sm">
                All inventory levels are healthy.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
