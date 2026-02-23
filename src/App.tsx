import React, { useState } from 'react';
import { Plus, History, FileText, Users, Car, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BillForm from './components/BillForm';
import BillHistory from './components/BillHistory';
import CustomerManagement from './components/CustomerManagement';
import VehicleDriverManagement from './components/VehicleDriverManagement';
import Settings from './components/Settings';
import { cn } from './lib/utils';

type Tab = 'new' | 'history' | 'customers' | 'fleet' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('new');

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans pb-24 md:pb-8">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="relative group">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md border border-slate-100 overflow-hidden p-1">
                  <div className="flex flex-col items-center justify-center leading-none font-black text-[10px]">
                    <span className="text-[#FF8A80]">SS</span>
                    <span className="text-[#0097A7]">TT</span>
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center text-[8px] text-white font-bold">
                  🦚
                </div>
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-[#0097A7]">SHREE SHYAM</h1>
                <p className="text-[10px] font-bold text-[#FF8A80] uppercase tracking-[0.2em]">Tours & Travels</p>
              </div>
            </div>
            
            <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('new')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                  activeTab === 'new' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <Plus size={18} />
                New Bill
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                  activeTab === 'history' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <History size={18} />
                History
              </button>
              <button
                onClick={() => setActiveTab('customers')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                  activeTab === 'customers' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <Users size={18} />
                Customers
              </button>
              <button
                onClick={() => setActiveTab('fleet')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                  activeTab === 'fleet' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <Car size={18} />
                Fleet & Crew
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                  activeTab === 'settings' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <SettingsIcon size={18} />
                Settings
              </button>
            </nav>

            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold text-slate-900">Admin Panel</p>
                <p className="text-xs text-slate-500">Billing System v1.1</p>
              </div>
              <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'new' && (
            <motion.div key="new-bill" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <BillForm onBillSaved={() => setActiveTab('history')} />
            </motion.div>
          )}
          {activeTab === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <BillHistory />
            </motion.div>
          )}
          {activeTab === 'customers' && (
            <motion.div key="customers" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <CustomerManagement />
            </motion.div>
          )}
          {activeTab === 'fleet' && (
            <motion.div key="fleet" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <VehicleDriverManagement />
            </motion.div>
          )}
          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <Settings />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Navigation */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 bg-white border border-slate-200 shadow-2xl rounded-2xl p-1 flex gap-1 z-50 overflow-x-auto max-w-[95vw]">
        <button
          onClick={() => setActiveTab('new')}
          className={cn("px-4 py-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 min-w-[70px]", activeTab === 'new' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-500")}
        >
          <Plus size={18} />
          New
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={cn("px-4 py-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 min-w-[70px]", activeTab === 'history' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-500")}
        >
          <History size={18} />
          History
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          className={cn("px-4 py-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 min-w-[70px]", activeTab === 'customers' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-500")}
        >
          <Users size={18} />
          Clients
        </button>
        <button
          onClick={() => setActiveTab('fleet')}
          className={cn("px-4 py-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 min-w-[70px]", activeTab === 'fleet' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-500")}
        >
          <Car size={18} />
          Fleet
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={cn("px-4 py-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 min-w-[70px]", activeTab === 'settings' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-500")}
        >
          <SettingsIcon size={18} />
          Settings
        </button>
      </div>
    </div>
  );
}
