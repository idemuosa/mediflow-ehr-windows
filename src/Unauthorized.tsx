import React from 'react';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
      <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6 animate-pulse">
        <ShieldAlert size={48} />
      </div>
      
      <h2 className="text-3xl font-black text-slate-800 mb-2">Access Denied</h2>
      <p className="text-slate-500 max-w-md mb-8">
        You do not have the required professional permissions to access this department. 
        Please contact the hospital administrator if you believe this is an error.
      </p>

      <div className="flex gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
        >
          <ArrowLeft size={18} />
          Go Back
        </button>
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
        >
          <Home size={18} />
          Return Home
        </button>
      </div>

      <div className="mt-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 max-w-sm">
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2">Security Protocol</p>
        <p className="text-xs text-slate-500 leading-relaxed">
          All unauthorized access attempts are logged for security auditing purposes. 
          Your current session and IP address have been recorded.
        </p>
      </div>
    </div>
  );
}
