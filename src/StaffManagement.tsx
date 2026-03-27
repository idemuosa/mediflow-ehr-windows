import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { UserPlus, Shield, UserCheck, Mail, UserCog, Search, X, CheckCircle2, XCircle, Phone, Briefcase, Download, Printer, CreditCard } from 'lucide-react';
import { UserProfile, ROLES } from './types';

export default function StaffManagement() {
  const { users, updateUserRole, setUserDutyStatus, registerStaff } = useEHR();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaffForCard, setSelectedStaffForCard] = useState<UserProfile | null>(null);
  const [newStaff, setNewStaff] = useState<Partial<UserProfile>>({
    name: '',
    email: '',
    role: 'records',
    phone: '',
    employeeId: '',
    specialization: '',
    onDuty: true
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Employee ID', 'Phone', 'Specialization', 'Duty Status'];
    const rows = filteredUsers.map(u => [
      u.name,
      u.email,
      u.role,
      u.employeeId || 'N/A',
      u.phone || 'N/A',
      u.specialization || 'N/A',
      u.onDuty ? 'On Duty' : 'Off Duty'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `hospital_staff_directory_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintID = (staff: UserProfile) => {
    setSelectedStaffForCard(staff);
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await registerStaff(newStaff);
      setSuccess('Staff registered successfully! They can now log in with their Google account.');
      setNewStaff({
        name: '',
        email: '',
        role: 'records',
        phone: '',
        employeeId: '',
        specialization: '',
        onDuty: true
      });
      setTimeout(() => setIsModalOpen(false), 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to register staff');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Staff Management</h2>
          <p className="text-slate-500 text-sm">Manage hospital staff roles and access permissions.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-72">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Search staff..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm font-bold"
          >
            <Download size={18} />
            Export
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 font-bold"
          >
            <UserPlus size={18} />
            Register Staff
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Staff Member</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Duty Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((staff) => (
                <tr key={staff.uid || staff.email} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
                        {staff.name?.[0] || <UserCog size={20} />}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">{staff.name || 'Unnamed User'}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail size={12} />
                          {staff.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <select 
                        value={staff.role}
                        onChange={(e) => staff.uid && updateUserRole(staff.uid, e.target.value as UserProfile['role'])}
                        disabled={!staff.uid}
                        className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none disabled:opacity-50"
                      >
                        {ROLES.map(role => (
                          <option key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </option>
                        ))}
                      </select>
                      {!staff.uid && (
                        <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded uppercase font-bold">
                          Pending
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => staff.uid && setUserDutyStatus(staff.uid, !staff.onDuty)}
                      disabled={!staff.uid}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                        staff.onDuty 
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      } disabled:opacity-50`}
                    >
                      <div className={`w-2 h-2 rounded-full ${staff.onDuty ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      {staff.onDuty ? 'On Duty' : 'Off Duty'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handlePrintID(staff)}
                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Print ID Card"
                      >
                        <CreditCard size={18} />
                      </button>
                      <button 
                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="View Profile"
                      >
                        <UserCheck size={18} />
                      </button>
                      <button 
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Permissions"
                      >
                        <Shield size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                    No staff members found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-1">Staff Onboarding</h3>
            <p className="text-emerald-100 text-sm">Pre-registered staff will appear as "Pending" until their first login.</p>
          </div>
          <div className="bg-white/20 p-4 rounded-2xl">
            <UserPlus size={32} />
          </div>
        </div>
        
        <div className="bg-slate-800 rounded-3xl p-6 text-white shadow-lg shadow-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-1">Role Permissions</h3>
            <p className="text-slate-400 text-sm">Roles determine access to specific hospital departments and data.</p>
          </div>
          <div className="bg-white/10 p-4 rounded-2xl">
            <Shield size={32} />
          </div>
        </div>
      </div>

      {/* ID Card Print Template (Hidden from UI, visible only in print) */}
      {selectedStaffForCard && (
        <div className="hidden print:block fixed inset-0 bg-white z-[9999]">
          <div className="w-[3.375in] h-[2.125in] border-2 border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between mx-auto mt-20 relative overflow-hidden">
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 h-10 bg-emerald-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm tracking-widest uppercase">MediFlow Hospital</span>
            </div>
            
            <div className="mt-8 flex gap-4 w-full">
              {/* Photo Placeholder */}
              <div className="w-24 h-24 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400">
                <UserCog size={48} />
              </div>
              
              {/* Details */}
              <div className="flex-1 flex flex-col justify-center">
                <div className="text-lg font-bold text-slate-900 leading-tight">{selectedStaffForCard.name}</div>
                <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
                  {selectedStaffForCard.role}
                </div>
                <div className="text-[10px] text-slate-500">ID: {selectedStaffForCard.employeeId || 'N/A'}</div>
                <div className="text-[10px] text-slate-500">Dept: {selectedStaffForCard.specialization || 'General'}</div>
              </div>
            </div>

            {/* Footer */}
            <div className="w-full flex justify-between items-end border-t border-slate-100 pt-2">
              <div className="text-[8px] text-slate-400">Issued: {new Date().toLocaleDateString()}</div>
              <div className="bg-slate-900 text-white text-[8px] px-2 py-0.5 rounded uppercase font-bold">
                Staff ID
              </div>
            </div>
          </div>
          
          {/* Back Side */}
          <div className="w-[3.375in] h-[2.125in] border-2 border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center mx-auto mt-8 relative bg-slate-50">
            <div className="text-center space-y-2">
              <p className="text-[8px] text-slate-500 px-4">
                This card is the property of MediFlow Hospital. If found, please return to the nearest security post or hospital administration.
              </p>
              <div className="w-32 h-8 bg-white border border-slate-200 rounded mx-auto flex items-center justify-center">
                <span className="text-[10px] font-mono">|||| ||| ||||| ||</span>
              </div>
              <p className="text-[10px] font-bold text-slate-800">Emergency: +1 (555) 999-0000</p>
            </div>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-emerald-50/50">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <UserPlus className="w-6 h-6 text-emerald-600" />
                Register New Staff
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-white rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleRegister} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-xl flex items-center gap-2">
                  <XCircle className="w-5 h-5" />
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  {success}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="Dr. John Doe"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="john.doe@hospital.com"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Must match their Google account email for automatic linking.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Role</label>
                    <select
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newStaff.role}
                      onChange={(e) => setNewStaff({...newStaff, role: e.target.value as any})}
                    >
                      {ROLES.map(role => (
                        <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Employee ID</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="EMP-001"
                      value={newStaff.employeeId}
                      onChange={(e) => setNewStaff({...newStaff, employeeId: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="+1 (555) 000-0000"
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Specialization</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="e.g. Cardiology"
                    value={newStaff.specialization}
                    onChange={(e) => setNewStaff({...newStaff, specialization: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 font-bold"
                >
                  Register Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
