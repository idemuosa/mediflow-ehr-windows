import React, { useState } from 'react';
import { useEHR } from './useEHR';
import { Pill, FlaskConical, Plus, Search, Trash2, Package, Activity } from 'lucide-react';

export default function InventoryDashboard() {
  const { drugInventory, testInventory, addDrugToInventory, addTestToInventory } = useEHR();
  const [activeTab, setActiveTab] = useState<'drugs' | 'tests'>('drugs');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [newDrug, setNewDrug] = useState({
    name: '',
    category: 'Analgesic',
    stock: 0,
    unit: 'Tablets',
    price: 0,
    expiryDate: Date.now() + (365 * 24 * 60 * 60 * 1000) // Default 1 year
  });

  const [newTest, setNewTest] = useState({
    name: '',
    department: 'lab' as 'lab' | 'radiology',
    price: 0
  });

  const handleAddDrug = async (e: React.FormEvent) => {
    e.preventDefault();
    await addDrugToInventory(newDrug);
    setNewDrug({ 
      name: '', 
      category: 'Analgesic', 
      stock: 0, 
      unit: 'Tablets', 
      price: 0,
      expiryDate: Date.now() + (365 * 24 * 60 * 60 * 1000)
    });
  };

  const handleAddTest = async (e: React.FormEvent) => {
    e.preventDefault();
    await addTestToInventory(newTest);
    setNewTest({ name: '', department: 'lab', price: 0 });
  };

  const filteredDrugs = drugInventory.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || d.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  const filteredTests = testInventory.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Hospital Inventory Management</h2>
      </div>

      <div className="flex border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('drugs')}
          className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'drugs' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <div className="flex items-center gap-2">
            <Pill size={18} />
            Drug Inventory
          </div>
        </button>
        <button 
          onClick={() => setActiveTab('tests')}
          className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'tests' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <div className="flex items-center gap-2">
            <FlaskConical size={18} />
            Investigation Catalog
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Plus size={20} className={activeTab === 'drugs' ? 'text-emerald-500' : 'text-blue-500'} />
              Add New {activeTab === 'drugs' ? 'Drug' : 'Test'}
            </h3>
            
            {activeTab === 'drugs' ? (
              <form onSubmit={handleAddDrug} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Drug Name</label>
                  <input 
                    required
                    value={newDrug.name}
                    onChange={e => setNewDrug({...newDrug, name: e.target.value})}
                    className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Paracetamol"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                  <select 
                    value={newDrug.category}
                    onChange={e => setNewDrug({...newDrug, category: e.target.value})}
                    className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option>Analgesic</option>
                    <option>Antibiotic</option>
                    <option>Antimalarial</option>
                    <option>Antihypertensive</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Stock</label>
                    <input 
                      type="number"
                      value={newDrug.stock}
                      onChange={e => setNewDrug({...newDrug, stock: parseInt(e.target.value)})}
                      className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Price</label>
                    <input 
                      type="number"
                      value={newDrug.price}
                      onChange={e => setNewDrug({...newDrug, price: parseFloat(e.target.value)})}
                      className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Expiry Date</label>
                  <input 
                    type="date"
                    onChange={e => setNewDrug({...newDrug, expiryDate: new Date(e.target.value).getTime()})}
                    className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <button type="submit" className="w-full bg-emerald-600 text-white py-2 rounded-md hover:bg-emerald-700 font-bold transition-colors">
                  Add to Inventory
                </button>
              </form>
            ) : (
              <form onSubmit={handleAddTest} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Test Name</label>
                  <input 
                    required
                    value={newTest.name}
                    onChange={e => setNewTest({...newTest, name: e.target.value})}
                    className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. Malaria RDT"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                  <select 
                    value={newTest.department}
                    onChange={e => setNewTest({...newTest, department: e.target.value as any})}
                    className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="lab">Laboratory</option>
                    <option value="radiology">Radiology</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Price</label>
                  <input 
                    type="number"
                    value={newTest.price}
                    onChange={e => setNewTest({...newTest, price: parseFloat(e.target.value)})}
                    className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 font-bold transition-colors">
                  Add to Catalog
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="flex gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3 flex-1">
              <Search size={20} className="text-slate-400" />
              <input 
                type="text"
                placeholder={`Search ${activeTab === 'drugs' ? 'drugs' : 'tests'}...`}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-transparent outline-none text-slate-700 font-medium"
              />
            </div>
            {activeTab === 'drugs' && (
              <select 
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 text-slate-700 font-medium outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option>All Categories</option>
                <option>Analgesic</option>
                <option>Antibiotic</option>
                <option>Antimalarial</option>
                <option>Antihypertensive</option>
                <option>Other</option>
              </select>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-wider font-bold">
                  <th className="px-6 py-3">Item Details</th>
                  <th className="px-6 py-3">{activeTab === 'drugs' ? 'Category' : 'Department'}</th>
                  <th className="px-6 py-3">{activeTab === 'drugs' ? 'Stock & Expiry' : 'Price'}</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeTab === 'drugs' ? (
                  filteredDrugs.map(drug => (
                    <tr key={drug.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{drug.name}</div>
                        <div className="text-xs text-slate-400">{drug.unit}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold uppercase">
                          {drug.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className={`font-mono font-bold ${drug.stock < 10 ? 'text-red-600' : 'text-slate-700'}`}>
                            {drug.stock} in stock
                          </span>
                          <span className={`text-[10px] font-bold ${drug.expiryDate < Date.now() + (30 * 24 * 60 * 60 * 1000) ? 'text-red-500' : 'text-slate-400'}`}>
                            Exp: {new Date(drug.expiryDate).toLocaleDateString()}
                          </span>
                          <span className="text-[10px] text-slate-400">Price: ₦{drug.price}</span>
                          <span className="text-[10px] text-slate-400 italic">Restocked: {new Date(drug.restockDate).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-slate-400 hover:text-red-600 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  filteredTests.map(test => (
                    <tr key={test.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{test.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${test.department === 'lab' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
                          {test.department}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-slate-700">₦{test.price}</span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-slate-400 hover:text-red-600 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
                {(activeTab === 'drugs' ? filteredDrugs : filteredTests).length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                      No items found in inventory.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
