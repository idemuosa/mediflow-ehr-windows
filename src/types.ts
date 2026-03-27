export interface Patient {
  id: string;
  name: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  nhisNumber?: string;
  phone?: string;
  address?: string;
  createdAt: number;
  allergies?: string[];
  chronicConditions?: string[];
  bloodGroup?: string;
}

export interface Visit {
  id: string;
  patientId: string;
  status: 'registered' | 'vitals_taken' | 'waiting_for_doctor' | 'seen_by_doctor' | 'waiting_for_admission' | 'admitted' | 'billed' | 'paid' | 'completed' | 'discharged';
  type: 'consultation' | 'emergency' | 'follow-up';
  category: 'inpatient' | 'outpatient';
  ward?: string;
  bedNumber?: string;
  doctorId?: string;
  nurseId?: string;
  nextAppointment?: number;
  createdAt: number;
}

export interface Vitals {
  id: string;
  visitId: string;
  patientId: string;
  temp: number;
  bp: string;
  pulse: number;
  rr: number;
  weight?: number;
  height?: number;
  timestamp: number;
}

export interface Investigation {
  id: string;
  visitId: string;
  patientId: string;
  testType: string;
  department: 'lab' | 'radiology';
  description?: string;
  status: 'pending' | 'completed';
  result?: string;
  resultUrl?: string;
  timestamp: number;
}

export interface Prescription {
  id: string;
  visitId: string;
  patientId: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  status: 'pending' | 'dispensed';
  timestamp: number;
  vitals?: {
    bp: string;
    temp: number;
    pulse: number;
    weight: number;
  };
}

export interface DrugInventory {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  price: number;
  expiryDate: number;
  restockDate: number;
}

export interface ReturnRecord {
  id: string;
  visitId: string;
  patientId: string;
  itemId: string;
  itemName: string;
  reason: string;
  amount: number;
  timestamp: number;
}

export interface MedicationReceipt {
  id: string;
  visitId: string;
  patientId: string;
  items: {
    medication: string;
    dosage: string;
    cost: number;
  }[];
  total: number;
  timestamp: number;
}

export interface TestInventory {
  id: string;
  name: string;
  department: 'lab' | 'radiology';
  price: number;
}

export interface BillingItem {
  description: string;
  cost: number;
}

export interface Billing {
  id: string;
  visitId: string;
  patientId: string;
  items: BillingItem[];
  total: number;
  status: 'pending' | 'paid';
  timestamp: number;
}

export interface UserProfile {
  uid: string;
  role: typeof ROLES[number];
  name: string;
  email: string;
  onDuty: boolean;
  phone?: string;
  employeeId?: string;
  specialization?: string;
  joinedAt?: number;
}

export const ROLES = ['records', 'nurse', 'doctor', 'pharmacy', 'lab', 'radiology', 'billing', 'admin'] as const;
