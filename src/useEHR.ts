import { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  updateDoc, 
  doc, 
  setDoc,
  getDoc,
  getDocs,
  where,
  deleteDoc
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { Patient, Visit, Vitals, Investigation, Prescription, Billing, DrugInventory, TestInventory, ReturnRecord, MedicationReceipt, UserProfile } from './types';
import { onAuthStateChanged } from 'firebase/auth';

export function useEHR() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [vitals, setVitals] = useState<Vitals[]>([]);
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [billing, setBilling] = useState<Billing[]>([]);
  const [drugInventory, setDrugInventory] = useState<DrugInventory[]>([]);
  const [testInventory, setTestInventory] = useState<TestInventory[]>([]);
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [receipts, setReceipts] = useState<MedicationReceipt[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [hospitalSettings, setHospitalSettings] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userRef = doc(db, 'users', u.uid);
        const userSnap = await getDoc(userRef);
        
        let profileData: UserProfile;
        
        if (!userSnap.exists()) {
          // Check if there's a pre-registered profile for this email
          const q = query(collection(db, 'users'), where('email', '==', u.email));
          const querySnap = await getDocs(q);
          
          if (!querySnap.empty) {
            // Found a pre-registered profile, update it with UID
            const existingDoc = querySnap.docs[0];
            const existingData = existingDoc.data();
            
            profileData = {
              ...existingData,
              uid: u.uid,
              name: u.displayName || existingData.name || u.email?.split('@')[0],
              onDuty: true
            } as UserProfile;
            
            await setDoc(userRef, profileData);
            
            // If the old doc had a different ID, delete it
            if (existingDoc.id !== u.uid) {
              await deleteDoc(doc(db, 'users', existingDoc.id));
            }
          } else {
            // No pre-registered profile, create default
            profileData = {
              uid: u.uid,
              email: u.email || '',
              name: u.displayName || u.email?.split('@')[0] || 'User',
              role: u.email === 'idemudiawisdom27@gmail.com' ? 'admin' : 'records',
              onDuty: true,
              joinedAt: Date.now()
            } as UserProfile;
            await setDoc(userRef, profileData);
          }
        } else {
          // Profile exists, just ensure name/email are updated if they changed
          profileData = {
            ...userSnap.data(),
            name: u.displayName || userSnap.data().name,
            email: u.email || userSnap.data().email
          } as UserProfile;
          await setDoc(userRef, {
            name: profileData.name,
            email: profileData.email
          }, { merge: true });
        }
        setUserProfile(profileData);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    setLoading(true);

    const unsubPatients = onSnapshot(
      query(collection(db, 'patients'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setPatients(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Patient)));
        setLoading(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'patients')
    );

    const unsubVisits = onSnapshot(
      query(collection(db, 'visits'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setVisits(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Visit)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'visits')
    );

    const unsubVitals = onSnapshot(
      query(collection(db, 'vitals'), orderBy('timestamp', 'desc')),
      (snapshot) => {
        setVitals(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Vitals)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'vitals')
    );

    const unsubInvestigations = onSnapshot(
      query(collection(db, 'investigations'), orderBy('timestamp', 'desc')),
      (snapshot) => {
        setInvestigations(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Investigation)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'investigations')
    );

    const unsubPrescriptions = onSnapshot(
      query(collection(db, 'prescriptions'), orderBy('timestamp', 'desc')),
      (snapshot) => {
        setPrescriptions(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Prescription)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'prescriptions')
    );

    const unsubBilling = onSnapshot(
      query(collection(db, 'billing'), orderBy('timestamp', 'desc')),
      (snapshot) => {
        setBilling(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Billing)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'billing')
    );

    const unsubDrugInv = onSnapshot(
      collection(db, 'drugInventory'),
      (snapshot) => {
        setDrugInventory(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as DrugInventory)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'drugInventory')
    );

    const unsubTestInv = onSnapshot(
      collection(db, 'testInventory'),
      (snapshot) => {
        setTestInventory(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as TestInventory)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'testInventory')
    );

    const unsubReturns = onSnapshot(
      collection(db, 'returns'),
      (snapshot) => {
        setReturns(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ReturnRecord)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'returns')
    );

    const unsubReceipts = onSnapshot(
      collection(db, 'medicationReceipts'),
      (snapshot) => {
        setReceipts(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as MedicationReceipt)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'medicationReceipts')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        setUsers(snapshot.docs.map(d => {
          const data = d.data();
          // Use document ID as uid if the internal uid is empty or missing
          return { ...data, uid: data.uid || d.id } as UserProfile;
        }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );
    
    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'hospital'),
      (snapshot) => {
        if (snapshot.exists()) {
          setHospitalSettings(snapshot.data());
        }
      }
    );

    return () => {
      unsubPatients();
      unsubVisits();
      unsubVitals();
      unsubInvestigations();
      unsubPrescriptions();
      unsubBilling();
      unsubDrugInv();
      unsubTestInv();
      unsubReturns();
      unsubReceipts();
      unsubUsers();
      unsubSettings();
    };
  }, [user]);

  const registerPatient = async (patient: Omit<Patient, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, 'patients'), {
        ...patient,
        createdAt: Date.now()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'patients');
    }
  };

  const startVisit = async (patientId: string, type: Visit['type'], category: Visit['category'] = 'outpatient') => {
    try {
      await addDoc(collection(db, 'visits'), {
        patientId,
        type,
        category,
        status: 'registered',
        createdAt: Date.now()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'visits');
    }
  };

  const updateVisitStatus = async (visitId: string, status: Visit['status']) => {
    try {
      await updateDoc(doc(db, 'visits', visitId), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
    }
  };

  const assignDoctor = async (visitId: string, doctorId: string) => {
    try {
      await updateDoc(doc(db, 'visits', visitId), { 
        doctorId,
        status: 'waiting_for_doctor'
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
    }
  };

  const recordVitals = async (vitalsData: Omit<Vitals, 'id' | 'timestamp'>) => {
    try {
      await addDoc(collection(db, 'vitals'), {
        ...vitalsData,
        timestamp: Date.now()
      });
      await updateVisitStatus(vitalsData.visitId, 'vitals_taken');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'vitals');
    }
  };

  const requestInvestigation = async (inv: Omit<Investigation, 'id' | 'timestamp' | 'status'>) => {
    try {
      await addDoc(collection(db, 'investigations'), {
        ...inv,
        status: 'pending',
        timestamp: Date.now()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'investigations');
    }
  };

  const addPrescription = async (pres: Omit<Prescription, 'id' | 'timestamp' | 'status'>) => {
    try {
      await addDoc(collection(db, 'prescriptions'), {
        ...pres,
        status: 'pending',
        timestamp: Date.now()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'prescriptions');
    }
  };

  const updateInvestigationResult = async (invId: string, result: string, resultUrl?: string) => {
    try {
      await updateDoc(doc(db, 'investigations', invId), {
        result,
        resultUrl,
        status: 'completed'
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `investigations/${invId}`);
    }
  };

  const dispensePrescription = async (presId: string) => {
    try {
      await updateDoc(doc(db, 'prescriptions', presId), {
        status: 'dispensed'
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `prescriptions/${presId}`);
    }
  };

  const createBill = async (billData: Omit<Billing, 'id' | 'timestamp' | 'status'>) => {
    try {
      await addDoc(collection(db, 'billing'), {
        ...billData,
        status: 'pending',
        timestamp: Date.now()
      });
      await updateVisitStatus(billData.visitId, 'billed');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'billing');
    }
  };

  const markBillPaid = async (billId: string, visitId: string) => {
    try {
      await updateDoc(doc(db, 'billing', billId), {
        status: 'paid'
      });
      await updateVisitStatus(visitId, 'paid');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `billing/${billId}`);
    }
  };

  const dischargePatient = async (visitId: string) => {
    try {
      await updateDoc(doc(db, 'visits', visitId), {
        status: 'discharged'
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
    }
  };

  const requestAdmission = async (visitId: string) => {
    try {
      await updateDoc(doc(db, 'visits', visitId), {
        status: 'waiting_for_admission'
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
    }
  };

  const admitPatient = async (visitId: string, ward: string, bedNumber: string) => {
    try {
      await updateDoc(doc(db, 'visits', visitId), {
        status: 'admitted',
        category: 'inpatient',
        ward,
        bedNumber
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
    }
  };

  const transferWard = async (visitId: string, ward: string, bedNumber: string) => {
    try {
      await updateDoc(doc(db, 'visits', visitId), {
        ward,
        bedNumber
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
    }
  };

  const scheduleAppointment = async (visitId: string, nextAppointment: number) => {
    try {
      await updateDoc(doc(db, 'visits', visitId), {
        nextAppointment
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
    }
  };

  const addDrugToInventory = async (drug: Omit<DrugInventory, 'id' | 'restockDate'>) => {
    try {
      await addDoc(collection(db, 'drugInventory'), {
        ...drug,
        restockDate: Date.now()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'drugInventory');
    }
  };

  const processReturn = async (returnRecord: Omit<ReturnRecord, 'id' | 'timestamp'>) => {
    try {
      await addDoc(collection(db, 'returns'), {
        ...returnRecord,
        timestamp: Date.now()
      });
      // Update stock if it's a drug
      const drug = drugInventory.find(d => d.id === returnRecord.itemId);
      if (drug) {
        await updateDrugStock(drug.id, drug.stock + 1);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'returns');
    }
  };

  const generateMedicationReceipt = async (receiptData: Omit<MedicationReceipt, 'id' | 'timestamp'>) => {
    try {
      const docRef = await addDoc(collection(db, 'medicationReceipts'), {
        ...receiptData,
        timestamp: Date.now()
      });
      return docRef.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'medicationReceipts');
    }
  };

  const addTestToInventory = async (test: Omit<TestInventory, 'id'>) => {
    try {
      await addDoc(collection(db, 'testInventory'), test);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'testInventory');
    }
  };

  const updateDrugStock = async (drugId: string, newStock: number) => {
    try {
      await updateDoc(doc(db, 'drugInventory', drugId), { stock: newStock });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `drugInventory/${drugId}`);
    }
  };

  const updatePatientClinicalData = async (patientId: string, data: Partial<Pick<Patient, 'allergies' | 'chronicConditions' | 'bloodGroup'>>) => {
    try {
      await updateDoc(doc(db, 'patients', patientId), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `patients/${patientId}`);
    }
  };

  const setUserDutyStatus = async (uid: string, onDuty: boolean) => {
    try {
      await updateDoc(doc(db, 'users', uid), { onDuty });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const updateUserRole = async (uid: string, role: UserProfile['role']) => {
    try {
      await updateDoc(doc(db, 'users', uid), { role });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const registerStaff = async (staffData: Partial<UserProfile>) => {
    try {
      if (!staffData.email) throw new Error('Email is required');
      
      // Check if email already registered
      const q = query(collection(db, 'users'), where('email', '==', staffData.email));
      const querySnap = await getDocs(q);
      
      if (!querySnap.empty) {
        throw new Error('A user with this email is already registered');
      }

      const newUserRef = doc(collection(db, 'users'));
      await setDoc(newUserRef, {
        ...staffData,
        // Do not set uid here, let the snapshot listener use the doc ID
        // It will be updated to the real UID when they first log in
        onDuty: staffData.onDuty ?? true,
        joinedAt: Date.now()
      });
    } catch (error) {
      console.error('Error registering staff:', error);
      throw error;
    }
  };

  return {
    patients,
    visits,
    vitals,
    investigations,
    prescriptions,
    billing,
    drugInventory,
    testInventory,
    returns,
    receipts,
    users,
    userProfile,
    hospitalSettings,
    loading,
    registerPatient,
    startVisit,
    updateVisitStatus,
    assignDoctor,
    recordVitals,
    requestInvestigation,
    updateInvestigationResult,
    addPrescription,
    dispensePrescription,
    createBill,
    markBillPaid,
    dischargePatient,
    requestAdmission,
    admitPatient,
    transferWard,
    scheduleAppointment,
    addDrugToInventory,
    addTestToInventory,
    updateDrugStock,
    processReturn,
    generateMedicationReceipt,
    updatePatientClinicalData,
    setUserDutyStatus,
    updateUserRole,
    registerStaff
  };
}
