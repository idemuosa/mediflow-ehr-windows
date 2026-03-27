import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { Visit, Patient } from './types';
import { 
  Bed, 
  MoveHorizontal, 
  LogOut, 
  User, 
  Activity, 
  Calendar,
  Search,
  ChevronRight,
  Info
} from 'lucide-react';
import { format } from 'date-fns';

export default function InpatientDashboard() {
  const { visits, patients, transferWard, dischargePatient } = useEHR();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [transferForm, setTransferForm] = useState({ ward: '', bed: '' });

  const inpatients = visits.filter(v => v.category === 'inpatient' && v.status !== 'discharged');
  
  const filteredInpatients = inpatients.filter(v => {
    const patient = patients.find(p => p.id === v.patientId);
    return patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           v.bedNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           v.ward?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    await transferWard(selectedVisit.id, transferForm.ward, transferForm.bed);
    setSelectedVisit(null);
    setTransferForm({ ward: '', bed: '' });
  };

  const handleDischarge = async (visitId: string) => {
    if (window.confirm('Are you sure you want to discharge this patient?')) {
      await dischargePatient(visitId);
      if (selectedVisit?.id === visitId) setSelectedVisit(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 border-l border-t border-[#141414]">
        
        {/* Sidebar: Inpatient List */}
        <div className="lg:col-span-1 border-r border-b border-[#141414] bg-white">
          <div className="p-4 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
            <h2 className="font-mono text-[10px] uppercase tracking-widest font-bold">Inpatient // Active_Admissions</h2>
            <span className="font-mono text-[10px]">[{inpatients.length}]</span>
          </div>
          
          <div className="p-4 border-b border-[#141414]">
            <div className="relative">
              <input 
                type="text"
                placeholder="Search by Name, Ward, Bed..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-[#f5f5f5] border border-[#141414] p-2 pl-8 font-mono text-[10px] outline-none"
              />
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 opacity-30" />
            </div>
          </div>

          <div className="divide-y divide-[#141414] overflow-y-auto max-h-[calc(100vh-160px)]">
            {filteredInpatients.map(visit => {
              const patient = patients.find(p => p.id === visit.patientId);
              const isSelected = selectedVisit?.id === visit.id;
              return (
                <button 
                  key={visit.id}
                  onClick={() => {
                    setSelectedVisit(visit);
                    setTransferForm({ ward: visit.ward || '', bed: visit.bedNumber || '' });
                  }}
                  className={`w-full p-4 text-left transition-all group relative ${isSelected ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#f5f5f5]'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-sm uppercase tracking-tight">{patient?.name}</div>
                      <div className="font-mono text-[9px] mt-1 flex items-center gap-2 opacity-60">
                        <span className="flex items-center gap-1"><Bed size={10} /> {visit.ward} // {visit.bedNumber}</span>
                      </div>
                    </div>
                    <ChevronRight size={14} className={`transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                  </div>
                </button>
              );
            })}
            {filteredInpatients.length === 0 && (
              <div className="p-8 text-center font-mono text-[10px] opacity-30 italic">NO_ADMISSIONS_FOUND</div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 bg-white border-r border-b border-[#141414]">
          {selectedVisit ? (
            <div className="h-full flex flex-col">
              {/* Patient Header */}
              <div className="p-8 border-b border-[#141414] bg-[#f5f5f5] flex justify-between items-end">
                <div>
                  <div className="font-serif italic text-[11px] opacity-50 uppercase tracking-widest mb-1">Inpatient Profile</div>
                  <h2 className="font-bold text-4xl uppercase tracking-tighter">
                    {patients.find(p => p.id === selectedVisit.patientId)?.name}
                  </h2>
                  <div className="font-mono text-[10px] mt-3 flex gap-6">
                    <span className="flex items-center gap-1 opacity-60"><User size={12} /> {patients.find(p => p.id === selectedVisit.patientId)?.gender.toUpperCase()}</span>
                    <span className="flex items-center gap-1 opacity-60"><Calendar size={12} /> DOB: {patients.find(p => p.id === selectedVisit.patientId)?.dob}</span>
                    <span className="flex items-center gap-1 font-bold text-emerald-600"><Bed size={12} /> WARD: {selectedVisit.ward} // BED: {selectedVisit.bedNumber}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleDischarge(selectedVisit.id)}
                    className="bg-[#ef4444] text-white px-6 py-3 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-red-700 transition-colors flex items-center gap-2"
                  >
                    <LogOut size={14} /> Discharge_Patient
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-0 flex-1">
                {/* Ward Transfer Section */}
                <div className="p-8 border-r border-[#141414]">
                  <div className="mb-8">
                    <h3 className="font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-2 mb-4">
                      <MoveHorizontal size={14} />
                      Operation // Ward_Transfer
                    </h3>
                    <form onSubmit={handleTransfer} className="space-y-4">
                      <div className="space-y-1">
                        <label className="font-mono text-[9px] uppercase opacity-50">Target Ward</label>
                        <input 
                          required
                          type="text"
                          value={transferForm.ward}
                          onChange={e => setTransferForm({...transferForm, ward: e.target.value})}
                          placeholder="e.g. Male Surgical"
                          className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-sm outline-none focus:bg-[#141414] focus:text-[#E4E3E0] transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-mono text-[9px] uppercase opacity-50">Bed Number</label>
                        <input 
                          required
                          type="text"
                          value={transferForm.bed}
                          onChange={e => setTransferForm({...transferForm, bed: e.target.value})}
                          placeholder="e.g. B-12"
                          className="w-full bg-[#f5f5f5] border border-[#141414] p-3 font-mono text-sm outline-none focus:bg-[#141414] focus:text-[#E4E3E0] transition-colors"
                        />
                      </div>
                      <button 
                        type="submit"
                        className="w-full border border-[#141414] py-3 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
                      >
                        Execute_Transfer
                      </button>
                    </form>
                  </div>

                  <div className="p-4 border border-dashed border-[#141414] bg-[#fcfcfc]">
                    <div className="flex items-start gap-3">
                      <Info size={14} className="mt-0.5 opacity-40" />
                      <div className="font-mono text-[9px] leading-relaxed opacity-60">
                        WARD_TRANSFER_LOG: <br />
                        - Current: {selectedVisit.ward} // {selectedVisit.bedNumber} <br />
                        - Status: ADMITTED <br />
                        - Admission Date: {format(selectedVisit.createdAt, 'yyyy-MM-dd HH:mm')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clinical Summary / Vitals Quick View */}
                <div className="p-8 bg-[#fcfcfc]">
                  <h3 className="font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-2 mb-6">
                    <Activity size={14} />
                    Clinical // Quick_Summary
                  </h3>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 border border-[#141414] bg-white">
                        <div className="font-mono text-[9px] opacity-40 uppercase mb-1">Admission Type</div>
                        <div className="font-bold text-sm uppercase">{selectedVisit.type}</div>
                      </div>
                      <div className="p-4 border border-[#141414] bg-white">
                        <div className="font-mono text-[9px] opacity-40 uppercase mb-1">Days Admitted</div>
                        <div className="font-bold text-sm uppercase">
                          {Math.floor((Date.now() - selectedVisit.createdAt) / (1000 * 60 * 60 * 24))} DAYS
                        </div>
                      </div>
                    </div>

                    <div className="border border-[#141414] bg-white overflow-hidden">
                      <div className="p-2 bg-[#141414] text-[#E4E3E0] font-mono text-[9px] uppercase tracking-widest">Recent_Notes</div>
                      <div className="p-4 font-mono text-[10px] leading-relaxed opacity-60 italic">
                        No recent clinical notes found for this admission session.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-20 p-20">
              <Bed size={64} strokeWidth={1} />
              <div className="mt-4 font-mono text-xs uppercase tracking-[0.2em]">Select_Inpatient_Record_to_Manage</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
