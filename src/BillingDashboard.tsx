import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { Visit, BillingItem } from './types';
import { Receipt, Plus, Trash2, CreditCard, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function BillingDashboard() {
  const { visits, patients, billing, createBill, markBillPaid, hospitalSettings, dischargePatient } = useEHR();
  const currency = hospitalSettings?.info?.currency || '₦';
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [items, setItems] = useState<BillingItem[]>([]);
  const [newItem, setNewItem] = useState({ description: '', cost: 0 });

  const waitingVisits = visits.filter(v => v.status === 'seen_by_doctor');
  const pendingBills = billing.filter(b => b.status === 'pending');
  const readyForDischarge = visits.filter(v => v.status === 'paid');

  const handleAddItem = () => {
    if (!newItem.description || newItem.cost <= 0) return;
    setItems([...items, newItem]);
    setNewItem({ description: '', cost: 0 });
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const total = items.reduce((sum, item) => sum + item.cost, 0);

  const handleCreateBill = async () => {
    if (!selectedVisit || items.length === 0) return;
    await createBill({
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId,
      items,
      total
    });
    setSelectedVisit(null);
    setItems([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-6">
        <h2 className="text-2xl font-bold text-slate-800">Billing Dashboard</h2>
        
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700">
            Pending Billing ({waitingVisits.length})
          </div>
          <div className="divide-y divide-slate-100">
            {waitingVisits.map(visit => {
              const patient = patients.find(p => p.id === visit.patientId);
              return (
                <button 
                  key={visit.id}
                  onClick={() => setSelectedVisit(visit)}
                  className={`w-full p-4 text-left hover:bg-slate-50 transition-colors ${selectedVisit?.id === visit.id ? 'bg-amber-50 border-l-4 border-amber-500' : ''}`}
                >
                  <div className="font-medium text-slate-800">{patient?.name}</div>
                  <div className="text-xs text-slate-500">{visit.type} • {format(visit.createdAt, 'HH:mm')}</div>
                </button>
              );
            })}
            {waitingVisits.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm">No patients waiting for billing.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700">
            Unpaid Invoices ({pendingBills.length})
          </div>
          <div className="divide-y divide-slate-100">
            {pendingBills.map(bill => {
              const patient = patients.find(p => p.id === bill.patientId);
              return (
                <div key={bill.id} className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-slate-800">{patient?.name}</div>
                      <div className="text-xs text-slate-500">{format(bill.timestamp, 'MMM d, HH:mm')}</div>
                    </div>
                    <div className="text-lg font-bold text-slate-900">{currency}{bill.total.toLocaleString()}</div>
                  </div>
                  <button 
                    onClick={() => markBillPaid(bill.id, bill.visitId)}
                    className="w-full py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <CreditCard size={16} />
                    Mark as Paid
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700">
            Ready for Discharge ({readyForDischarge.length})
          </div>
          <div className="divide-y divide-slate-100">
            {readyForDischarge.map(visit => {
              const patient = patients.find(p => p.id === visit.patientId);
              return (
                <div key={visit.id} className="p-4 space-y-2">
                  <div className="font-medium text-slate-800">{patient?.name}</div>
                  <button 
                    onClick={() => dischargePatient(visit.id)}
                    className="w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <CheckCircle size={16} />
                    Discharge Patient
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-2">
        {selectedVisit ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
            <h3 className="text-xl font-bold text-slate-800">Generate Invoice</h3>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-sm text-slate-500 uppercase font-bold mb-1">Patient</div>
              <div className="text-lg font-bold text-slate-800">
                {patients.find(p => p.id === selectedVisit.patientId)?.name}
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input 
                  placeholder="Item Description"
                  value={newItem.description}
                  onChange={e => setNewItem({...newItem, description: e.target.value})}
                  className="md:col-span-2 p-2 border rounded-md outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex gap-2">
                  <input 
                    type="number" placeholder="Cost"
                    value={newItem.cost || ''}
                    onChange={e => setNewItem({...newItem, cost: parseFloat(e.target.value) || 0})}
                    className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button 
                    onClick={handleAddItem}
                    className="bg-slate-800 text-white p-2 rounded-md hover:bg-slate-900"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>

              <div className="border rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-2">Description</th>
                      <th className="px-4 py-2 text-right">Cost</th>
                      <th className="px-4 py-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2 text-slate-700">{item.description}</td>
                        <td className="px-4 py-2 text-right font-medium">{currency}{item.cost.toLocaleString()}</td>
                        <td className="px-4 py-2">
                          <button onClick={() => handleRemoveItem(i)} className="text-red-400 hover:text-red-600">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {items.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-8 text-center text-slate-400 italic">No items added yet.</td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold">
                    <tr>
                      <td className="px-4 py-3 text-slate-700">Total Amount</td>
                      <td className="px-4 py-3 text-right text-lg">{currency}{total.toLocaleString()}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button onClick={() => setSelectedVisit(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md">Cancel</button>
                <button 
                  onClick={handleCreateBill}
                  disabled={items.length === 0}
                  className="px-6 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 font-semibold shadow-sm disabled:opacity-50"
                >
                  Generate Bill
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Receipt size={32} />
            </div>
            <div className="text-slate-500">Select a visit from the list to generate an invoice.</div>
          </div>
        )}
      </div>
    </div>
  );
}
