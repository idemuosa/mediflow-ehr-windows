import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { FlaskConical, CheckCircle, Clock, User, FileText, Send, Upload, Paperclip } from 'lucide-react';
import { format } from 'date-fns';

interface Props {
  department: 'lab' | 'radiology';
  title: string;
}

export default function InvestigationDashboard({ department, title }: Props) {
  const { investigations, patients, updateInvestigationResult } = useEHR();
  const [selectedInv, setSelectedInv] = useState<string | null>(null);
  const [result, setResult] = useState('');
  const [resultUrl, setResultUrl] = useState<string | undefined>(undefined);

  const pendingInvs = investigations.filter(i => i.department === department && i.status === 'pending');
  const completedInvs = investigations.filter(i => i.department === department && i.status === 'completed');

  const handleUpdateResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInv || !result) return;
    await updateInvestigationResult(selectedInv, result, resultUrl);
    setSelectedInv(null);
    setResult('');
    setResultUrl(undefined);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setResultUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700 flex items-center gap-2">
            <Clock size={18} className="text-orange-500" />
            Pending Requests ({pendingInvs.length})
          </div>
          <div className="divide-y divide-slate-100">
            {pendingInvs.map(inv => {
              const patient = patients.find(p => p.id === inv.patientId);
              return (
                <button 
                  key={inv.id}
                  onClick={() => setSelectedInv(inv.id)}
                  className={`w-full p-4 text-left hover:bg-slate-50 transition-colors ${selectedInv === inv.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <User size={14} className="text-slate-400" />
                    <span className="font-bold text-slate-800">{patient?.name}</span>
                  </div>
                  <div className="text-sm font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded inline-block mb-1">
                    {inv.testType}
                  </div>
                  <div className="text-xs text-slate-500 italic">
                    {inv.description || 'No instructions provided.'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-2">
                    Requested: {format(inv.timestamp, 'HH:mm')}
                  </div>
                </button>
              );
            })}
            {pendingInvs.length === 0 && (
              <div className="p-12 text-center text-slate-400 italic">No pending requests.</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selectedInv ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <FileText size={20} className="text-blue-500" />
                Enter Investigation Result
              </h3>
              {(() => {
                const inv = investigations.find(i => i.id === selectedInv);
                const patient = patients.find(p => p.id === inv?.patientId);
                return (
                  <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-100 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 uppercase font-bold">Patient</div>
                      <div className="font-bold text-slate-800">{patient?.name}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase font-bold">Test Type</div>
                      <div className="font-bold text-slate-800">{inv?.testType}</div>
                    </div>
                  </div>
                );
              })()}
              <form onSubmit={handleUpdateResult} className="space-y-4">
                <textarea 
                  required
                  placeholder="Enter detailed result findings..."
                  value={result}
                  onChange={e => setResult(e.target.value)}
                  className="w-full h-48 p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                />
                
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600 flex items-center gap-2">
                    <Upload size={16} />
                    Attach Result Document/Image
                  </label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="file" 
                      onChange={handleFileUpload}
                      className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {resultUrl && (
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle size={14} /> File Ready
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setSelectedInv(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold shadow-sm flex items-center gap-2">
                    <Send size={18} />
                    Submit Result
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 text-center space-y-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <FlaskConical size={32} />
              </div>
              <div className="text-slate-500">Select a request from the list to enter results.</div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700 flex items-center gap-2">
              <CheckCircle size={18} className="text-emerald-500" />
              Recent Results
            </div>
            <div className="divide-y divide-slate-100">
              {completedInvs.slice(0, 10).map(inv => {
                const patient = patients.find(p => p.id === inv.patientId);
                return (
                  <div key={inv.id} className="p-4 flex justify-between items-start hover:bg-slate-50 transition-colors">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-800">{patient?.name}</div>
                      <div className="text-sm font-medium text-emerald-700">{inv.testType}</div>
                      <div className="text-xs text-slate-500 line-clamp-2 max-w-md">
                        {inv.result}
                      </div>
                      {inv.resultUrl && (
                        <a 
                          href={inv.resultUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[10px] text-blue-600 hover:underline flex items-center gap-1 mt-1"
                        >
                          <Paperclip size={10} /> View Attachment
                        </a>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 text-right">
                      {format(inv.timestamp, 'MMM d, HH:mm')}
                    </div>
                  </div>
                );
              })}
              {completedInvs.length === 0 && (
                <div className="p-12 text-center text-slate-400 italic">No results history.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
