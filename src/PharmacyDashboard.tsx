import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { Pill, CheckCircle, Clock, User, Receipt, RotateCcw, Search } from 'lucide-react';
import { format } from 'date-fns';
import MedicationReceipt from './MedicationReceipt';

export default function PharmacyDashboard() {
  const { prescriptions, patients, vitals, drugInventory, dispensePrescription, generateMedicationReceipt, processReturn, receipts } = useEHR();
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const pendingPrescriptions = prescriptions.filter(p => p.status === 'pending').filter(p => {
    const patient = patients.find(pat => pat.id === p.patientId);
    return patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.medication.toLowerCase().includes(searchTerm.toLowerCase());
  });
  const dispensedPrescriptions = prescriptions.filter(p => p.status === 'dispensed').filter(p => {
    const patient = patients.find(pat => pat.id === p.patientId);
    return patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.medication.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleDispense = async (presId: string) => {
    const pres = prescriptions.find(p => p.id === presId);
    if (!pres) return;

    await dispensePrescription(presId);

    // Auto-generate receipt if drug is in inventory
    const drug = drugInventory.find(d => d.name === pres.medication);
    const cost = drug ? drug.price : 0;

    const receiptId = await generateMedicationReceipt({
      visitId: pres.visitId,
      patientId: pres.patientId,
      items: [{ medication: pres.medication, dosage: pres.dosage, cost }],
      total: cost
    });

    if (receiptId) {
      setSelectedReceiptId(receiptId);
    }
  };

  const handleReturn = async (presId: string) => {
    const pres = prescriptions.find(p => p.id === presId);
    if (!pres) return;

    const drug = drugInventory.find(d => d.name === pres.medication);
    const cost = drug ? drug.price : 0;

    await processReturn({
      visitId: pres.visitId,
      patientId: pres.patientId,
      itemId: drug?.id || 'manual',
      itemName: pres.medication,
      reason: 'Patient request / Medication change',
      amount: cost
    });

    alert('Return processed successfully. Stock updated.');
  };

  const selectedReceipt = receipts.find(r => r.id === selectedReceiptId);
  const receiptPatient = patients.find(p => p.id === selectedReceipt?.patientId);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Pharmacy Dashboard</h2>
        <div className="relative w-72">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            placeholder="Search patient or drug..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700 flex items-center gap-2">
            <Clock size={18} className="text-orange-500" />
            Pending Prescriptions ({pendingPrescriptions.length})
          </div>
          <div className="divide-y divide-slate-100">
            {pendingPrescriptions.map(pres => {
              const patient = patients.find(p => p.id === pres.patientId);
              return (
                <div key={pres.id} className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-slate-400" />
                      <span className="font-bold text-slate-800">{patient?.name}</span>
                    </div>
                    <div className="text-sm font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded inline-block">
                      {pres.medication}
                    </div>
                    <div className="text-xs text-slate-500">
                      {pres.dosage} • {pres.frequency} • {pres.duration}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Requested: {format(pres.timestamp, 'HH:mm')}
                    </div>
                    {(pres.vitals || vitals.find(v => v.visitId === pres.visitId)) && (
                      <div className="mt-2 p-2 bg-slate-50 rounded-lg border border-slate-100 flex gap-3 text-[10px] font-bold text-slate-500 uppercase">
                        {(() => {
                          const v = pres.vitals || vitals.find(vit => vit.visitId === pres.visitId);
                          return (
                            <>
                              <span>BP: {v?.bp}</span>
                              <span>Temp: {v?.temp}°C</span>
                              <span>Pulse: {v?.pulse}</span>
                              <span>Weight: {v?.weight}kg</span>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => handleDispense(pres.id)}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 flex items-center gap-2 text-sm font-medium shadow-sm"
                  >
                    <CheckCircle size={16} />
                    Dispense
                  </button>
                </div>
              );
            })}
            {pendingPrescriptions.length === 0 && (
              <div className="p-12 text-center text-slate-400 italic">No pending prescriptions.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700 flex items-center gap-2">
            <CheckCircle size={18} className="text-emerald-500" />
            Recently Dispensed
          </div>
          <div className="divide-y divide-slate-100">
            {dispensedPrescriptions.slice(0, 10).map(pres => {
              const patient = patients.find(p => p.id === pres.patientId);
              return (
                <div key={pres.id} className="p-4 flex justify-between items-center opacity-75">
                  <div className="space-y-1">
                    <div className="font-medium text-slate-800">{patient?.name}</div>
                    <div className="text-sm text-slate-600">{pres.medication}</div>
                    <div className="text-xs text-slate-400">
                      Dispensed: {format(pres.timestamp, 'HH:mm')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        const receipt = receipts.find(r => r.visitId === pres.visitId);
                        if (receipt) setSelectedReceiptId(receipt.id);
                      }}
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="View Receipt"
                    >
                      <Receipt size={18} />
                    </button>
                    <button 
                      onClick={() => handleReturn(pres.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all flex items-center gap-1 group"
                      title="Process Return"
                    >
                      <RotateCcw size={18} className="group-hover:rotate-[-45deg] transition-transform" />
                      <span className="text-[10px] font-bold uppercase hidden group-hover:inline">Return</span>
                    </button>
                    <div className="text-emerald-600">
                      <CheckCircle size={20} />
                    </div>
                  </div>
                </div>
              );
            })}
            {dispensedPrescriptions.length === 0 && (
              <div className="p-12 text-center text-slate-400 italic">No dispensed history.</div>
            )}
          </div>
        </div>
      </div>

      {selectedReceipt && (
        <MedicationReceipt 
          receipt={selectedReceipt}
          patient={receiptPatient}
          vitals={vitals.find(v => v.visitId === selectedReceipt.visitId)}
          onClose={() => setSelectedReceiptId(null)}
        />
      )}
    </div>
  );
}
