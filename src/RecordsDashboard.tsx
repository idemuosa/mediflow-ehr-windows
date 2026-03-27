import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { Patient } from './types';
import { User, Plus, Search, FileText, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function RecordsDashboard() {
  const { patients, visits, registerPatient, startVisit } = useEHR();
  const [searchTerm, setSearchTerm] = useState('');
  const [showRegForm, setShowRegForm] = useState(false);
  const navigate = useNavigate();
  const [newPatient, setNewPatient] = useState<Omit<Patient, 'id' | 'createdAt'>>({
    name: '',
    dob: '',
    gender: 'male',
    nhisNumber: '',
    phone: '',
    address: '',
    bloodGroup: '',
    allergies: [],
    chronicConditions: []
  });

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.nhisNumber?.includes(searchTerm)
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    await registerPatient(newPatient);
    setShowRegForm(false);
    setNewPatient({ name: '', dob: '', gender: 'male', nhisNumber: '', phone: '', address: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Medical Records & Registration</h2>
        <button 
          onClick={() => setShowRegForm(!showRegForm)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus size={20} />
          New Patient
        </button>
      </div>

      {showRegForm && (
        <form onSubmit={handleRegister} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <h3 className="text-lg font-semibold mb-4">Patient Registration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600">Full Name</label>
              <input 
                required
                type="text" 
                value={newPatient.name}
                onChange={e => setNewPatient({...newPatient, name: e.target.value})}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600">Date of Birth</label>
              <input 
                required
                type="date" 
                value={newPatient.dob}
                onChange={e => setNewPatient({...newPatient, dob: e.target.value})}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600">Gender</label>
              <select 
                value={newPatient.gender}
                onChange={e => setNewPatient({...newPatient, gender: e.target.value as any})}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600">NHIS Number</label>
              <input 
                type="text" 
                value={newPatient.nhisNumber}
                onChange={e => setNewPatient({...newPatient, nhisNumber: e.target.value})}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600">Phone</label>
              <input 
                type="tel" 
                value={newPatient.phone}
                onChange={e => setNewPatient({...newPatient, phone: e.target.value})}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600">Address</label>
              <input 
                type="text" 
                value={newPatient.address}
                onChange={e => setNewPatient({...newPatient, address: e.target.value})}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600">Blood Group</label>
              <select 
                value={newPatient.bloodGroup}
                onChange={e => setNewPatient({...newPatient, bloodGroup: e.target.value})}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" onClick={() => setShowRegForm(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">Register Patient</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-bottom border-slate-100 bg-slate-50 flex items-center gap-3">
          <Search size={20} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search patients by name or NHIS number..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-slate-700"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-3 font-medium">Patient Name</th>
                <th className="px-6 py-3 font-medium">DOB / Age</th>
                <th className="px-6 py-3 font-medium">NHIS</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.map(patient => {
                const activeVisit = visits.find(v => v.patientId === patient.id && !['completed', 'discharged'].includes(v.status));
                
                return (
                  <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                          {patient.name[0]}
                        </div>
                        <div>
                          <div className="font-medium text-slate-800">{patient.name}</div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase">{patient.bloodGroup || 'No Blood Group'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {patient.dob}
                    </td>
                    <td className="px-6 py-4">
                      {patient.nhisNumber ? (
                        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                          {patient.nhisNumber}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-xs">No NHIS</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {activeVisit ? (
                        <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest">
                          {activeVisit.status.replace(/_/g, ' ')}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-xs">No Active Visit</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {!activeVisit ? (
                          <>
                            <button 
                              onClick={() => startVisit(patient.id, 'consultation', 'outpatient')}
                              className="text-emerald-600 hover:text-emerald-800 font-medium text-xs flex items-center gap-1 border border-emerald-100 px-2 py-1 rounded hover:bg-emerald-50"
                            >
                              <FileText size={14} />
                              Outpatient
                            </button>
                            <button 
                              onClick={() => startVisit(patient.id, 'emergency', 'inpatient')}
                              className="text-blue-600 hover:text-blue-800 font-medium text-xs flex items-center gap-1 border border-blue-100 px-2 py-1 rounded hover:bg-blue-50"
                            >
                              <Plus size={14} />
                              Inpatient
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => navigate('/nurse')}
                            className="text-slate-600 hover:text-slate-800 font-medium text-xs flex items-center gap-1 border border-slate-200 px-2 py-1 rounded hover:bg-slate-50"
                          >
                            <ArrowRight size={14} />
                            View in Nurse Dashboard
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                    No patients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
