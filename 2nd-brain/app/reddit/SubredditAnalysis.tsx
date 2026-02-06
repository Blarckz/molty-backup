'use client';

import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

type SubredditStat = {
  name: string;
  posts: number;
  score: number;
  avg: number;
  successRate: number; // % of posts with score > 0
};

export default function SubredditAnalysis({ 
  subreddits,
  title = 'Subreddit Performance',
}: { 
  subreddits: SubredditStat[];
  title?: string;
}) {
  const [sortBy, setSortBy] = useState<'avg' | 'posts' | 'score' | 'successRate'>('avg');
  const [showCount, setShowCount] = useState(10);
  
  // Sort and limit data
  const sortedData = [...subreddits]
    .sort((a, b) => b[sortBy] - a[sortBy])
    .slice(0, showCount);
  
  const options = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#6b7280',
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: title,
        color: '#e5e7eb',
        font: {
          size: 16,
        },
      },
      tooltip: {
        mode: 'index' as const,
        backgroundColor: 'rgba(12,9,24,0.9)',
        borderColor: 'rgba(42,42,78,0.6)',
        borderWidth: 1,
        titleColor: '#e5e7eb',
        bodyColor: '#6b7280',
        cornerRadius: 12,
        callbacks: {
          label: function(context: any) {
            const value = context.parsed.x;
            const suffix = context.dataset.label === 'Success Rate' ? '%' : '';
            return `${context.dataset.label}: ${value.toLocaleString()}${suffix}`;
          }
        }
      },
    },
    scales: {
      y: {
        grid: {
          color: 'rgba(42,42,78,0.25)',
        },
        border: {
          color: 'rgba(42,42,78,0.4)',
        },
        ticks: {
          color: '#6b7280',
        },
      },
      x: {
        beginAtZero: true,
        grid: {
          color: 'rgba(42,42,78,0.25)',
        },
        border: {
          color: 'rgba(42,42,78,0.4)',
        },
        ticks: {
          color: '#6b7280',
        },
      },
    },
  };

  const getChartData = () => {
    if (sortBy === 'avg') {
      return {
        labels: sortedData.map(s => `r/${s.name}`),
        datasets: [
          {
            label: 'Avg Score',
            data: sortedData.map(s => s.avg),
            backgroundColor: '#22c55e',
          }
        ]
      };
    } else if (sortBy === 'successRate') {
      return {
        labels: sortedData.map(s => `r/${s.name}`),
        datasets: [
          {
            label: 'Success Rate',
            data: sortedData.map(s => s.successRate),
            backgroundColor: '#8b5cf6',
          }
        ]
      };
    } else {
      return {
        labels: sortedData.map(s => `r/${s.name}`),
        datasets: [
          {
            label: sortBy === 'posts' ? 'Post Count' : 'Total Score',
            data: sortedData.map(s => s[sortBy]),
            backgroundColor: sortBy === 'posts' ? '#a78bfa' : '#f59e0b',
          }
        ]
      };
    }
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-5 py-4 border-b border-[#2a2a4e]/30 flex items-center justify-between">
        <h3 className="font-semibold text-white">{title}</h3>
        <div className="flex items-center gap-2">
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white/[0.03] text-gray-300 border border-[#2a2a4e]/60 rounded-lg px-3 py-1.5 text-[12px] focus:outline-none focus:border-purple-500/50 transition-colors"
          >
            <option value="avg">Avg Score</option>
            <option value="posts">Post Count</option>
            <option value="score">Total Score</option>
            <option value="successRate">Success Rate</option>
          </select>
          <select 
            value={showCount}
            onChange={(e) => setShowCount(Number(e.target.value))}
            className="bg-white/[0.03] text-gray-300 border border-[#2a2a4e]/60 rounded-lg px-3 py-1.5 text-[12px] focus:outline-none focus:border-purple-500/50 transition-colors"
          >
            <option value="5">Top 5</option>
            <option value="10">Top 10</option>
            <option value="20">Top 20</option>
            <option value="50">Top 50</option>
          </select>
        </div>
      </div>
      <div className="p-5 h-80">
        {sortedData.length > 0 ? (
          <Bar data={getChartData()} options={options} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            No subreddit data available
          </div>
        )}
      </div>
    </div>
  );
}
