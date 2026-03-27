import React from 'react';
import { Printer, X, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { MedicationReceipt as ReceiptType, Patient, Vitals } from './types';

interface Props {
  receipt: ReceiptType;
  patient?: Patient;
  vitals?: Vitals;
  onClose: () => void;
}

export default function MedicationReceipt({ receipt, patient, vitals, onClose }: Props) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col print:shadow-none print:rounded-none">
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center print:hidden">
          <h3 className="font-bold text-slate-800">Medication Receipt</h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={handlePrint}
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
            >
              <Printer size={20} />
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6 font-mono text-sm">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-black uppercase tracking-tighter">EHR MEDICAL CENTER</h2>
            <p className="text-xs text-slate-500">Pharmacy Department</p>
            <p className="text-[10px] text-slate-400">Date: {format(receipt.timestamp, 'PPP p')}</p>
          </div>

          <div className="border-y border-dashed border-slate-200 py-4 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500 uppercase text-[10px] font-bold">Receipt ID:</span>
              <span className="font-bold">{receipt.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 uppercase text-[10px] font-bold">Patient:</span>
              <span className="font-bold">{patient?.name || 'Unknown'}</span>
            </div>
            {vitals && (
              <div className="pt-2 mt-2 border-t border-slate-100 flex gap-4 text-[10px] text-slate-500 font-bold uppercase">
                <span>BP: {vitals.bp}</span>
                <span>T: {vitals.temp}°C</span>
                <span>P: {vitals.pulse}</span>
                <span>W: {vitals.weight}kg</span>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase border-b border-slate-100 pb-2">
              <span>Item Description</span>
              <span>Cost</span>
            </div>
            {receipt.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <div className="flex flex-col">
                  <span className="font-bold">{item.medication}</span>
                  <span className="text-[10px] text-slate-400">{item.dosage}</span>
                </div>
                <span className="font-bold">₦{item.cost.toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-200 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-black uppercase tracking-tighter">Total Amount</span>
              <span className="text-lg font-black">₦{receipt.total.toLocaleString()}</span>
            </div>
          </div>

          <div className="text-center pt-8 space-y-2">
            <p className="text-[10px] text-slate-400 italic">Thank you for choosing EHR Medical Center.</p>
            <div className="w-full h-12 bg-slate-100 rounded flex items-center justify-center">
              <span className="text-[10px] text-slate-300 tracking-[0.5em]">BARCODE-PLACEHOLDER</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
