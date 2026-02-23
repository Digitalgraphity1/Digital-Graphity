import React, { useState, useEffect } from 'react';
import { Car, User, Search, Plus, X, ShieldCheck, Hash, Users } from 'lucide-react';
import { Vehicle, Driver } from '../types';
import { cn } from '../lib/utils';

export default function VehicleDriverManagement() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'vehicles' | 'drivers'>('vehicles');
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [newVehicle, setNewVehicle] = useState<Vehicle>({ type: 'Sedan', registration_number: '', capacity: 4 });
  const [newDriver, setNewDriver] = useState<Driver>({ name: '', license_number: '', contact: '', photo: '', license_photo: '' });

  useEffect(() => {
    fetchVehicles();
    fetchDrivers();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'photo' | 'license_photo') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewDriver({ ...newDriver, [field]: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchVehicles = async () => {
    const res = await fetch('/api/vehicles');
    const data = await res.json();
    setVehicles(data);
  };

  const fetchDrivers = async () => {
    const res = await fetch('/api/drivers');
    const data = await res.json();
    setDrivers(data);
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/vehicles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVehicle)
    });
    if (res.ok) {
      setShowAddModal(false);
      setNewVehicle({ type: 'Sedan', registration_number: '', capacity: 4 });
      fetchVehicles();
    }
  };

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/drivers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newDriver)
    });
    if (res.ok) {
      setShowAddModal(false);
      setNewDriver({ name: '', license_number: '', contact: '', photo: '', license_photo: '' });
      fetchDrivers();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Fleet & Crew</h2>
          <p className="text-slate-500">Manage your vehicles and drivers</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveSubTab('vehicles')}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", activeSubTab === 'vehicles' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500")}
          >
            Vehicles
          </button>
          <button 
            onClick={() => setActiveSubTab('drivers')}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", activeSubTab === 'drivers' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500")}
          >
            Drivers
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
        >
          <Plus size={18} />
          {activeSubTab === 'vehicles' ? 'Add Vehicle' : 'Add Driver'}
        </button>
      </div>

      {activeSubTab === 'vehicles' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map(v => (
            <div key={v.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <Car size={20} />
                </div>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase">{v.type}</span>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-3">{v.registration_number}</h3>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Users size={14} />
                <span>Capacity: {v.capacity} Seater</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {drivers.map(d => (
            <div key={d.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <User size={20} />
                </div>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-3">{d.name}</h3>
              <div className="flex gap-4 mb-4">
                {d.photo && (
                  <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-100">
                    <img src={d.photo} alt={d.name} className="w-full h-full object-cover" />
                  </div>
                )}
                {d.license_photo && (
                  <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-100">
                    <img src={d.license_photo} alt="License" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p className="flex items-center gap-2"><ShieldCheck size={14} className="text-slate-400" /> License: {d.license_number}</p>
                <p className="flex items-center gap-2"><Hash size={14} className="text-slate-400" /> Contact: {d.contact}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg">{activeSubTab === 'vehicles' ? 'Add New Vehicle' : 'Add New Driver'}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={activeSubTab === 'vehicles' ? handleAddVehicle : handleAddDriver} className="p-6 space-y-4">
              {activeSubTab === 'vehicles' ? (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Vehicle Type</label>
                    <select
                      value={newVehicle.type}
                      onChange={e => setNewVehicle({...newVehicle, type: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option>Sedan</option>
                      <option>SUV</option>
                      <option>Tempo Traveller</option>
                      <option>Bus</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Registration Number</label>
                    <input
                      required
                      value={newVehicle.registration_number}
                      onChange={e => setNewVehicle({...newVehicle, registration_number: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="RJ 14 AB 1234"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Capacity (Seater)</label>
                    <input
                      type="number"
                      required
                      value={newVehicle.capacity}
                      onChange={e => setNewVehicle({...newVehicle, capacity: parseInt(e.target.value)})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Driver Name</label>
                    <input
                      required
                      value={newDriver.name}
                      onChange={e => setNewDriver({...newDriver, name: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="Enter full name"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">License Number</label>
                    <input
                      required
                      value={newDriver.license_number}
                      onChange={e => setNewDriver({...newDriver, license_number: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="DL-123456789"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Contact Number</label>
                    <input
                      required
                      value={newDriver.contact}
                      onChange={e => setNewDriver({...newDriver, contact: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">Driver Photo (Optional)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => handleFileUpload(e, 'photo')}
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">License Photo (Optional)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => handleFileUpload(e, 'license_photo')}
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                      />
                    </div>
                  </div>
                </>
              )}
              <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all mt-4">
                Save {activeSubTab === 'vehicles' ? 'Vehicle' : 'Driver'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
