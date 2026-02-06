'use client';

import { useState, useRef } from 'react';
import { Upload, CheckCircle, AlertCircle, Eye, Database, X, Check, RotateCcw, Download, ChevronRight, ChevronDown, Edit2 } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/app/components/ui';

type ParsedItem = {
  id: string;
  code?: string;
  description: string;
  unit?: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice?: number;
  category?: string;
  valid: boolean;
  merged?: boolean;
  parentId?: string;
  childIds?: string[];
  rowIndex?: number;
  rowSpan?: number;
  notes?: string;
  selected?: boolean;
};

type ParsedSheet = {
  name: string;
  items: ParsedItem[];
  valid: boolean;
  totalItems: number;
  validItems: number;
  totalPrice: number;
};

type UploadState = 'idle' | 'uploading' | 'parsing' | 'preview' | 'success' | 'error';

export default function TroskovnikParser() {
  const [state, setState] = useState<UploadState>('idle');
  const [message, setMessage] = useState('');
  const [sheets, setSheets] = useState<ParsedSheet[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<number>(0);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      return;
    }

    const file = files[0];
    
    // Check file type
    if (!file.name.endsWith('.xls') && !file.name.endsWith('.xlsx') && !file.name.endsWith('.csv')) {
      setMessage('Only Excel files (.xls, .xlsx) or CSV files are supported.');
      setState('error');
      return;
    }

    setState('uploading');
    setMessage(`Processing ${file.name}...`);

    // Simulate file upload and parsing
    setTimeout(() => {
      setState('parsing');
      setMessage('Analyzing file structure...');
      
      // Simulate parsing delay
      setTimeout(() => {
        // Create mock parsed data
        const mockSheets: ParsedSheet[] = [
          createMockSheet('Troškovnik', 35, 3),
          createMockSheet('Sheet2', 12, 0),
          createMockSheet('List3', 0, 0),
        ];
        
        setSheets(mockSheets);
        setSelectedSheet(0);
        setState('preview');
      }, 1500);
    }, 1000);
  };

  const createMockSheet = (name: string, itemCount: number, errorCount: number): ParsedSheet => {
    const items: ParsedItem[] = [];
    let totalPrice = 0;
    
    // Create some parent items
    for (let i = 0; i < itemCount; i++) {
      const hasChildren = Math.random() > 0.7;
      const isValid = Math.random() > (errorCount / itemCount);
      const price = Math.round(Math.random() * 10000) / 100;
      
      const item: ParsedItem = {
        id: `item_${i}`,
        code: `${i+1}`,
        description: isValid 
          ? `Item ${i+1} - ${getRandomDescription()}`
          : `INVALID FORMAT: ${getRandomDescription()}`,
        unit: isValid ? getRandomUnit() : undefined,
        quantity: isValid ? Math.round(Math.random() * 100) : undefined,
        unitPrice: isValid ? price : undefined,
        totalPrice: isValid ? price * (Math.round(Math.random() * 100)) : undefined,
        category: Math.random() > 0.5 ? getRandomCategory() : undefined,
        valid: isValid,
        childIds: hasChildren ? [] : undefined,
      };
      
      items.push(item);
      
      // Maybe add some children
      if (hasChildren) {
        const childCount = Math.floor(Math.random() * 3) + 1;
        for (let j = 0; j < childCount; j++) {
          const childIsValid = Math.random() > 0.1;
          const childPrice = Math.round(Math.random() * 1000) / 100;
          const childQuantity = Math.round(Math.random() * 50);
          
          const childItem: ParsedItem = {
            id: `item_${i}_${j}`,
            code: `${i+1}.${j+1}`,
            description: childIsValid
              ? `Sub-item ${j+1} - ${getRandomDescription()}`
              : `INVALID SUB-ITEM: ${getRandomDescription()}`,
            unit: childIsValid ? getRandomUnit() : undefined,
            quantity: childIsValid ? childQuantity : undefined,
            unitPrice: childIsValid ? childPrice : undefined,
            totalPrice: childIsValid ? childPrice * childQuantity : undefined,
            valid: childIsValid,
            parentId: item.id,
          };
          
          items.push(childItem);
          item.childIds?.push(childItem.id);
          
          if (childIsValid && childItem.totalPrice) {
            totalPrice += childItem.totalPrice;
          }
        }
      } else if (isValid && item.totalPrice) {
        totalPrice += item.totalPrice;
      }
    }
    
    return {
      name,
      items,
      valid: errorCount === 0,
      totalItems: items.length,
      validItems: items.filter(i => i.valid).length,
      totalPrice,
    };
  };
  
  const getRandomDescription = () => {
    const descriptions = [
      'Zemljani radovi - iskop tla',
      'Betoniranje temelja, beton C25/30',
      'Izrada oplate zidova',
      'Armatura, RA Φ12mm',
      'Šalovanje i armiranje ploče',
      'Dobava i ugradnja PVC stolarije',
      'Izrada krovišta sa pokrovom',
      'Žbukanje zidova i stropova',
      'Keramičarski radovi - podovi',
      'Soboslikarski radovi - bijela boja',
      'Elektroinstalacije - rasvjetna tijela',
      'Izrada pregradnih zidova, gips-karton',
      'Izolacijski radovi - hidroizolacija',
      'Postavljanje laminata',
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  };
  
  const getRandomUnit = () => {
    const units = ['kom', 'm', 'm²', 'm³', 'kg', 't', 'kpl'];
    return units[Math.floor(Math.random() * units.length)];
  };
  
  const getRandomCategory = () => {
    const categories = ['Zemljani radovi', 'Betonski radovi', 'Zidarski radovi', 'Krovopokrivački radovi', 'Stolarija', 'Instalacije'];
    return categories[Math.floor(Math.random() * categories.length)];
  };

  const resetUpload = () => {
    setState('idle');
    setMessage('');
    setSheets([]);
    setSelectedSheet(0);
    setExpandedItems({});
    setEditingItem(null);
    setSelectedItems([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const saveToProject = () => {
    setState('success');
    setMessage(`Successfully imported ${sheets[selectedSheet].validItems} cost items to your project.`);
  };

  const toggleExpand = (itemId: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };
  
  const toggleSelectItem = (itemId: string) => {
    setSelectedItems(prev => {
      const isSelected = prev.includes(itemId);
      if (isSelected) {
        return prev.filter(id => id !== itemId);
      } else {
        return [...prev, itemId];
      }
    });
  };
  
  const mergeSelectedItems = () => {
    if (selectedItems.length < 2) return;
    
    const parentId = selectedItems[0];
    const childIds = selectedItems.slice(1);
    
    setSheets(prev => {
      const newSheets = [...prev];
      const sheet = newSheets[selectedSheet];
      const items = [...sheet.items];
      
      // Update parent
      const parentIdx = items.findIndex(i => i.id === parentId);
      if (parentIdx === -1) return prev;
      
      const parent = {...items[parentIdx]};
      parent.childIds = parent.childIds || [];
      
      // Update children
      childIds.forEach(childId => {
        const childIdx = items.findIndex(i => i.id === childId);
        if (childIdx === -1) return;
        
        const child = {...items[childIdx]};
        child.parentId = parentId;
        parent.childIds?.push(childId);
        items[childIdx] = child;
      });
      
      // Save parent
      items[parentIdx] = parent;
      
      // Update sheet
      sheet.items = items;
      newSheets[selectedSheet] = sheet;
      
      return newSheets;
    });
    
    setSelectedItems([]);
  };
  
  const fixInvalidItems = () => {
    setSheets(prev => {
      const newSheets = [...prev];
      const sheet = newSheets[selectedSheet];
      const items = sheet.items.map(item => {
        if (!item.valid) {
          return {
            ...item,
            valid: true,
            unit: item.unit || 'kom',
            quantity: item.quantity || 1,
            unitPrice: item.unitPrice || 0,
            totalPrice: (item.quantity || 1) * (item.unitPrice || 0)
          };
        }
        return item;
      });
      
      sheet.items = items;
      sheet.validItems = items.filter(i => i.valid).length;
      sheet.valid = sheet.validItems === sheet.totalItems;
      
      return newSheets;
    });
  };

  return (
    <DashboardLayout title="Troškovnik Parser" subtitle="Import and parse cost estimates from Excel">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-white">Troškovnik Parser</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Import and parse cost estimates from Excel</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Link 
              href="/construction/erp"
              className="text-sm px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-md transition-colors"
            >
              Cancel
            </Link>
            
            {state === 'preview' && (
              <button 
                onClick={saveToProject}
                className="text-sm px-3 py-1.5 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-md transition-colors flex items-center gap-1"
              >
                <Database size={16} />
                <span>Save to Project</span>
              </button>
            )}
          </div>
        </div>
        
        {/* Uploader */}
        {state === 'idle' && (
          <div className="bg-white/[0.03] border border-dashed border-[#2a2a4e]/60 rounded-lg p-8 text-center">
            <input
              type="file"
              className="hidden"
              accept=".xls,.xlsx,.csv"
              onChange={handleFileUpload}
              ref={fileInputRef}
            />
            
            <Upload size={48} className="mx-auto mb-4 text-[var(--text-secondary)]" />
            <h2 className="text-lg font-medium text-white mb-2">Upload Troškovnik</h2>
            <p className="text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
              Drag and drop an Excel file, or click to browse. We'll parse the cost items and handle multi-row entries.
            </p>
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-md transition-colors"
            >
              Browse Files
            </button>
            
            <div className="mt-6 text-xs text-[var(--text-secondary)]">
              Supports .xls, .xlsx, and .csv formats
            </div>
          </div>
        )}
        
        {/* Loading States */}
        {(state === 'uploading' || state === 'parsing') && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <div className="flex items-center justify-center mb-4">
              <svg className="animate-spin h-8 w-8 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <h2 className="text-lg font-medium text-white mb-2">
              {state === 'uploading' ? 'Uploading File...' : 'Parsing Troškovnik...'}
            </h2>
            <p className="text-[var(--text-secondary)] max-w-md mx-auto">
              {message}
            </p>
          </div>
        )}
        
        {/* Success State */}
        {state === 'success' && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <CheckCircle size={48} className="mx-auto mb-4 text-green-400" />
            <h2 className="text-lg font-medium text-white mb-2">Import Successful</h2>
            <p className="text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
              {message}
            </p>
            
            <div className="flex items-center justify-center gap-3">
              <button 
                onClick={resetUpload}
                className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-md transition-colors"
              >
                Import Another
              </button>
              <Link 
                href="/construction/erp"
                className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-md transition-colors"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        )}
        
        {/* Error State */}
        {state === 'error' && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <AlertCircle size={48} className="mx-auto mb-4 text-red-400" />
            <h2 className="text-lg font-medium text-white mb-2">Import Failed</h2>
            <p className="text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
              {message}
            </p>
            
            <button 
              onClick={resetUpload}
              className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-md transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
        
        {/* Preview State */}
        {state === 'preview' && sheets.length > 0 && (
          <div className="space-y-6">
            {/* Tabs for sheets */}
            {sheets.length > 1 && (
              <div className="flex border-b border-[#2a2a4e]/45">
                {sheets.map((sheet, index) => (
                  <button
                    key={index}
                    className={`px-4 py-2 text-sm font-medium ${
                      selectedSheet === index 
                        ? 'text-white border-b-2 border-[#f78166] -mb-px' 
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-secondary)]'
                    }`}
                    onClick={() => setSelectedSheet(index)}
                  >
                    {sheet.name}
                    {!sheet.valid && (
                      <span className="ml-2 inline-block px-1.5 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">
                        {sheet.totalItems - sheet.validItems}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
            
            {/* Current Sheet Info */}
            <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-md font-medium text-white">{sheets[selectedSheet].name}</h2>
                  <div className="text-sm text-[var(--text-secondary)] mt-1">
                    {sheets[selectedSheet].totalItems} items found, {sheets[selectedSheet].validItems} valid
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {selectedItems.length > 1 && (
                    <button 
                      onClick={mergeSelectedItems}
                      className="text-xs px-2 py-1 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-md"
                    >
                      Merge Selected
                    </button>
                  )}
                  
                  {sheets[selectedSheet].validItems < sheets[selectedSheet].totalItems && (
                    <button 
                      onClick={fixInvalidItems}
                      className="text-xs px-2 py-1 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-md flex items-center gap-1"
                    >
                      <CheckCircle size={12} />
                      Fix Invalid Items
                    </button>
                  )}
                  
                  <button 
                    onClick={resetUpload}
                    className="text-xs px-2 py-1 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-md flex items-center gap-1"
                  >
                    <RotateCcw size={12} />
                    Reset
                  </button>
                  
                  <button 
                    className="text-xs px-2 py-1 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-md flex items-center gap-1"
                  >
                    <Download size={12} />
                    Export
                  </button>
                </div>
              </div>
              
              {/* Total */}
              <div className="mb-4 p-3 bg-transparent rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-[var(--text-secondary)]">Total Value</div>
                  <div className="text-lg font-semibold text-white">
                    {new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(sheets[selectedSheet].totalPrice)}
                  </div>
                </div>
              </div>
              
              {/* Items Table */}
              <div className="overflow-x-auto border border-[#2a2a4e]/45 rounded-lg">
                <table className="w-full min-w-full divide-y divide-[#21262d]">
                  <thead className="bg-transparent">
                    <tr>
                      <th className="w-8 px-2 py-3">
                        <input 
                          type="checkbox" 
                          className="h-4 w-4 rounded bg-white/[0.05] border-[#2a2a4e]/60 text-blue-400"
                        />
                      </th>
                      <th className="w-12 px-2 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        #
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        Description
                      </th>
                      <th className="w-16 px-3 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        Unit
                      </th>
                      <th className="w-20 px-3 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="w-28 px-3 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        Unit Price
                      </th>
                      <th className="w-28 px-3 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        Total
                      </th>
                      <th className="w-16 px-3 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-[#21262d]">
                    {sheets[selectedSheet].items.filter(item => !item.parentId).map((item) => (
                      <>
                        <tr key={item.id} className={`${item.valid ? '' : 'bg-red-500/5'} hover:bg-white/[0.04]`}>
                          <td className="px-2 py-3">
                            <input 
                              type="checkbox" 
                              className="h-4 w-4 rounded bg-white/[0.05] border-[#2a2a4e]/60 text-blue-400"
                              checked={selectedItems.includes(item.id)}
                              onChange={() => toggleSelectItem(item.id)}
                            />
                          </td>
                          <td className="px-2 py-3 text-sm text-[var(--text-secondary)] font-mono">
                            {item.code}
                          </td>
                          <td className="px-3 py-3 text-sm text-white">
                            <div className="flex items-center">
                              {(item.childIds && item.childIds.length > 0) && (
                                <button 
                                  onClick={() => toggleExpand(item.id)}
                                  className="mr-2 text-[var(--text-secondary)] hover:text-white"
                                >
                                  {expandedItems[item.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                </button>
                              )}
                              <div className={!item.valid ? 'text-red-400' : ''}>
                                {item.description}
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-sm text-[var(--text-secondary)]">
                            {item.unit || '—'}
                          </td>
                          <td className="px-3 py-3 text-sm text-[var(--text-secondary)]">
                            {item.quantity?.toLocaleString('hr-HR') || '—'}
                          </td>
                          <td className="px-3 py-3 text-sm text-[var(--text-secondary)]">
                            {item.unitPrice ? new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(item.unitPrice) : '—'}
                          </td>
                          <td className="px-3 py-3 text-sm font-medium text-white">
                            {item.totalPrice ? new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(item.totalPrice) : '—'}
                          </td>
                          <td className="px-3 py-3 text-sm text-[var(--text-secondary)]">
                            <div className="flex items-center space-x-1">
                              <button className="text-[var(--text-secondary)] hover:text-white p-1">
                                <Edit2 size={14} />
                              </button>
                              <button className="text-[var(--text-secondary)] hover:text-white p-1">
                                <Eye size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                        
                        {/* Child rows */}
                        {expandedItems[item.id] && item.childIds && item.childIds.map(childId => {
                          const childItem = sheets[selectedSheet].items.find(i => i.id === childId);
                          if (!childItem) return null;
                          
                          return (
                            <tr key={childItem.id} className={`bg-white/[0.03] ${childItem.valid ? '' : 'bg-red-500/5'}`}>
                              <td className="px-2 py-2">
                                <input 
                                  type="checkbox" 
                                  className="h-4 w-4 rounded bg-white/[0.05] border-[#2a2a4e]/60 text-blue-400"
                                  checked={selectedItems.includes(childItem.id)}
                                  onChange={() => toggleSelectItem(childItem.id)}
                                />
                              </td>
                              <td className="px-2 py-2 text-sm text-[var(--text-secondary)] font-mono">
                                {childItem.code}
                              </td>
                              <td className="px-3 py-2 text-sm text-[var(--text-secondary)]">
                                <div className="flex items-center ml-6">
                                  <div className={!childItem.valid ? 'text-red-400' : ''}>
                                    {childItem.description}
                                  </div>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-sm text-[var(--text-secondary)]">
                                {childItem.unit || '—'}
                              </td>
                              <td className="px-3 py-2 text-sm text-[var(--text-secondary)]">
                                {childItem.quantity?.toLocaleString('hr-HR') || '—'}
                              </td>
                              <td className="px-3 py-2 text-sm text-[var(--text-secondary)]">
                                {childItem.unitPrice ? new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(childItem.unitPrice) : '—'}
                              </td>
                              <td className="px-3 py-2 text-sm font-medium text-[var(--text-secondary)]">
                                {childItem.totalPrice ? new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(childItem.totalPrice) : '—'}
                              </td>
                              <td className="px-3 py-2 text-sm text-[var(--text-secondary)]">
                                <div className="flex items-center space-x-1">
                                  <button className="text-[var(--text-secondary)] hover:text-white p-1">
                                    <Edit2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex justify-end">
              <button 
                onClick={saveToProject}
                className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-md transition-colors flex items-center gap-2"
              >
                <Database size={16} />
                <span>Save to Project</span>
              </button>
            </div>
          </div>
        )}
    </DashboardLayout>
  );
}