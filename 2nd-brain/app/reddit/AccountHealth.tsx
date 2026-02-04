'use client';

import { useState } from 'react';
import { Shield, AlertTriangle, Check, AlertCircle, Clock } from 'lucide-react';

type Account = {
  username: string;
  status: string;
  karma: number;
  postKarma: number;
  commentKarma: number;
  lastChecked: string;
  notes?: string;
  
  // Added fields for health metrics
  lastPostDate?: string;
  shadowbanRisk?: 'low' | 'medium' | 'high';
  restrictionStatus?: 'none' | 'warned' | 'restricted';
  healthScore?: number; // 0-100
  inactivityDays?: number;
};

export default function AccountHealth({
  accounts,
  title = 'Account Health',
}: {
  accounts: Account[];
  title?: string;
}) {
  const [filter, setFilter] = useState<'all' | 'risk' | 'healthy'>('all');
  const [sortBy, setSortBy] = useState<'health' | 'karma' | 'activity'>('health');
  
  // Process account data
  const processedAccounts = accounts.map(account => {
    // Calculate days since last activity
    const inactivityDays = account.inactivityDays ?? (() => {
      if (!account.lastPostDate) return 30; // Default if unknown
      
      const lastPost = new Date(account.lastPostDate);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - lastPost.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    })();
    
    // Determine shadowban risk if not provided
    const shadowbanRisk = account.shadowbanRisk ?? (() => {
      if (account.status.includes('shadow') || account.status.includes('banned')) {
        return 'high';
      }
      
      // Low post:karma ratio might indicate shadowban
      const postKarmaRatio = account.postKarma / Math.max(1, account.karma);
      if (postKarmaRatio < 0.1 && account.karma > 100) {
        return 'medium';
      }
      
      return 'low';
    })();
    
    // Calculate health score if not provided
    const healthScore = account.healthScore ?? (() => {
      let score = 100;
      
      // Deduct for status issues
      if (account.status.includes('banned') || account.status.includes('suspend')) {
        score -= 100;
      } else if (account.status.includes('warn') || account.status.includes('restrict')) {
        score -= 50;
      } else if (account.status !== 'live' && account.status !== 'active') {
        score -= 25;
      }
      
      // Deduct for shadowban risk
      if (shadowbanRisk === 'high') score -= 50;
      if (shadowbanRisk === 'medium') score -= 25;
      
      // Deduct for inactivity
      if (inactivityDays > 30) score -= 15;
      if (inactivityDays > 14) score -= 10;
      if (inactivityDays > 7) score -= 5;
      
      // Deduct for low karma
      if (account.karma < 100) score -= 10;
      
      return Math.max(0, Math.min(100, score));
    })();
    
    return {
      ...account,
      inactivityDays,
      shadowbanRisk,
      healthScore,
    };
  });
  
  // Filter accounts
  const filteredAccounts = processedAccounts.filter(account => {
    if (filter === 'all') return true;
    if (filter === 'risk' && account.healthScore < 75) return true;
    if (filter === 'healthy' && account.healthScore >= 75) return true;
    return false;
  });
  
  // Sort accounts
  const sortedAccounts = [...filteredAccounts].sort((a, b) => {
    if (sortBy === 'health') {
      return b.healthScore - a.healthScore;
    } else if (sortBy === 'karma') {
      return b.karma - a.karma;
    } else {
      return a.inactivityDays - b.inactivityDays;
    }
  });
  
  // Calculate overall stats
  const atRiskCount = processedAccounts.filter(a => a.healthScore < 75).length;
  const avgHealth = processedAccounts.reduce((sum, a) => sum + a.healthScore, 0) / Math.max(1, processedAccounts.length);
  const bannedCount = processedAccounts.filter(a => a.status.includes('ban') || a.status.includes('suspend')).length;
  
  // Helper function to get health indicator color
  const getHealthColor = (score: number) => {
    if (score >= 90) return 'text-[#3fb950]';
    if (score >= 75) return 'text-[#f0883e]';
    return 'text-[#f85149]';
  };

  return (
    <div className="bg-[#161b22] border border-[#21262d] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#21262d]">
        <h3 className="font-semibold text-[#e6edf3] mb-2">{title}</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-3">
            <div className="flex items-center gap-2 mb-1 text-[#8b949e]">
              <Shield size={16} />
              <span className="text-xs uppercase tracking-wider">Overall Health</span>
            </div>
            <div className="text-xl font-semibold text-[#e6edf3] mb-1">
              {Math.round(avgHealth)}%
            </div>
            <div className="w-full bg-[#21262d] rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${getHealthColor(avgHealth)}`}
                style={{ width: `${avgHealth}%`, backgroundColor: 'currentColor' }}
              ></div>
            </div>
          </div>
          
          <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-3">
            <div className="flex items-center gap-2 mb-1 text-[#8b949e]">
              <AlertTriangle size={16} />
              <span className="text-xs uppercase tracking-wider">At Risk</span>
            </div>
            <div className="text-xl font-semibold text-[#e6edf3]">
              {atRiskCount} <span className="text-sm text-[#8b949e]">accounts</span>
            </div>
            <div className="text-xs text-[#8b949e]">
              {Math.round((atRiskCount / Math.max(1, accounts.length)) * 100)}% of total
            </div>
          </div>
          
          <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-3">
            <div className="flex items-center gap-2 mb-1 text-[#8b949e]">
              <AlertCircle size={16} />
              <span className="text-xs uppercase tracking-wider">Banned</span>
            </div>
            <div className="text-xl font-semibold text-[#e6edf3]">
              {bannedCount} <span className="text-sm text-[#8b949e]">accounts</span>
            </div>
            <div className="text-xs text-[#8b949e]">
              {Math.round((bannedCount / Math.max(1, accounts.length)) * 100)}% of total
            </div>
          </div>
        </div>
      </div>
      
      <div className="px-4 py-3 border-b border-[#21262d] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-1 text-xs rounded-md ${filter === 'all' ? 'bg-[#0d1117] border border-[#30363d] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
          >
            All Accounts
          </button>
          <button
            onClick={() => setFilter('risk')}
            className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${filter === 'risk' ? 'bg-[#0d1117] border border-[#30363d] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
          >
            <AlertTriangle size={12} />
            At Risk
          </button>
          <button
            onClick={() => setFilter('healthy')}
            className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${filter === 'healthy' ? 'bg-[#0d1117] border border-[#30363d] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
          >
            <Check size={12} />
            Healthy
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8b949e]">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#0d1117] text-[#c9d1d9] border border-[#30363d] rounded px-2 py-1 text-xs"
          >
            <option value="health">Health Score</option>
            <option value="karma">Karma</option>
            <option value="activity">Activity</option>
          </select>
        </div>
      </div>
      
      <div className="divide-y divide-[#21262d] max-h-96 overflow-y-auto">
        {sortedAccounts.map((account) => (
          <div key={account.username} className="px-4 py-2 hover:bg-[#1c2129] transition-colors">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[#e6edf3]">u/{account.username}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    account.status === 'live' || account.status === 'active' 
                      ? 'bg-[#0e3323] text-[#3fb950]' 
                      : 'bg-[#3b1619] text-[#f85149]'
                  }`}>
                    {account.status}
                  </span>
                </div>
                
                <div className="flex items-center gap-3 mt-1 text-xs">
                  <div className="flex items-center gap-1 text-[#8b949e]">
                    <Clock size={12} />
                    {account.inactivityDays} days
                  </div>
                  
                  {account.shadowbanRisk && (
                    <div className={`flex items-center gap-1 ${
                      account.shadowbanRisk === 'low' ? 'text-[#8b949e]' : 
                      account.shadowbanRisk === 'medium' ? 'text-[#f0883e]' : 
                      'text-[#f85149]'
                    }`}>
                      <AlertTriangle size={12} />
                      {account.shadowbanRisk === 'low' ? 'Low risk' : 
                        account.shadowbanRisk === 'medium' ? 'Medium risk' : 
                        'High risk'}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col items-end">
                <div className="font-mono text-[#e6edf3]">{account.karma.toLocaleString()}</div>
                <div className="text-xs text-[#8b949e]">karma</div>
              </div>
              
              <div className="w-10 h-10 relative flex-shrink-0">
                <div className="w-10 h-10 rounded-full border-2 border-[#21262d] flex items-center justify-center">
                  <div className={`text-sm font-semibold ${getHealthColor(account.healthScore)}`}>
                    {Math.round(account.healthScore)}
                  </div>
                </div>
                <svg viewBox="0 0 36 36" className="absolute top-0 left-0 w-10 h-10 -rotate-90">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke={account.healthScore >= 90 ? '#3fb950' : account.healthScore >= 75 ? '#f0883e' : '#f85149'}
                    strokeWidth="2"
                    strokeDasharray={`${account.healthScore}, 100`}
                  />
                </svg>
              </div>
            </div>
            
            {account.notes && (
              <div className="mt-1 text-xs text-[#8b949e] border-t border-[#21262d] pt-2">
                {account.notes}
              </div>
            )}
          </div>
        ))}
        
        {sortedAccounts.length === 0 && (
          <div className="px-4 py-6 text-center text-[#8b949e]">
            No accounts match the current filters
          </div>
        )}
      </div>
    </div>
  );
}