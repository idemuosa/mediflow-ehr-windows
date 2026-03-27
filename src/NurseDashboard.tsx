import React, { useState, useMemo } from 'react';
import { useEHR } from './useEHR';
import { Visit, Vitals, UserProfile } from './types';
import { 
  Activity, 
  Thermometer, 
  Heart, 
  Scale, 
  Ruler, 
  Wind, 
  History, 
  Clock, 
  User,
  ChevronRight,
  LayoutGrid,
  Bed,
  Stethoscope,
  ClipboardList,
  ArrowRight
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { format, startOfDay } from 'date-fns';

export default function NurseDashboard() {
  const { visits, patients, vitals, users, recordVitals, assignDoctor, admitPatient } = useEHR();
  const [activeTab, setActiveTab] = useState<'outpatient' | 'admission' | 'inpatient'>('outpatient');
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [vitalsForm, setVitalsForm] = useState<Omit<Vitals, 'id' | 'timestamp' | 'visitId' | 'patientId'>>({
    temp: 36.5,
    bp: '120/80',
    pulse: 72,
    rr: 16,
    weight: 0,
    height: 0
  });
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [admissionForm, setAdmissionForm] = useState({ ward: '', bedNumber: '' });

  const doctorsOnDuty = users.filter(u => u.role === 'doctor' && u.onDuty);

  const waitingVisits = visits.filter(v => v.status === 'registered' && v.category === 'outpatient');
  const admissionPending = visits.filter(v => v.status === 'waiting_for_admission');
  const inpatients = visits.filter(v => v.status === 'admitted');

  const patientVitals = useMemo(() => {
    return vitals.filter(v => selectedVisit && v.patientId === selectedVisit.patientId);
  }, [vitals, selectedVisit]);

  const chartData = useMemo(() => {
    return patientVitals.slice().reverse().map(v => {
      const bpParts = v.bp.split('/');
      const systolic = parseInt(bpParts[0]) || 0;
      const diastolic = parseInt(bpParts[1]) || 0;
      return {
        ...v,
        systolic,
        diastolic,
        time: format(v.timestamp, 'HH:mm'),
        fullDate: format(v.timestamp, 'MMM d, HH:mm')
      };
    });
  }, [patientVitals]);

  const ganttData = useMemo(() => {
    if (patientVitals.length === 0) return [];
    const sorted = [...patientVitals].sort((a, b) => a.timestamp - b.timestamp);
    const dayStart = startOfDay(sorted[0].timestamp).getTime();
    
    return sorted.map((v, i) => {
      const minutesSinceStart = Math.floor((v.timestamp - dayStart) / (1000 * 60));
      return {
        name: `Record ${i + 1}`,
        startTime: minutesSinceStart,
        duration: 20,
        temp: v.temp,
        pulse: v.pulse,
        rr: v.rr,
        time: format(v.timestamp, 'HH:mm'),
        fullDate: format(v.timestamp, 'MMM d, HH:mm')
      };
    });
  }, [patientVitals]);

  const handleRecordVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    await recordVitals({
      ...vitalsForm,
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId
    });
    // Stay on selected visit to assign doctor
  };

  const handleAssignDoctor = async () => {
    if (!selectedVisit || !selectedDoctorId) return;
    await assignDoctor(selectedVisit.id, selectedDoctorId);
    setSelectedVisit(null);
    setSelectedDoctorId('');
  };

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    await admitPatient(selectedVisit.id, admissionForm.ward, admissionForm.bedNumber);
    setSelectedVisit(null);
    setAdmissionForm({ ward: '', bedNumber: '' });
  };

  const currentPatient = patients.find(p => selectedVisit && p.id === selectedVisit.patientId);

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans">
      {/* Tab Navigation */}
      <div className="flex border-b border-[#141414] bg-white">
        <button 
          onClick={() => { setActiveTab('outpatient'); setSelectedVisit(null); }}
          className={`px-6 py-4 font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 border-r border-[#141414] ${activeTab === 'outpatient' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#f5f5f5]'}`}
        >
          <Activity size={14} /> Outpatient_Vitals
        </button>
        <button 
          onClick={() => { setActiveTab('admission'); setSelectedVisit(null); }}
          className={`px-6 py-4 font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 border-r border-[#141414] ${activeTab === 'admission' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#f5f5f5]'}`}
        >
          <Bed size={14} /> Admission_Desk
        </button>
        <button 
          onClick={() => { setActiveTab('inpatient'); setSelectedVisit(null); }}
          className={`px-6 py-4 font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 border-r border-[#141414] ${activeTab === 'inpatient' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#f5f5f5]'}`}
        >
          <ClipboardList size={14} /> Inpatient_List
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 border-l border-[#141414]">
        
        {/* Sidebar: Patient Queue */}
        <div className="lg:col-span-1 border-r border-b border-[#141414] bg-white min-h-[calc(100vh-60px)]">
          <div className="p-4 border-b border-[#141414] flex items-center justify-between bg-[#141414] text-[#E4E3E0]">
            <h2 className="font-mono text-[10px] uppercase tracking-widest font-bold">
              {activeTab === 'outpatient' ? 'Queue // Vitals Pending' : activeTab === 'admission' ? 'Queue // Admission Pending' : 'List // Admitted Patients'}
            </h2>
            <span className="font-mono text-[10px]">
              [{activeTab === 'outpatient' ? waitingVisits.length : activeTab === 'admission' ? admissionPending.length : inpatients.length}]
            </span>
          </div>
          
          <div className="divide-y divide-[#141414]">
            {(activeTab === 'outpatient' ? waitingVisits : activeTab === 'admission' ? admissionPending : inpatients).map(visit => {
              const patient = patients.find(p => p.id === visit.patientId);
              const isSelected = selectedVisit?.id === visit.id;
              return (
                <button 
                  key={visit.id}
                  onClick={() => setSelectedVisit(visit)}
                  className={`w-full p-4 text-left transition-all group relative overflow-hidden ${isSelected ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#141414] hover:text-[#E4E3E0]'}`}
                >
                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <div className="font-mono text-[9px] opacity-50 mb-1 italic">PATIENT_ID: {visit.patientId.slice(0, 8)}</div>
                      <div className="font-bold text-base leading-tight uppercase tracking-tight">{patient?.name}</div>
                      <div className="font-mono text-[9px] mt-2 flex items-center gap-2">
                        {visit.ward && <span className="px-1 border border-current opacity-50">WARD: {visit.ward}</span>}
                        <span>{format(visit.createdAt, 'MMM d, HH:mm')}</span>
                      </div>
                    </div>
                    <ChevronRight size={14} className={`transition-transform ${isSelected ? 'rotate-90' : 'group-hover:translate-x-1'}`} />
                  </div>
                </button>
              );
            })}
            {(activeTab === 'outpatient' ? waitingVisits : activeTab === 'admission' ? admissionPending : inpatients).length === 0 && (
              <div className="p-12 text-center font-mono text-xs opacity-40 italic">NO_DATA_IN_QUEUE</div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-0">
          
          {/* Patient Header */}
          {selectedVisit && (
            <div className="md:col-span-2 p-6 border-b border-[#141414] bg-[#f5f5f5] flex justify-between items-end">
              <div>
                <div className="font-serif italic text-[11px] opacity-50 uppercase tracking-widest mb-1">Patient Profile</div>
                <h2 className="font-bold text-3xl uppercase tracking-tighter">{currentPatient?.name}</h2>
                <div className="font-mono text-[10px] mt-2 flex gap-4">
                  <span>DOB: {currentPatient?.dob}</span>
                  <span>GENDER: {currentPatient?.gender.toUpperCase()}</span>
                  <span>BLOOD: {currentPatient?.bloodGroup || 'N/A'}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[10px] opacity-50 uppercase">Visit_ID</div>
                <div className="font-mono text-xs font-bold">{selectedVisit.id.slice(0, 12)}</div>
              </div>
            </div>
          )}
          
          {/* Action Column */}
          <div className="border-r border-b border-[#141414] p-6 bg-white">
            {selectedVisit ? (
              <div className="space-y-8">
                {activeTab === 'outpatient' && (
                  <>
                    <div className="flex items-center justify-between border-b border-[#141414] pb-4">
                      <div className="space-y-1">
                        <div className="font-serif italic text-[11px] opacity-50 uppercase tracking-widest">Active Session</div>
                        <h3 className="font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-2">
                          <Activity size={12} />
                          Input // Vital_Signs
                        </h3>
                      </div>
                    </div>

                    {selectedVisit.status === 'registered' ? (
                      <form onSubmit={handleRecordVitals} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase opacity-50">Temp (°C)</label>
                            <input 
                              required type="number" step="0.1"
                              value={vitalsForm.temp}
                              onChange={e => setVitalsForm({...vitalsForm, temp: parseFloat(e.target.value)})}
                              className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-xl focus:bg-[#141414] focus:text-[#E4E3E0] outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase opacity-50">BP (SYS/DIA)</label>
                            <input 
                              required type="text" placeholder="120/80"
                              value={vitalsForm.bp}
                              onChange={e => setVitalsForm({...vitalsForm, bp: e.target.value})}
                              className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-xl focus:bg-[#141414] focus:text-[#E4E3E0] outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase opacity-50">Pulse (BPM)</label>
                            <input 
                              required type="number"
                              value={vitalsForm.pulse}
                              onChange={e => setVitalsForm({...vitalsForm, pulse: parseInt(e.target.value)})}
                              className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-xl focus:bg-[#141414] focus:text-[#E4E3E0] outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase opacity-50">Resp (RR)</label>
                            <input 
                              required type="number"
                              value={vitalsForm.rr}
                              onChange={e => setVitalsForm({...vitalsForm, rr: parseInt(e.target.value)})}
                              className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-xl focus:bg-[#141414] focus:text-[#E4E3E0] outline-none"
                            />
                          </div>
                        </div>
                        <button type="submit" className="w-full bg-[#141414] text-[#E4E3E0] py-4 font-mono text-sm uppercase tracking-widest font-bold hover:bg-emerald-600 transition-colors">
                          Record_Vitals
                        </button>
                      </form>
                    ) : (
                      <div className="space-y-6">
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded">
                          <p className="font-mono text-[10px] text-emerald-800 uppercase font-bold">Vitals_Recorded_Successfully</p>
                        </div>
                        <div className="space-y-4">
                          <h4 className="font-serif italic text-[11px] opacity-50 uppercase tracking-widest">Assign Doctor on Duty</h4>
                          <select 
                            value={selectedDoctorId}
                            onChange={e => setSelectedDoctorId(e.target.value)}
                            className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-sm outline-none"
                          >
                            <option value="">Select Doctor</option>
                            {doctorsOnDuty.map(doc => (
                              <option key={doc.uid} value={doc.uid}>{doc.name.toUpperCase()}</option>
                            ))}
                          </select>
                          <button 
                            onClick={handleAssignDoctor}
                            disabled={!selectedDoctorId}
                            className="w-full bg-[#141414] text-[#E4E3E0] py-4 font-mono text-sm uppercase tracking-widest font-bold hover:bg-blue-600 disabled:opacity-30 transition-colors flex items-center justify-center gap-2"
                          >
                            <Stethoscope size={16} /> Send_to_Doctor
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'admission' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-[#141414] pb-4">
                      <div className="space-y-1">
                        <div className="font-serif italic text-[11px] opacity-50 uppercase tracking-widest">Admission Process</div>
                        <h3 className="font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-2">
                          <Bed size={12} />
                          Assign // Ward_&_Bed
                        </h3>
                      </div>
                    </div>

                    <form onSubmit={handleAdmit} className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="font-mono text-[9px] uppercase opacity-50">Ward Name</label>
                          <input 
                            required type="text" placeholder="e.g. Male Surgical"
                            value={admissionForm.ward}
                            onChange={e => setAdmissionForm({...admissionForm, ward: e.target.value})}
                            className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-lg outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-mono text-[9px] uppercase opacity-50">Bed Number</label>
                          <input 
                            required type="text" placeholder="e.g. B-12"
                            value={admissionForm.bedNumber}
                            onChange={e => setAdmissionForm({...admissionForm, bedNumber: e.target.value})}
                            className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-lg outline-none"
                          />
                        </div>
                      </div>
                      <button type="submit" className="w-full bg-[#141414] text-[#E4E3E0] py-4 font-mono text-sm uppercase tracking-widest font-bold hover:bg-blue-600 transition-colors">
                        Confirm_Admission
                      </button>
                    </form>
                  </div>
                )}

                {activeTab === 'inpatient' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-[#141414] pb-4">
                      <div className="space-y-1">
                        <div className="font-serif italic text-[11px] opacity-50 uppercase tracking-widest">Inpatient Details</div>
                        <h3 className="font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-2">
                          <ClipboardList size={12} />
                          Management // Monitoring
                        </h3>
                      </div>
                    </div>

                    <div className="p-4 bg-[#f5f5f5] border border-[#141414] space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="font-mono text-[8px] uppercase opacity-50">Ward</div>
                          <div className="font-bold text-lg uppercase">{selectedVisit.ward}</div>
                        </div>
                        <div>
                          <div className="font-mono text-[8px] uppercase opacity-50">Bed</div>
                          <div className="font-bold text-lg uppercase">{selectedVisit.bedNumber}</div>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-[#141414]">
                        <div className="font-mono text-[8px] uppercase opacity-50 mb-2">Clinical Status</div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span className="font-mono text-[10px] font-bold uppercase">Stable // Monitoring</span>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => { setActiveTab('outpatient'); setSelectedVisit(selectedVisit); }}
                      className="w-full border border-[#141414] py-3 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors flex items-center justify-center gap-2"
                    >
                      <Activity size={14} /> Update_Vitals
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
                <LayoutGrid size={48} strokeWidth={1} />
                <p className="font-mono text-xs uppercase tracking-widest">Select_Patient_to_Begin</p>
              </div>
            )}
          </div>

          {/* Data Visualization Column */}
          <div className="border-b border-[#141414] flex flex-col">
            <div className="flex-1 p-6 border-b border-[#141414] bg-white">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                  <History size={14} />
                  Trend // Analytics
                </h3>
              </div>
              
              <div className="h-64 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="0" stroke="#eee" vertical={false} />
                      <XAxis dataKey="time" stroke="#141414" fontSize={10} fontFamily="monospace" tickLine={false} axisLine={false} />
                      <YAxis stroke="#141414" fontSize={10} fontFamily="monospace" tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0', fontFamily: 'monospace', fontSize: '10px' }} />
                      <Line type="stepAfter" dataKey="temp" stroke="#f97316" strokeWidth={2} dot={{ r: 3, fill: '#f97316' }} name="TEMP" />
                      <Line type="stepAfter" dataKey="pulse" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} name="PULSE" />
                      <Line type="stepAfter" dataKey="systolic" stroke="#ef4444" strokeWidth={2} dot={{ r: 3, fill: '#ef4444' }} name="BP_SYS" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center font-mono text-[10px] opacity-30 italic">NO_TREND_DATA</div>
                )}
              </div>
            </div>

            <div className="flex-1 p-6 bg-white">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-2">
                  <Clock size={12} />
                  Timeline // Gantt_View
                </h3>
              </div>
              
              <div className="h-48 w-full">
                {ganttData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ganttData} layout="vertical" barSize={12}>
                      <XAxis type="number" domain={[0, 1440]} hide />
                      <YAxis type="category" dataKey="time" stroke="#141414" fontSize={9} fontFamily="monospace" tickLine={false} axisLine={false} width={40} />
                      <Tooltip cursor={{ fill: '#f5f5f5' }} contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0', fontFamily: 'monospace', fontSize: '9px' }} />
                      <Bar dataKey="startTime" stackId="a" fill="transparent" />
                      <Bar dataKey="duration" stackId="a" radius={[2, 2, 2, 2]}>
                        {ganttData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.temp > 37.5 ? '#ef4444' : '#141414'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center font-mono text-[10px] opacity-30 italic">NO_TIMELINE_DATA</div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
