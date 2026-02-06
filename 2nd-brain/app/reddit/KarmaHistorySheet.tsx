'use client';

import { useState } from 'react';
import { Download, Upload, Info, X } from 'lucide-react';

export default function KarmaHistorySheet() {
  const [showSheet, setShowSheet] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleExportTemplate = () => {
    // Create template data
    const headers = ['Date', 'Username', 'Karma', 'Notes'];
    const sampleData = [
      ['2026-02-01', 'username1', '1250', 'Initial tracking'],
      ['2026-02-03', 'username1', '1300', ''],
      ['2026-02-01', 'username2', '800', 'Initial tracking'],
      ['2026-02-03', 'username2', '825', ''],
    ];
    
    // Convert to CSV
    const csvContent = [
      headers.join(','),
      ...sampleData.map(row => row.join(','))
    ].join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'karma_history_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      setStatus('idle');
      setMessage('Processing file...');
      
      const text = await file.text();
      const lines = text.split('\n').filter(Boolean);
      const headers = lines[0].split(',');
      
      // Validate headers
      const requiredColumns = ['Date', 'Username', 'Karma'];
      const missingColumns = requiredColumns.filter(col => 
        !headers.some(h => h.trim().toLowerCase() === col.toLowerCase())
      );
      
      if (missingColumns.length > 0) {
        setStatus('error');
        setMessage(`Missing required columns: ${missingColumns.join(', ')}`);
        return;
      }
      
      // Parse data
      const data = lines.slice(1).map(line => {
        const values = line.split(',');
        return {
          date: values[0]?.trim() || '',
          username: values[1]?.trim() || '',
          karma: parseInt(values[2]?.trim() || '0', 10),
          notes: values[3]?.trim() || '',
        };
      }).filter(row => row.date && row.username);
      
      if (data.length === 0) {
        setStatus('error');
        setMessage('No valid data rows found in file');
        return;
      }
      
      // Show success with count
      setStatus('success');
      setMessage(`Successfully processed ${data.length} karma history records. Upload this to Google Sheet's "KarmaHistory" tab.`);
      
      // Reset file input
      event.target.value = '';
      
    } catch (err) {
      setStatus('error');
      setMessage('Error processing file: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <>
      <button
        onClick={() => setShowSheet(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white p-3 rounded-2xl shadow-lg shadow-purple-500/20 transition-all duration-200 hover:shadow-purple-500/30"
        title="Karma History Tools"
      >
        <Upload size={20} />
      </button>
      
      {showSheet && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#2a2a4e]/30 flex items-center justify-between">
              <h3 className="font-semibold text-white">Karma History Tools</h3>
              <button 
                onClick={() => {
                  setShowSheet(false);
                  setStatus('idle');
                  setMessage('');
                }}
                className="text-gray-500 hover:text-gray-300 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-5">
              <div className="bg-white/[0.03] border border-[#2a2a4e]/40 rounded-xl p-4 mb-4">
                <div className="flex items-start gap-3">
                  <Info size={18} className="text-purple-400 mt-0.5 flex-shrink-0" />
                  <div className="text-[13px] text-gray-300">
                    <p className="mb-2">
                      The Karma History chart requires a &quot;KarmaHistory&quot; sheet in your Google Spreadsheet with these columns:
                    </p>
                    <ul className="list-disc list-inside mb-2 space-y-1 text-gray-400">
                      <li>Date (YYYY-MM-DD format)</li>
                      <li>Username</li>
                      <li>Karma (numeric)</li>
                      <li>Notes (optional)</li>
                    </ul>
                    <p className="text-gray-400">
                      Track karma over time to visualize growth and detect problems.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={handleExportTemplate}
                  className="w-full flex items-center justify-center gap-2 bg-white/[0.03] border border-[#2a2a4e]/60 rounded-xl py-3 px-4 text-gray-300 hover:border-purple-500/40 hover:bg-white/[0.05] transition-all duration-200"
                >
                  <Download size={18} />
                  <span>Download Template CSV</span>
                </button>
                
                <label className="w-full flex items-center justify-center gap-2 bg-white/[0.03] border border-[#2a2a4e]/60 rounded-xl py-3 px-4 text-gray-300 hover:border-purple-500/40 hover:bg-white/[0.05] transition-all duration-200 cursor-pointer">
                  <Upload size={18} />
                  <span>Validate CSV File</span>
                  <input 
                    type="file" 
                    accept=".csv" 
                    className="hidden"
                    onChange={handleImport}
                  />
                </label>
              </div>
              
              {message && (
                <div className={`mt-4 p-3 rounded-xl text-[13px] ${
                  status === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/30' :
                  status === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
                  'bg-white/[0.03] text-gray-300 border border-[#2a2a4e]/40'
                }`}>
                  {message}
                </div>
              )}
              
              <div className="mt-4 text-[11px] text-gray-500">
                <p>
                  Tip: Create a &quot;KarmaHistory&quot; sheet in your Google Spreadsheet and manually enter data, 
                  or use the template to prepare data in bulk.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
