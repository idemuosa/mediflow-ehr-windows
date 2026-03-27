import React from 'react';
import { format } from 'date-fns';
import { Visit, Vitals, Investigation, Prescription } from './types';
import { Clock, Activity, FlaskConical, Pill, ChevronRight } from 'lucide-react';

interface Props {
  visits: Visit[];
  vitals: Vitals[];
  investigations: Investigation[];
  prescriptions: Prescription[];
}

export default function PatientHistory({ visits, vitals, investigations, prescriptions }: Props) {
  const sortedVisits = [...visits].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
        <Clock size={20} className="text-blue-500" />
        Clinical History
      </h3>

      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
        {sortedVisits.map((visit) => {
          const visitVitals = vitals.find(v => v.visitId === visit.id);
          const visitInvs = investigations.filter(i => i.visitId === visit.id);
          const visitPres = prescriptions.filter(p => p.visitId === visit.id);

          return (
            <div key={visit.id} className="relative flex items-start gap-6 group">
              <div className="absolute left-0 w-10 h-10 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center z-10 group-hover:border-blue-500 transition-colors">
                <div className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-blue-500 transition-colors" />
              </div>

              <div className="flex-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 ml-12">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {format(visit.createdAt, 'PPP')}
                    </div>
                    <h4 className="font-bold text-slate-800 capitalize">
                      {visit.type} Visit ({visit.category})
                    </h4>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase ${
                    visit.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {visit.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {visitVitals && (
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                        <Activity size={14} /> Vitals
                      </div>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between"><span>BP:</span> <span className="font-bold">{visitVitals.bp}</span></div>
                        <div className="flex justify-between"><span>Temp:</span> <span className="font-bold">{visitVitals.temp}°C</span></div>
                        <div className="flex justify-between"><span>Pulse:</span> <span className="font-bold">{visitVitals.pulse} bpm</span></div>
                      </div>
                    </div>
                  )}

                  {visitInvs.length > 0 && (
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                        <FlaskConical size={14} /> Investigations
                      </div>
                      <div className="space-y-1">
                        {visitInvs.map(inv => (
                          <div key={inv.id} className="text-xs flex items-center justify-between">
                            <span className="truncate">{inv.testType}</span>
                            <span className={inv.status === 'completed' ? 'text-emerald-600' : 'text-orange-600'}>
                              {inv.status === 'completed' ? '✓' : '...'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {visitPres.length > 0 && (
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                        <Pill size={14} /> Prescriptions
                      </div>
                      <div className="space-y-1">
                        {visitPres.map(pres => (
                          <div key={pres.id} className="text-xs flex items-center justify-between">
                            <span className="truncate">{pres.medication}</span>
                            <span className="text-slate-400">{pres.dosage}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {sortedVisits.length === 0 && (
          <div className="p-12 text-center text-slate-400 italic bg-white rounded-xl border border-dashed border-slate-200">
            No previous visits found for this patient.
          </div>
        )}
      </div>
    </div>
  );
}
