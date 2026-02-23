import React, { useState, useEffect } from 'react';
import { Save, User, Car, MapPin, IndianRupee, Search, Plus, Trash2 } from 'lucide-react';
import { BillFormData, Customer, Vehicle, Driver } from '../types';
import InvoicePreview from './InvoicePreview';
import { cn } from '../lib/utils';

interface Props {
  onBillSaved: () => void;
}

const initialData: BillFormData = {
  customerName: '',
  customerContact: '',
  customerAddress: '',
  vehicleType: 'Sedan',
  vehicleNumber: '',
  driverName: '',
  tripDate: new Date().toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0],
  pickupLocation: '',
  viaLocations: [],
  dropLocation: '',
  startKm: 0,
  endKm: 0,
  totalKm: 0,
  ratePerKm: 12,
  minKm: 250,
  driverAllowance: 300,
  tollCharges: 0,
  parkingCharges: 0,
  stateTax: 0,
  otherCharges: 0,
  totalAmount: 0,
};

export default function BillForm({ onBillSaved }: Props) {
  const [formData, setFormData] = useState<BillFormData>(initialData);
  const [showPreview, setShowPreview] = useState(false);
  const [savedBillId, setSavedBillId] = useState<number | null>(null);
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  useEffect(() => {
    fetch('/api/customers').then(res => res.json()).then(setCustomers);
    fetch('/api/vehicles').then(res => res.json()).then(setVehicles);
    fetch('/api/drivers').then(res => res.json()).then(setDrivers);
  }, []);

  useEffect(() => {
    const totalKm = Math.max(0, formData.endKm - formData.startKm);
    
    // Calculate days
    const start = new Date(formData.tripDate);
    const end = new Date(formData.endDate || formData.tripDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    const effectiveMinKm = formData.minKm * diffDays;
    const effectiveKm = Math.max(totalKm, effectiveMinKm);
    const kmCharges = effectiveKm * formData.ratePerKm;
    
    const total = kmCharges + 
                  (Number(formData.driverAllowance) * diffDays) + 
                  Number(formData.tollCharges) + 
                  Number(formData.parkingCharges) + 
                  Number(formData.stateTax) + 
                  Number(formData.otherCharges);
    
    setFormData(prev => ({ ...prev, totalKm, totalAmount: total }));
  }, [
    formData.startKm, 
    formData.endKm, 
    formData.ratePerKm, 
    formData.minKm, 
    formData.driverAllowance, 
    formData.tollCharges, 
    formData.parkingCharges, 
    formData.stateTax, 
    formData.otherCharges,
    formData.tripDate,
    formData.endDate
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSelectCustomer = (c: Customer) => {
    setFormData(prev => ({
      ...prev,
      customerId: c.id,
      customerName: c.name,
      customerContact: c.contact,
      customerAddress: c.address
    }));
  };

  const handleSelectVehicle = (v: Vehicle) => {
    setFormData(prev => ({
      ...prev,
      vehicleId: v.id,
      vehicleType: v.type,
      vehicleNumber: v.registration_number
    }));
  };

  const handleSelectDriver = (d: Driver) => {
    setFormData(prev => ({
      ...prev,
      driverId: d.id,
      driverName: d.name
    }));
  };

  const addViaLocation = () => {
    setFormData(prev => ({
      ...prev,
      viaLocations: [...prev.viaLocations, '']
    }));
  };

  const removeViaLocation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      viaLocations: prev.viaLocations.filter((_, i) => i !== index)
    }));
  };

  const handleViaLocationChange = (index: number, value: string) => {
    const newViaLocations = [...formData.viaLocations];
    newViaLocations[index] = value;
    setFormData(prev => ({
      ...prev,
      viaLocations: newViaLocations
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log('Submitting bill data:', formData);
      const response = await fetch('/api/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        console.log('Bill saved successfully:', data);
        setSavedBillId(data.id);
        setShowPreview(true);
      } else {
        console.error('Server error saving bill:', data);
        alert(`Error: ${data.error || 'Failed to save bill'}`);
      }
    } catch (error) {
      console.error('Network error saving bill:', error);
      alert('Network error. Please check if the server is running.');
    }
  };

  if (showPreview && savedBillId) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-900">Invoice Preview</h2>
          <button 
            onClick={() => {
              setShowPreview(false);
              onBillSaved();
            }}
            className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
        <InvoicePreview billId={savedBillId} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Customer & Vehicle */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Details */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-indigo-600">
                <User size={20} />
                <h3 className="font-semibold uppercase tracking-wider text-xs">Customer Information</h3>
              </div>
              <div className="relative group">
                <button type="button" className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                  <Search size={14} /> Select Existing
                </button>
                <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-50 hidden group-hover:block max-h-48 overflow-y-auto">
                  {customers.map(c => (
                    <button key={c.id} type="button" onClick={() => handleSelectCustomer(c)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 border-b border-slate-100 last:border-0">
                      <p className="font-bold">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.contact}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Customer Name</label>
                <input required name="customerName" value={formData.customerName} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="Enter name" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Contact Number</label>
                <input required name="customerContact" value={formData.customerContact} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="Enter phone" />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Address</label>
                <textarea name="customerAddress" value={formData.customerAddress} onChange={handleChange} rows={2} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none" placeholder="Enter customer address" />
              </div>
            </div>
          </section>

          {/* Vehicle & Trip Details */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-indigo-600">
                <Car size={20} />
                <h3 className="font-semibold uppercase tracking-wider text-xs">Vehicle & Trip Details</h3>
              </div>
              <div className="flex gap-4">
                <div className="relative group">
                  <button type="button" className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                    <Car size={14} /> Select Vehicle
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-50 hidden group-hover:block max-h-48 overflow-y-auto">
                    {vehicles.map(v => (
                      <button key={v.id} type="button" onClick={() => handleSelectVehicle(v)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 border-b border-slate-100 last:border-0">
                        <p className="font-bold">{v.registration_number}</p>
                        <p className="text-xs text-slate-500">{v.type}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative group">
                  <button type="button" className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                    <User size={14} /> Select Driver
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-50 hidden group-hover:block max-h-48 overflow-y-auto">
                    {drivers.map(d => (
                      <button key={d.id} type="button" onClick={() => handleSelectDriver(d)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 border-b border-slate-100 last:border-0">
                        <p className="font-bold">{d.name}</p>
                        <p className="text-xs text-slate-500">{d.contact}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Vehicle Type</label>
                <select name="vehicleType" value={formData.vehicleType} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all">
                  <option>Sedan</option>
                  <option>SUV</option>
                  <option>Tempo Traveller</option>
                  <option>Bus</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Vehicle Number</label>
                <input required name="vehicleNumber" value={formData.vehicleNumber} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="RJ 14 AB 1234" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Driver Name</label>
                <input required name="driverName" value={formData.driverName} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="Enter driver name" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Start Date</label>
                <input required type="date" name="tripDate" value={formData.tripDate} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">End Date</label>
                <input required type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Pickup Location</label>
                <input required name="pickupLocation" value={formData.pickupLocation} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="From" />
              </div>
              
              {formData.viaLocations.map((via, index) => (
                <div key={index} className="space-y-1 relative">
                  <label className="text-xs font-medium text-slate-500 uppercase">Via Location {index + 1}</label>
                  <div className="flex gap-2">
                    <input 
                      required 
                      value={via} 
                      onChange={(e) => handleViaLocationChange(index, e.target.value)} 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                      placeholder="Via" 
                    />
                    <button 
                      type="button" 
                      onClick={() => removeViaLocation(index)}
                      className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="md:col-span-3">
                <button 
                  type="button" 
                  onClick={addViaLocation}
                  className="flex items-center gap-2 text-xs font-bold text-indigo-600 hover:underline"
                >
                  <Plus size={14} /> Add Via Location
                </button>
              </div>

              <div className="space-y-1 md:col-span-3">
                <label className="text-xs font-medium text-slate-500 uppercase">Drop Location</label>
                <input required name="dropLocation" value={formData.dropLocation} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="To" />
              </div>
            </div>
          </section>

          {/* KM Reading */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-6 text-indigo-600">
              <MapPin size={20} />
              <h3 className="font-semibold uppercase tracking-wider text-xs">Kilometer Reading</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Starting KM</label>
                <input type="number" name="startKm" value={formData.startKm} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Closing KM</label>
                <input type="number" name="endKm" value={formData.endKm} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Total KM</label>
                <div className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-bold text-indigo-600">
                  {formData.totalKm} KM
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Billing Calculations */}
        <div className="space-y-6">
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
            <div className="flex items-center gap-2 mb-6 text-indigo-600">
              <IndianRupee size={20} />
              <h3 className="font-semibold uppercase tracking-wider text-xs">Billing & Rates</h3>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Rate / KM</label>
                  <input type="number" name="ratePerKm" value={formData.ratePerKm} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Min KM / Day</label>
                  <input type="number" name="minKm" value={formData.minKm} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Driver Allowance (Batta) / Day</label>
                <input type="number" name="driverAllowance" value={formData.driverAllowance} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Toll Charges</label>
                  <input type="number" name="tollCharges" value={formData.tollCharges} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Parking</label>
                  <input type="number" name="parkingCharges" value={formData.parkingCharges} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">State Tax</label>
                  <input type="number" name="stateTax" value={formData.stateTax} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Other</label>
                  <input type="number" name="otherCharges" value={formData.otherCharges} onChange={handleChange} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 mt-6">
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-bold">Total Amount</p>
                    <p className="text-3xl font-black text-slate-900">₹{formData.totalAmount.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Effective KM</p>
                    <p className="text-sm font-bold text-indigo-600">
                      {Math.max(formData.totalKm, formData.minKm * (Math.ceil(Math.abs(new Date(formData.endDate || formData.tripDate).getTime() - new Date(formData.tripDate).getTime()) / (1000 * 60 * 60 * 24)) + 1))} KM
                    </p>
                  </div>
                </div>

                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                  <Save size={20} />
                  Generate & Save Bill
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
