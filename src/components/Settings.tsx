import React, { useState, useEffect } from 'react';
import { Database, Download, FileJson, FileSpreadsheet, AlertCircle, CheckCircle2, Cloud, RefreshCw } from 'lucide-react';

export default function Settings() {
  const [exporting, setExporting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [supabaseConfigured, setSupabaseConfigured] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/supabase/status')
      .then(res => res.json())
      .then(data => setSupabaseConfigured(data.configured))
      .catch(() => setSupabaseConfigured(false));
  }, []);

  const handleSupabaseSync = async () => {
    setSyncing(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch('/api/supabase/sync', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        setSuccess('Data synced to Supabase successfully');
      } else {
        setError(data.error || 'Sync failed');
      }
    } catch (err) {
      setError('Sync failed. Please check your connection.');
    } finally {
      setSyncing(false);
    }
  };

  const handleExportJSON = async () => {
    setExporting(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch('/api/export');
      const data = await response.json();
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shree_shyam_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setSuccess('Data exported successfully as JSON');
    } catch (err) {
      setError('Failed to export data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch('/api/export');
      const data = await response.json();
      
      // Export Bills to CSV
      if (data.bills && data.bills.length > 0) {
        const headers = Object.keys(data.bills[0]);
        const csvContent = [
          headers.join(','),
          ...data.bills.map((row: any) => headers.map(header => {
            const val = row[header];
            return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
          }).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `shree_shyam_bills_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      
      setSuccess('Data exported successfully as CSV');
    } catch (err) {
      setError('Failed to export CSV. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Data Management</h2>
        <p className="text-slate-500">Export and backup your application data locally</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
              <Cloud size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Supabase Cloud Backup</h3>
              <p className="text-xs text-slate-500">Sync your data to a free Supabase PostgreSQL database</p>
            </div>
          </div>
          {supabaseConfigured ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold">
              <CheckCircle2 size={14} />
              Configured
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold">
              <AlertCircle size={14} />
              Not Configured
            </div>
          )}
        </div>

        <div className="p-8 space-y-6">
          {!supabaseConfigured ? (
            <div className="space-y-4">
              <p className="text-slate-600 text-sm">
                To enable online storage, you need to set up a free project on <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold hover:underline">Supabase</a>.
              </p>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Setup Steps</h4>
                <ol className="list-decimal list-inside text-xs text-slate-600 space-y-2">
                  <li>Create a new project on Supabase.</li>
                  <li>Go to <strong>Project Settings</strong> &gt; <strong>API</strong>.</li>
                  <li>Copy <strong>Project URL</strong>, <strong>anon public key</strong>, and <strong>service_role secret</strong>.</li>
                  <li>Add them to your environment variables as <code>SUPABASE_URL</code>, <code>SUPABASE_ANON_KEY</code>, and <code>SUPABASE_SERVICE_ROLE_KEY</code>.</li>
                </ol>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">Cloud Sync</p>
                <p className="text-xs text-slate-500">Push all local data to your Supabase cloud database</p>
              </div>
              <button
                onClick={handleSupabaseSync}
                disabled={syncing}
                className="w-full md:w-auto px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RefreshCw size={18} className={syncing ? 'animate-spin' : ''} />
                {syncing ? 'Syncing...' : 'Sync to Cloud'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                <FileJson size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Full Backup (JSON)</h3>
                <p className="text-xs text-slate-500">Download all data including bills, customers, and fleet</p>
              </div>
            </div>
          </div>
          <div className="p-6 flex-grow flex flex-col justify-between">
            <p className="text-sm text-slate-600 mb-6">
              This creates a complete backup of your database. You can keep this file safe as a recovery point.
            </p>
            <button
              onClick={handleExportJSON}
              disabled={exporting}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download size={18} />
              {exporting ? 'Exporting...' : 'Download Backup'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                <FileSpreadsheet size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Excel Export (CSV)</h3>
                <p className="text-xs text-slate-500">Export your bills to a format compatible with Excel</p>
              </div>
            </div>
          </div>
          <div className="p-6 flex-grow flex flex-col justify-between">
            <p className="text-sm text-slate-600 mb-6">
              Export your billing history to a CSV file that you can open in Excel or Google Sheets for reporting.
            </p>
            <button
              onClick={handleExportCSV}
              disabled={exporting}
              className="w-full px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <FileSpreadsheet size={18} />
              {exporting ? 'Exporting...' : 'Export to CSV'}
            </button>
          </div>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl text-sm flex items-center gap-3">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-center gap-3">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
            <Database size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Cloud Storage Alternatives</h3>
            <p className="text-xs text-slate-500">Free options for off-site data storage</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <h4 className="font-bold text-slate-900 text-sm mb-1">Supabase (Recommended)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Supabase offers a generous free tier for PostgreSQL databases. It's a great alternative to Google Sheets if you want a real cloud database. You can connect it via their API.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <h4 className="font-bold text-slate-900 text-sm mb-1">MongoDB Atlas</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Provides a free 512MB cluster which is more than enough for thousands of invoices.
            </p>
          </div>
          <p className="text-[10px] text-slate-400 italic">
            Note: Your data is currently saved in a local SQLite database file (`billing.db`) which is completely free and private.
          </p>
        </div>
      </div>
    </div>
  );
}
