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
          color: '#8b949e',
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: title,
        color: '#c9d1d9',
        font: {
          size: 16,
        },
      },
      tooltip: {
        mode: 'index' as const,
        backgroundColor: '#161b22',
        borderColor: '#30363d',
        borderWidth: 1,
        titleColor: '#c9d1d9',
        bodyColor: '#8b949e',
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
          color: '#21262d',
        },
        border: {
          color: '#30363d',
        },
        ticks: {
          color: '#8b949e',
        },
      },
      x: {
        beginAtZero: true,
        grid: {
          color: '#21262d',
        },
        border: {
          color: '#30363d',
        },
        ticks: {
          color: '#8b949e',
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
            backgroundColor: '#3FB950',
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
            backgroundColor: '#58A6FF',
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
            backgroundColor: sortBy === 'posts' ? '#D2A8FF' : '#F0883E',
          }
        ]
      };
    }
  };

  return (
    <div className="bg-[#161b22] border border-[#21262d] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#21262d] flex items-center justify-between">
        <h3 className="font-semibold text-[#e6edf3]">{title}</h3>
        <div className="flex items-center gap-2 text-sm">
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#0d1117] text-[#c9d1d9] border border-[#30363d] rounded px-2 py-1 text-xs"
          >
            <option value="avg">Avg Score</option>
            <option value="posts">Post Count</option>
            <option value="score">Total Score</option>
            <option value="successRate">Success Rate</option>
          </select>
          <select 
            value={showCount}
            onChange={(e) => setShowCount(Number(e.target.value))}
            className="bg-[#0d1117] text-[#c9d1d9] border border-[#30363d] rounded px-2 py-1 text-xs"
          >
            <option value="5">Top 5</option>
            <option value="10">Top 10</option>
            <option value="20">Top 20</option>
            <option value="50">Top 50</option>
          </select>
        </div>
      </div>
      <div className="p-4 h-80">
        {sortedData.length > 0 ? (
          <Bar data={getChartData()} options={options} />
        ) : (
          <div className="flex items-center justify-center h-full text-[#8b949e]">
            No subreddit data available
          </div>
        )}
      </div>
    </div>
  );
}