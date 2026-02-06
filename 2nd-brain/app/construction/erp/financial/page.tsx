'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, ArrowUp, ArrowDown, Building2, AlertCircle } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, Filler, ArcElement } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { DashboardLayout } from '@/app/components/ui';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

type Project = {
  id: string;
  name: string;
  shortCode: string;
  budget?: number;
  spent?: number;
  profit?: number;
  status: string;
};

type FinancialData = {
  projects: Project[];
  totalBudget: number;
  totalSpent: number;
  totalProfit: number;
  costBreakdown: {
    category: string;
    amount: number;
  }[];
  monthlyData: {
    month: string;
    income: number;
    expenses: number;
  }[];
};

function money(n?: number | null) {
  if (n === undefined || n === null) return '—';
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

function percentChange(current?: number, previous?: number) {
  if (!current || !previous) return null;
  return ((current - previous) / previous) * 100;
}

export default function FinancialDashboard() {
  const [data, setData] = useState<FinancialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    // This would be replaced with an actual API call
    // fetch('/api/construction/financial')
    //   .then(r => r.json())
    //   .then(data => {
    //     setData(data);
    //     setLoading(false);
    //   })
    //   .catch(() => setLoading(false));
    
    // For now, use mock data
    setTimeout(() => {
      setData({
        projects: [
          { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ', budget: 1985848, spent: 650000, profit: 215000, status: 'active' },
          { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT', budget: 3026364, spent: 750000, profit: 320000, status: 'active' },
          { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB', budget: 1250000, spent: 1200000, profit: 180000, status: 'active' },
          { id: 'rud', name: 'Rudarska škola', shortCode: 'RUD', budget: 850000, spent: 0, profit: 0, status: 'active' },
          { id: 'sdj', name: 'Sveti Đurđ', shortCode: 'SDJ', budget: 650000, spent: 620000, profit: 85000, status: 'active' },
        ],
        totalBudget: 7762212,
        totalSpent: 3220000,
        totalProfit: 800000,
        costBreakdown: [
          { category: 'Materials', amount: 1450000 },
          { category: 'Labor', amount: 980000 },
          { category: 'Subcontractors', amount: 520000 },
          { category: 'Equipment', amount: 180000 },
          { category: 'Other', amount: 90000 },
        ],
        monthlyData: [
          { month: '2025-09', income: 320000, expenses: 280000 },
          { month: '2025-10', income: 450000, expenses: 380000 },
          { month: '2025-11', income: 520000, expenses: 430000 },
          { month: '2025-12', income: 610000, expenses: 510000 },
          { month: '2026-01', income: 580000, expenses: 490000 },
          { month: '2026-02', income: 740000, expenses: 630000 },
        ]
      });
      setLoading(false);
    }, 500);
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Financial Dashboard" subtitle="Budget, costs, and profitability tracking">
        <div className="text-[var(--text-secondary)]">Loading financial data...</div>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout title="Financial Dashboard" subtitle="Budget, costs, and profitability tracking">
        <div className="text-[var(--text-secondary)]">Failed to load financial data</div>
      </DashboardLayout>
    );
  }

  // Calculate some additional metrics
  const lastMonthData = data.monthlyData[data.monthlyData.length - 2] || { income: 0, expenses: 0 };
  const currentMonthData = data.monthlyData[data.monthlyData.length - 1] || { income: 0, expenses: 0 };
  const incomeChange = percentChange(currentMonthData.income, lastMonthData.income);
  const expenseChange = percentChange(currentMonthData.expenses, lastMonthData.expenses);
  const totalProgress = data.totalBudget ? Math.round((data.totalSpent / data.totalBudget) * 100) : 0;

  // Prepare chart data
  const cashFlowLabels = data.monthlyData.map(d => {
    const [year, month] = d.month.split('-');
    return `${month}/${year.slice(2)}`;
  });

  const cashFlowData = {
    labels: cashFlowLabels,
    datasets: [
      {
        label: 'Income',
        data: data.monthlyData.map(d => d.income),
        borderColor: '#3fb950',
        backgroundColor: 'rgba(63, 185, 80, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Expenses',
        data: data.monthlyData.map(d => d.expenses),
        borderColor: '#f85149',
        backgroundColor: 'rgba(248, 81, 73, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const costBreakdownData = {
    labels: data.costBreakdown.map(d => d.category),
    datasets: [
      {
        data: data.costBreakdown.map(d => d.amount),
        backgroundColor: [
          '#3fb950',
          '#f85149',
          '#f0883e',
          '#58a6ff',
          '#d2a8ff',
          '#79c0ff',
        ],
        borderWidth: 1,
        borderColor: '#21262d',
      },
    ],
  };

  const projectBudgetData = {
    labels: data.projects.map(p => p.shortCode),
    datasets: [
      {
        label: 'Budget',
        data: data.projects.map(p => p.budget || 0),
        backgroundColor: '#58a6ff',
      },
      {
        label: 'Spent',
        data: data.projects.map(p => p.spent || 0),
        backgroundColor: '#f0883e',
      },
      {
        label: 'Profit',
        data: data.projects.map(p => p.profit || 0),
        backgroundColor: '#3fb950',
      },
    ],
  };

  return (
    <DashboardLayout title="Financial Dashboard" subtitle="Budget, costs, and profitability tracking">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-white">Financial Dashboard</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Budget, costs, and profitability tracking</p>
          </div>
          
          <div className="flex items-center text-sm bg-white/[0.03] border border-[#2a2a4e]/60 rounded-md overflow-hidden">
            <button 
              onClick={() => setTimeframe('month')}
              className={`px-3 py-1.5 ${timeframe === 'month' ? 'bg-transparent text-white' : 'text-[var(--text-secondary)]'}`}
            >
              Month
            </button>
            <button 
              onClick={() => setTimeframe('quarter')}
              className={`px-3 py-1.5 ${timeframe === 'quarter' ? 'bg-transparent text-white' : 'text-[var(--text-secondary)]'}`}
            >
              Quarter
            </button>
            <button 
              onClick={() => setTimeframe('year')}
              className={`px-3 py-1.5 ${timeframe === 'year' ? 'bg-transparent text-white' : 'text-[var(--text-secondary)]'}`}
            >
              Year
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            icon={<DollarSign size={18} className="text-green-400" />} 
            label="Total Budget" 
            value={money(data.totalBudget)}
            subtitle={`${totalProgress}% utilized`}
          />
          <StatCard 
            icon={<TrendingDown size={18} className="text-orange-400" />} 
            label="Total Spent" 
            value={money(data.totalSpent)}
            subtitle={`${currentMonthData.expenses > lastMonthData.expenses ? '+' : ''}${expenseChange?.toFixed(1)}% vs last month`}
          />
          <StatCard 
            icon={<TrendingUp size={18} className="text-green-400" />} 
            label="Income" 
            value={money(currentMonthData.income)}
            subtitle={`${incomeChange && incomeChange > 0 ? '+' : ''}${incomeChange?.toFixed(1)}% vs last month`}
          />
          <StatCard 
            icon={<BarChart3 size={18} className="text-green-400" />} 
            label="Profit" 
            value={money(data.totalProfit)}
            subtitle={`${Math.round((data.totalProfit / data.totalBudget) * 100)}% profit margin`}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Cash Flow */}
          <div className="lg:col-span-2 bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-white mb-4">Cash Flow</h2>
            <div className="h-64">
              <Line 
                data={cashFlowData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: {
                        color: 'rgba(139,148,158,0.8)',
                        usePointStyle: true,
                      },
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: 'rgba(42,42,78,0.3)',
                      },
                      border: {
                        color: 'rgba(42,42,78,0.5)',
                      },
                      ticks: {
                        color: 'rgba(139,148,158,0.8)',
                      },
                    },
                    x: {
                      grid: {
                        color: 'rgba(42,42,78,0.3)',
                      },
                      border: {
                        color: 'rgba(42,42,78,0.5)',
                      },
                      ticks: {
                        color: 'rgba(139,148,158,0.8)',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-white mb-4">Cost Breakdown</h2>
            <div className="h-64 flex items-center justify-center">
              <Doughnut 
                data={costBreakdownData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        color: 'rgba(139,148,158,0.8)',
                        usePointStyle: true,
                        boxWidth: 8,
                        padding: 10,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Project Budget Comparison */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <h2 className="text-sm font-semibold text-white mb-4">Project Budget Comparison</h2>
          <div className="h-64">
            <Bar 
              data={projectBudgetData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top',
                    labels: {
                      color: 'rgba(139,148,158,0.8)',
                      usePointStyle: true,
                    },
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    grid: {
                      color: 'rgba(42,42,78,0.3)',
                    },
                    border: {
                      color: 'rgba(42,42,78,0.5)',
                    },
                    ticks: {
                      color: 'rgba(139,148,158,0.8)',
                    },
                  },
                  x: {
                    grid: {
                      display: false,
                    },
                    border: {
                      color: 'rgba(42,42,78,0.5)',
                    },
                    ticks: {
                      color: 'rgba(139,148,158,0.8)',
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Projects Financial Status */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 overflow-hidden">
          <h2 className="text-sm font-semibold text-white mb-4">Projects Financial Status</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-full divide-y divide-[#21262d]">
              <thead className="bg-transparent">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Project</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Budget</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Spent</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Remaining</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Profit</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#21262d]">
                {data.projects.map(project => {
                  const remaining = project.budget && project.spent 
                    ? project.budget - project.spent 
                    : null;
                  const progress = project.budget && project.spent
                    ? Math.round((project.spent / project.budget) * 100)
                    : 0;
                  const margin = project.spent && project.profit
                    ? Math.round((project.profit / project.spent) * 100)
                    : 0;
                  
                  return (
                    <tr key={project.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Link href={`/construction/erp/${project.id}`} className="flex items-center gap-2 text-white hover:text-blue-400 transition-colors">
                          <Building2 size={14} />
                          <span>{project.name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-white">
                        {money(project.budget)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-white">{money(project.spent)}</div>
                          {progress > 0 && (
                            <div className="text-xs text-[var(--text-secondary)]">({progress}%)</div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm">
                        <div className={remaining && remaining < 0 ? 'text-red-400' : 'text-green-400'}>
                          {money(remaining)}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-white">{money(project.profit)}</div>
                          {margin > 0 && (
                            <div className="text-xs text-green-400">({margin}%)</div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {progress > 90 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-500/20 text-red-400">
                            <AlertCircle size={12} className="mr-1" /> At risk
                          </span>
                        ) : progress > 70 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-500/20 text-yellow-400">
                            <AlertCircle size={12} className="mr-1" /> Warning
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-500/20 text-green-400">
                            On track
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, label, value, subtitle }: { 
  icon: React.ReactNode; 
  label: string; 
  value: string | number; 
  subtitle?: string;
}) {
  return (
    <div className="rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45 p-4">
      <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-2">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-xl font-semibold text-white">{value}</div>
      {subtitle && <div className="text-xs text-[var(--text-secondary)] mt-1">{subtitle}</div>}
    </div>
  );
}