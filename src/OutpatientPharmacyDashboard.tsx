import React from 'react';
import { useEHR } from './useEHR';
import { Pill, CheckCircle, Clock, User, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export default function OutpatientPharmacyDashboard() {
  const { prescriptions, patients, dispensePrescription, visits } = useEHR();

  const outpatientPrescriptions = prescriptions.filter(p => {
    const visit = visits.find(v => v.id === p.visitId);
    return visit?.category === 'outpatient';
  });

  const pendingPrescriptions = outpatientPrescriptions.filter(p => p.status === 'pending');
  const dispensedPrescriptions = outpatientPrescriptions.filter(p => p.status === 'dispensed');

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="flex justify-between items-end border-b border-[#141414] pb-8">
          <div>
            <div className="font-serif italic text-sm opacity-50 uppercase tracking-widest mb-2">Departmental View</div>
            <h1 className="text-6xl font-bold uppercase tracking-tighter leading-none">Outpatient // Pharmacy</h1>
          </div>
          <div className="text-right font-mono text-xs space-y-1">
            <div className="opacity-50 uppercase">Active_Queue</div>
            <div className="font-bold text-2xl">[{pendingPrescriptions.length}]</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Pending Queue */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-[#141414] pb-4">
              <Clock size={18} className="opacity-40" />
              <h2 className="font-mono text-xs uppercase tracking-widest font-bold">Pending_Dispensation</h2>
            </div>
            
            <div className="space-y-4">
              {pendingPrescriptions.map(pres => {
                const patient = patients.find(p => p.id === pres.patientId);
                return (
                  <div key={pres.id} className="bg-white border border-[#141414] p-6 flex justify-between items-center group hover:bg-[#141414] hover:text-[#E4E3E0] transition-all">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User size={14} className="opacity-30" />
                        <span className="font-bold text-lg uppercase tracking-tight">{patient?.name}</span>
                      </div>
                      <div className="font-mono text-[11px] opacity-60 flex gap-4">
                        <span>MED: {pres.medication.toUpperCase()}</span>
                        <span>DOS: {pres.dosage}</span>
                      </div>
                      <div className="font-mono text-[9px] opacity-40 italic">
                        REQ_TIME: {format(pres.timestamp, 'HH:mm:ss')} // VISIT_ID: {pres.visitId.slice(0, 8)}
                      </div>
                    </div>
                    <button 
                      onClick={() => dispensePrescription(pres.id)}
                      className="bg-[#141414] text-[#E4E3E0] px-6 py-3 font-mono text-[10px] uppercase tracking-widest font-bold border border-transparent group-hover:bg-[#E4E3E0] group-hover:text-[#141414] transition-all flex items-center gap-2"
                    >
                      <CheckCircle size={14} /> Dispense_Med
                    </button>
                  </div>
                );
              })}
              {pendingPrescriptions.length === 0 && (
                <div className="p-20 text-center border border-dashed border-[#141414] opacity-20 font-mono text-xs uppercase tracking-widest">
                  Queue_Empty // No_Pending_Requests
                </div>
              )}
            </div>
          </div>

          {/* History Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-[#141414] pb-4">
              <CheckCircle size={18} className="opacity-40" />
              <h2 className="font-mono text-xs uppercase tracking-widest font-bold">Recently_Dispensed</h2>
            </div>

            <div className="bg-white border border-[#141414] divide-y divide-[#141414]">
              {dispensedPrescriptions.slice(0, 10).map(pres => {
                const patient = patients.find(p => p.id === pres.patientId);
                return (
                  <div key={pres.id} className="p-4 flex justify-between items-center opacity-60">
                    <div className="space-y-1">
                      <div className="font-bold text-xs uppercase tracking-tight">{patient?.name}</div>
                      <div className="font-mono text-[10px]">{pres.medication} // {pres.dosage}</div>
                      <div className="font-mono text-[9px] italic">DISPENSED: {format(pres.timestamp, 'HH:mm')}</div>
                    </div>
                    <div className="text-emerald-600">
                      <CheckCircle size={16} />
                    </div>
                  </div>
                );
              })}
              {dispensedPrescriptions.length === 0 && (
                <div className="p-12 text-center opacity-20 font-mono text-[10px] italic uppercase tracking-widest">
                  History_Empty
                </div>
              )}
            </div>
            
            <div className="p-6 border border-[#141414] bg-[#fcfcfc] flex items-start gap-4">
              <ExternalLink size={16} className="opacity-30 mt-1" />
              <div className="font-mono text-[9px] leading-relaxed opacity-50 uppercase">
                SYSTEM_LOG: <br />
                - All outpatient prescriptions are tracked in real-time. <br />
                - Dispensation marks the medication as ready for patient pickup. <br />
                - Ensure patient identity verification before dispensing.
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
