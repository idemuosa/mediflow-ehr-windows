import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { Visit, Investigation, Prescription } from './types';
import { Stethoscope, FlaskConical, Pill, ClipboardList, CheckCircle, Clock, LogOut, Search, AlertCircle, Activity, History, Plus, Bed } from 'lucide-react';
import { format } from 'date-fns';
import PatientHistory from './PatientHistory';

export default function DoctorDashboard() {
  const { 
    visits, 
    patients, 
    vitals, 
    investigations, 
    prescriptions, 
    drugInventory,
    testInventory,
    requestInvestigation, 
    addPrescription, 
    updateVisitStatus,
    updatePatientClinicalData
  } = useEHR();
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [activeTab, setActiveTab] = useState<'consult' | 'investigate' | 'prescribe' | 'history'>('consult');
  
  const [newInv, setNewInv] = useState<{ testType: string; description: string; department: 'lab' | 'radiology' }>({ testType: '', description: '', department: 'lab' });
  const [newPres, setNewPres] = useState({ medication: '', dosage: '', frequency: '', duration: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [newAllergy, setNewAllergy] = useState('');
  const [newCondition, setNewCondition] = useState('');

  const waitingVisits = visits.filter(v => v.status === 'vitals_taken').filter(v => {
    const patient = patients.find(p => p.id === v.patientId);
    return patient?.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const selectedPatient = patients.find(p => selectedVisit && p.id === selectedVisit.patientId);
  const patientVitals = vitals.find(v => selectedVisit && v.visitId === selectedVisit.id);
  const currentInvs = investigations.filter(i => selectedVisit && i.visitId === selectedVisit.id);
  const currentPres = prescriptions.filter(p => selectedVisit && p.visitId === selectedVisit.id);
  const patientVisits = visits.filter(v => selectedVisit && v.patientId === selectedVisit.patientId);

  const handleAddAllergy = async () => {
    if (!selectedPatient || !newAllergy) return;
    const allergies = [...(selectedPatient.allergies || []), newAllergy];
    await updatePatientClinicalData(selectedPatient.id, { allergies });
    setNewAllergy('');
  };

  const handleAddCondition = async () => {
    if (!selectedPatient || !newCondition) return;
    const chronicConditions = [...(selectedPatient.chronicConditions || []), newCondition];
    await updatePatientClinicalData(selectedPatient.id, { chronicConditions });
    setNewCondition('');
  };

  const handleRequestInv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    await requestInvestigation({
      ...newInv,
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId
    });
    setNewInv({ testType: '', description: '', department: 'lab' });
  };

  const handleAddPres = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    
    // Get current vitals for the visit
    const currentVitals = vitals.find(v => v.visitId === selectedVisit.id);
    const vitalsSnapshot = currentVitals ? {
      bp: currentVitals.bp,
      temp: currentVitals.temp,
      pulse: currentVitals.pulse,
      weight: currentVitals.weight
    } : undefined;

    await addPrescription({
      ...newPres,
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId,
      vitals: vitalsSnapshot
    });
    setNewPres({ medication: '', dosage: '', frequency: '', duration: '' });
  };

  const handleCompleteConsultation = async () => {
    if (!selectedVisit) return;
    await updateVisitStatus(selectedVisit.id, 'seen_by_doctor');
    setSelectedVisit(null);
  };

  const { dischargePatient, requestAdmission } = useEHR();

  const handleDischarge = async () => {
    if (!selectedVisit) return;
    await dischargePatient(selectedVisit.id);
    setSelectedVisit(null);
  };

  const handleRequestAdmission = async () => {
    if (!selectedVisit) return;
    await requestAdmission(selectedVisit.id);
    setSelectedVisit(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1 space-y-6">
        <h2 className="text-2xl font-bold text-slate-800">Doctor's Dashboard</h2>
        
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700 flex items-center justify-between">
            <span>Patients Waiting ({waitingVisits.length})</span>
          </div>
          <div className="p-3 border-b border-slate-100 bg-white">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Search patient..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {waitingVisits.map(visit => {
              const patient = patients.find(p => p.id === visit.patientId);
              return (
                <button 
                  key={visit.id}
                  onClick={() => setSelectedVisit(visit)}
                  className={`w-full p-4 text-left transition-colors ${selectedVisit?.id === visit.id ? 'bg-blue-50 border-l-4 border-blue-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="font-medium text-slate-800">{patient?.name}</div>
                  <div className="text-xs text-slate-500">{visit.type} • {format(visit.createdAt, 'HH:mm')}</div>
                </button>
              );
            })}
            {waitingVisits.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm">No patients waiting.</div>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 space-y-6">
        {selectedVisit ? (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">
                    Consultation: {patients.find(p => p.id === selectedVisit.patientId)?.name}
                  </h3>
                  <p className="text-sm text-slate-500">Visit ID: {selectedVisit.id}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleRequestAdmission}
                    className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 flex items-center gap-2 font-medium"
                  >
                    <Bed size={18} />
                    Request Admission
                  </button>
                  <button 
                    onClick={handleDischarge}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2 font-medium"
                  >
                    <LogOut size={18} />
                    Discharge
                  </button>
                  <button 
                    onClick={handleCompleteConsultation}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium"
                  >
                    <CheckCircle size={18} />
                    Complete Consultation
                  </button>
                </div>
              </div>

              {patientVitals && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-lg mb-6 border border-slate-100">
                  <div className="text-center">
                    <div className="text-xs text-slate-500 uppercase font-bold">Temp</div>
                    <div className="text-lg font-bold text-orange-600">{patientVitals.temp}°C</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-slate-500 uppercase font-bold">BP</div>
                    <div className="text-lg font-bold text-red-600">{patientVitals.bp}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-slate-500 uppercase font-bold">Pulse</div>
                    <div className="text-lg font-bold text-blue-600">{patientVitals.pulse} bpm</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-slate-500 uppercase font-bold">Weight</div>
                    <div className="text-lg font-bold text-slate-700">{patientVitals.weight}kg</div>
                  </div>
                </div>
              )}

              <div className="flex border-b border-slate-200 mb-6">
                <button 
                  onClick={() => setActiveTab('consult')}
                  className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'consult' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Clinical Notes
                </button>
                <button 
                  onClick={() => setActiveTab('investigate')}
                  className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'investigate' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Investigations
                </button>
                <button 
                  onClick={() => setActiveTab('prescribe')}
                  className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'prescribe' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Prescriptions
                </button>
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  History
                </button>
              </div>

              {activeTab === 'consult' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <h4 className="font-bold text-slate-700">Clinical Findings</h4>
                    <textarea 
                      placeholder="Enter clinical findings, diagnosis, and plan..."
                      className="w-full h-64 p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                    />
                  </div>
                  <div className="space-y-6">
                    <div className="bg-red-50 p-4 rounded-xl border border-red-100 space-y-3">
                      <h4 className="text-xs font-black text-red-600 uppercase tracking-widest flex items-center gap-2">
                        <AlertCircle size={14} /> Allergies
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedPatient?.allergies?.map((a, i) => (
                          <span key={i} className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-1 rounded uppercase">{a}</span>
                        ))}
                        {(!selectedPatient?.allergies || selectedPatient.allergies.length === 0) && (
                          <span className="text-[10px] text-red-400 italic">No allergies recorded</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Add allergy..." 
                          value={newAllergy}
                          onChange={e => setNewAllergy(e.target.value)}
                          className="flex-1 text-xs p-1.5 border rounded outline-none focus:ring-1 focus:ring-red-500"
                        />
                        <button onClick={handleAddAllergy} className="bg-red-600 text-white p-1.5 rounded hover:bg-red-700">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3">
                      <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                        <Activity size={14} /> Chronic Conditions
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedPatient?.chronicConditions?.map((c, i) => (
                          <span key={i} className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded uppercase">{c}</span>
                        ))}
                        {(!selectedPatient?.chronicConditions || selectedPatient.chronicConditions.length === 0) && (
                          <span className="text-[10px] text-blue-400 italic">No chronic conditions recorded</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Add condition..." 
                          value={newCondition}
                          onChange={e => setNewCondition(e.target.value)}
                          className="flex-1 text-xs p-1.5 border rounded outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button onClick={handleAddCondition} className="bg-blue-600 text-white p-1.5 rounded hover:bg-blue-700">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'history' && (
                <PatientHistory 
                  visits={patientVisits}
                  vitals={vitals}
                  investigations={investigations}
                  prescriptions={prescriptions}
                />
              )}

              {activeTab === 'investigate' && (
                <div className="space-y-6">
                  <form onSubmit={handleRequestInv} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select 
                      required
                      value={newInv.testType}
                      onChange={e => {
                        const test = testInventory.find(t => t.name === e.target.value);
                        setNewInv({
                          ...newInv, 
                          testType: e.target.value,
                          department: test?.department || 'lab'
                        });
                      }}
                      className="p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">Select Test</option>
                      {testInventory.map(test => (
                        <option key={test.id} value={test.name}>{test.name} ({test.department})</option>
                      ))}
                      <option value="other">Other (Manual Entry)</option>
                    </select>
                    {newInv.testType === 'other' && (
                      <input 
                        required placeholder="Manual Test Type"
                        onChange={e => setNewInv({...newInv, testType: e.target.value})}
                        className="p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                    <select 
                      value={newInv.department}
                      onChange={e => setNewInv({...newInv, department: e.target.value as any})}
                      className="p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="lab">Lab</option>
                      <option value="radiology">Radiology</option>
                    </select>
                    <input 
                      placeholder="Instructions"
                      value={newInv.description}
                      onChange={e => setNewInv({...newInv, description: e.target.value})}
                      className="p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded-md hover:bg-slate-900 flex items-center justify-center gap-2">
                      <FlaskConical size={18} />
                      Request
                    </button>
                  </form>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold text-slate-700 flex items-center gap-2">
                      <ClipboardList size={18} />
                      Requested Investigations
                    </h4>
                    {currentInvs.map(inv => (
                      <div key={inv.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div>
                          <div className="font-medium text-slate-800">{inv.testType}</div>
                          <div className="text-xs text-slate-500">{inv.description}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          {inv.status === 'pending' ? (
                            <span className="flex items-center gap-1 text-xs text-orange-600 font-medium bg-orange-50 px-2 py-1 rounded">
                              <Clock size={12} /> Pending
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded">
                              <CheckCircle size={12} /> Completed
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'prescribe' && (
                <div className="space-y-6">
                  <form onSubmit={handleAddPres} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <select 
                      required
                      value={newPres.medication}
                      onChange={e => setNewPres({...newPres, medication: e.target.value})}
                      className="md:col-span-2 p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">Select Medication</option>
                      {drugInventory.map(drug => (
                        <option key={drug.id} value={drug.name}>{drug.name} ({drug.category})</option>
                      ))}
                      <option value="other">Other (Manual Entry)</option>
                    </select>
                    {newPres.medication === 'other' && (
                      <input 
                        required placeholder="Manual Medication Name"
                        onChange={e => setNewPres({...newPres, medication: e.target.value})}
                        className="p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                    <input 
                      required placeholder="Dosage"
                      value={newPres.dosage}
                      onChange={e => setNewPres({...newPres, dosage: e.target.value})}
                      className="p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input 
                      required placeholder="Freq (e.g. BD)"
                      value={newPres.frequency}
                      onChange={e => setNewPres({...newPres, frequency: e.target.value})}
                      className="p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded-md hover:bg-slate-900 flex items-center justify-center gap-2">
                      <Pill size={18} />
                      Add
                    </button>
                  </form>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-slate-700 flex items-center gap-2">
                      <ClipboardList size={18} />
                      Prescription List
                    </h4>
                    {currentPres.map(pres => (
                      <div key={pres.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div>
                          <div className="font-medium text-slate-800">{pres.medication}</div>
                          <div className="text-xs text-slate-500">{pres.dosage} • {pres.frequency}</div>
                        </div>
                        <div className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-1 rounded">
                          {pres.duration || 'As directed'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Stethoscope size={32} />
            </div>
            <div className="text-slate-500">Select a patient from the list to start consultation.</div>
          </div>
        )}
      </div>
    </div>
  );
}
