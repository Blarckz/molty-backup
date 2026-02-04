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
        className="fixed bottom-6 right-6 bg-[#238636] hover:bg-[#2ea043] text-white p-3 rounded-full shadow-lg transition-colors"
        title="Karma History Tools"
      >
        <Upload size={20} />
      </button>
      
      {showSheet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#21262d] flex items-center justify-between">
              <h3 className="font-semibold text-[#e6edf3]">Karma History Tools</h3>
              <button 
                onClick={() => {
                  setShowSheet(false);
                  setStatus('idle');
                  setMessage('');
                }}
                className="text-[#8b949e] hover:text-[#c9d1d9]"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-4">
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-3 mb-4">
                <div className="flex items-start gap-3">
                  <Info size={18} className="text-[#58a6ff] mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-[#c9d1d9]">
                    <p className="mb-2">
                      The Karma History chart requires a "KarmaHistory" sheet in your Google Spreadsheet with these columns:
                    </p>
                    <ul className="list-disc list-inside mb-2 space-y-1">
                      <li>Date (YYYY-MM-DD format)</li>
                      <li>Username</li>
                      <li>Karma (numeric)</li>
                      <li>Notes (optional)</li>
                    </ul>
                    <p>
                      Track karma over time to visualize growth and detect problems.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={handleExportTemplate}
                  className="w-full flex items-center justify-center gap-2 bg-[#0d1117] border border-[#30363d] rounded-lg py-3 px-4 text-[#c9d1d9] hover:border-[#58a6ff] transition-colors"
                >
                  <Download size={18} />
                  <span>Download Template CSV</span>
                </button>
                
                <label className="w-full flex items-center justify-center gap-2 bg-[#0d1117] border border-[#30363d] rounded-lg py-3 px-4 text-[#c9d1d9] hover:border-[#58a6ff] transition-colors cursor-pointer">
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
                <div className={`mt-4 p-3 rounded text-sm ${
                  status === 'success' ? 'bg-[#132e21] text-[#3fb950] border border-[#238636]' :
                  status === 'error' ? 'bg-[#3b1619] text-[#f85149] border border-[#da3633]' :
                  'bg-[#0d1117] text-[#c9d1d9] border border-[#30363d]'
                }`}>
                  {message}
                </div>
              )}
              
              <div className="mt-4 text-xs text-[#8b949e]">
                <p>
                  Tip: Create a "KarmaHistory" sheet in your Google Spreadsheet and manually enter data, 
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