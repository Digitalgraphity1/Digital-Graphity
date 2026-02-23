import React, { useEffect, useState } from 'react';
import { FileText, Search, Calendar, User, MapPin, ChevronRight, Eye, Printer, Trash2, Download } from 'lucide-react';
import { Bill } from '../types';
import { format } from 'date-fns';
import InvoicePreview from './InvoicePreview';

export default function BillHistory() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBillId, setSelectedBillId] = useState<number | null>(null);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const response = await fetch('/api/bills');
      const data = await response.json();
      setBills(data);
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (bills.length === 0) return;

    const headers = [
      'Bill Number', 'Date', 'Customer Name', 'Contact', 'Vehicle', 'Vehicle Number', 
      'Driver', 'From', 'To', 'Start KM', 'End KM', 'Total KM', 'Rate', 'Total Amount'
    ];

    const csvRows = [
      headers.join(','),
      ...bills.map(bill => [
        `"${bill.bill_number}"`,
        `"${bill.trip_date}"`,
        `"${bill.customer_name}"`,
        `"${bill.customer_contact}"`,
        `"${bill.vehicle_type}"`,
        `"${bill.vehicle_number}"`,
        `"${bill.driver_name}"`,
        `"${bill.pickup_location}"`,
        `"${bill.drop_location}"`,
        bill.start_km,
        bill.end_km,
        bill.total_km,
        bill.rate_per_km,
        bill.total_amount
      ].join(','))
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ShreeShyam_Bills_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredBills = bills.filter(bill => 
    bill.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bill.bill_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bill.vehicle_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedBillId) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-900">View Invoice</h2>
          <button 
            onClick={() => setSelectedBillId(null)}
            className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Back to History
          </button>
        </div>
        <InvoicePreview billId={selectedBillId} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Billing History</h2>
          <p className="text-slate-500">View and manage all your past invoices</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={18} />
            Export CSV
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, bill #, or vehicle..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl w-full md:w-80 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : filteredBills.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-20 text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
            <FileText size={32} />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No bills found</h3>
          <p className="text-slate-500">Try adjusting your search or create a new bill</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredBills.map((bill) => (
            <div 
              key={bill.id}
              className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-indigo-200 hover:shadow-md transition-all group cursor-pointer"
              onClick={() => setSelectedBillId(bill.id!)}
            >
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <FileText size={24} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">
                      {bill.bill_number}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar size={12} />
                      {format(new Date(bill.trip_date), 'dd MMM yyyy')}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 truncate">{bill.customer_name}</h4>
                  <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {bill.pickup_location} → {bill.drop_location}
                    </span>
                    <span className="font-medium text-slate-700">{bill.vehicle_number}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0">
                  <div className="text-right">
                    <p className="text-xs text-slate-400 font-bold uppercase">Amount</p>
                    <p className="text-lg font-black text-slate-900">₹{bill.total_amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                      <Printer size={18} />
                    </button>
                    <ChevronRight className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" size={20} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
