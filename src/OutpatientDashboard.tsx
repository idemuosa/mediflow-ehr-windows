import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { Visit, Vitals, Prescription } from './types';
import { 
  Activity, 
  Thermometer, 
  Heart, 
  Wind, 
  Calendar, 
  Pill, 
  Plus, 
  Clock, 
  User,
  ChevronRight,
  LayoutGrid,
  Send
} from 'lucide-react';
import { format } from 'date-fns';

export default function OutpatientDashboard() {
  const { visits, patients, recordVitals, addPrescription, scheduleAppointment } = useEHR();
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [vitalsForm, setVitalsForm] = useState<Omit<Vitals, 'id' | 'timestamp' | 'visitId' | 'patientId'>>({
    temp: 36.5,
    bp: '120/80',
    pulse: 72,
    rr: 16,
    weight: 0,
    height: 0
  });
  const [prescriptionForm, setPrescriptionForm] = useState({
    medication: '',
    dosage: '',
    frequency: '',
    duration: ''
  });
  const [appointmentDate, setAppointmentDate] = useState('');

  const outpatients = visits.filter(v => v.category === 'outpatient' && v.status !== 'discharged');

  const handleRecordVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    await recordVitals({
      ...vitalsForm,
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId
    });
  };

  const handleAddPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    await addPrescription({
      ...prescriptionForm,
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId
    });
    setPrescriptionForm({ medication: '', dosage: '', frequency: '', duration: '' });
  };

  const handleScheduleAppointment = async () => {
    if (!selectedVisit || !appointmentDate) return;
    await scheduleAppointment(selectedVisit.id, new Date(appointmentDate).getTime());
    alert('Next appointment scheduled successfully.');
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 border-l border-t border-[#141414]">
        
        {/* Sidebar: Outpatient Queue */}
        <div className="lg:col-span-1 border-r border-b border-[#141414] bg-white">
          <div className="p-4 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
            <h2 className="font-mono text-[10px] uppercase tracking-widest font-bold">Outpatient // Active_Visits</h2>
            <span className="font-mono text-[10px]">[{outpatients.length}]</span>
          </div>
          <div className="divide-y divide-[#141414] overflow-y-auto max-h-[calc(100vh-60px)]">
            {outpatients.map(visit => {
              const patient = patients.find(p => p.id === visit.patientId);
              const isSelected = selectedVisit?.id === visit.id;
              return (
                <button 
                  key={visit.id}
                  onClick={() => setSelectedVisit(visit)}
                  className={`w-full p-4 text-left transition-all group relative ${isSelected ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#f5f5f5]'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-sm uppercase tracking-tight">{patient?.name}</div>
                      <div className="font-mono text-[9px] mt-1 opacity-60">STATUS: {visit.status.toUpperCase()}</div>
                    </div>
                    <ChevronRight size={14} className={`transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 bg-white border-r border-b border-[#141414]">
          {selectedVisit ? (
            <div className="h-full flex flex-col">
              {/* Patient Header */}
              <div className="p-8 border-b border-[#141414] bg-[#f5f5f5] flex justify-between items-end">
                <div>
                  <div className="font-serif italic text-[11px] opacity-50 uppercase tracking-widest mb-1">Outpatient Session</div>
                  <h2 className="font-bold text-4xl uppercase tracking-tighter">
                    {patients.find(p => p.id === selectedVisit.patientId)?.name}
                  </h2>
                  <div className="font-mono text-[10px] mt-3 flex gap-6">
                    <span className="flex items-center gap-1 opacity-60"><User size={12} /> {patients.find(p => p.id === selectedVisit.patientId)?.gender.toUpperCase()}</span>
                    <span className="flex items-center gap-1 opacity-60"><Calendar size={12} /> DOB: {patients.find(p => p.id === selectedVisit.patientId)?.dob}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-0 flex-1">
                {/* Vitals Form */}
                <div className="p-8 border-r border-[#141414]">
                  <h3 className="font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-2 mb-6">
                    <Activity size={14} />
                    Clinical // Vitals_Entry
                  </h3>
                  <form onSubmit={handleRecordVitals} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-mono text-[9px] uppercase opacity-50">Temp (°C)</label>
                        <input 
                          type="number" step="0.1"
                          value={vitalsForm.temp}
                          onChange={e => setVitalsForm({...vitalsForm, temp: parseFloat(e.target.value)})}
                          className="w-full bg-[#f5f5f5] border border-[#141414] p-2 font-mono text-sm outline-none focus:bg-[#141414] focus:text-[#E4E3E0]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-mono text-[9px] uppercase opacity-50">BP (SYS/DIA)</label>
                        <input 
                          type="text"
                          value={vitalsForm.bp}
                          onChange={e => setVitalsForm({...vitalsForm, bp: e.target.value})}
                          className="w-full bg-[#f5f5f5] border border-[#141414] p-2 font-mono text-sm outline-none focus:bg-[#141414] focus:text-[#E4E3E0]"
                        />
                      </div>
                    </div>
                    <button type="submit" className="w-full border border-[#141414] py-2 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-[#141414] hover:text-[#E4E3E0]">
                      Save_Vitals
                    </button>
                  </form>

                  <div className="mt-12">
                    <h3 className="font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-2 mb-4">
                      <Clock size={14} />
                      Scheduling // Next_Appointment
                    </h3>
                    <div className="flex gap-2">
                      <input 
                        type="datetime-local"
                        value={appointmentDate}
                        onChange={e => setAppointmentDate(e.target.value)}
                        className="flex-1 bg-[#f5f5f5] border border-[#141414] p-2 font-mono text-xs outline-none"
                      />
                      <button 
                        onClick={handleScheduleAppointment}
                        className="bg-[#141414] text-[#E4E3E0] px-4 py-2 font-mono text-[10px] uppercase tracking-widest font-bold"
                      >
                        Schedule
                      </button>
                    </div>
                    {selectedVisit.nextAppointment && (
                      <div className="mt-2 font-mono text-[9px] opacity-50 italic">
                        CURRENT_APPOINTMENT: {format(selectedVisit.nextAppointment, 'yyyy-MM-dd HH:mm')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Prescription Section */}
                <div className="p-8 bg-[#fcfcfc]">
                  <h3 className="font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-2 mb-6">
                    <Pill size={14} />
                    Pharmacy // Prescriptions
                  </h3>
                  <form onSubmit={handleAddPrescription} className="space-y-4 mb-8">
                    <input 
                      required
                      placeholder="Medication Name"
                      value={prescriptionForm.medication}
                      onChange={e => setPrescriptionForm({...prescriptionForm, medication: e.target.value})}
                      className="w-full bg-white border border-[#141414] p-2 font-mono text-xs outline-none"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input 
                        placeholder="Dosage"
                        value={prescriptionForm.dosage}
                        onChange={e => setPrescriptionForm({...prescriptionForm, dosage: e.target.value})}
                        className="bg-white border border-[#141414] p-2 font-mono text-[10px] outline-none"
                      />
                      <input 
                        placeholder="Freq"
                        value={prescriptionForm.frequency}
                        onChange={e => setPrescriptionForm({...prescriptionForm, frequency: e.target.value})}
                        className="bg-white border border-[#141414] p-2 font-mono text-[10px] outline-none"
                      />
                      <input 
                        placeholder="Dur"
                        value={prescriptionForm.duration}
                        onChange={e => setPrescriptionForm({...prescriptionForm, duration: e.target.value})}
                        className="bg-white border border-[#141414] p-2 font-mono text-[10px] outline-none"
                      />
                    </div>
                    <button type="submit" className="w-full bg-[#141414] text-[#E4E3E0] py-2 font-mono text-[10px] uppercase tracking-widest font-bold flex items-center justify-center gap-2">
                      <Plus size={12} /> Add_to_Prescription_List
                    </button>
                  </form>

                  <div className="p-4 border border-[#141414] bg-white">
                    <div className="flex items-center justify-between mb-4">
                      <div className="font-mono text-[10px] font-bold uppercase">Prescription_Queue</div>
                      <Send size={12} className="opacity-30" />
                    </div>
                    <div className="space-y-2">
                      <p className="font-mono text-[9px] opacity-40 italic">
                        * Prescriptions added here are automatically sent to the Outpatient Pharmacy.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-20 p-20">
              <LayoutGrid size={64} strokeWidth={1} />
              <div className="mt-4 font-mono text-xs uppercase tracking-[0.2em]">Select_Outpatient_Record_to_Manage</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
