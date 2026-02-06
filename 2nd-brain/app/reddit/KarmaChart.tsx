'use client';

import { useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

type KarmaHistory = {
  date: string;
  username: string;
  karma: number;
};

export default function KarmaChart({ 
  data,
  title = 'Karma Growth',
  timeframe = '30d',
}: { 
  data: KarmaHistory[];
  title?: string;
  timeframe?: '7d' | '30d' | '90d' | 'all';
}) {
  const chartRef = useRef<ChartJS>(null);
  
  // Filter data based on timeframe
  const filteredData = (() => {
    if (timeframe === 'all') return data;
    
    const now = new Date();
    let daysBack = 30;
    if (timeframe === '7d') daysBack = 7;
    if (timeframe === '90d') daysBack = 90;
    
    const cutoffDate = new Date();
    cutoffDate.setDate(now.getDate() - daysBack);
    
    return data.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= cutoffDate;
    });
  })();
  
  // Group by date and username, aggregate karma
  const karmaByDateAndUser: Record<string, Record<string, number>> = {};
  
  filteredData.forEach(entry => {
    if (!karmaByDateAndUser[entry.date]) {
      karmaByDateAndUser[entry.date] = {};
    }
    karmaByDateAndUser[entry.date][entry.username] = entry.karma;
  });
  
  // Get unique dates and usernames
  const dates = Object.keys(karmaByDateAndUser).sort();
  
  // Get all unique usernames across all entries
  const allUsernames = new Set<string>();
  filteredData.forEach(entry => allUsernames.add(entry.username));
  const usernames = Array.from(allUsernames);
  
  // Prepare dataset for each username
  const datasets = usernames.map((username, index) => {
    const colors = [
      '#22c55e', // green
      '#ef4444', // red
      '#8b5cf6', // purple
      '#a78bfa', // light purple
      '#f59e0b', // orange
    ];
    
    // Data points for this username
    const dataPoints = dates.map(date => {
      return karmaByDateAndUser[date][username] || null;
    });
    
    return {
      label: username,
      data: dataPoints,
      borderColor: colors[index % colors.length],
      backgroundColor: colors[index % colors.length] + '20', // 20% opacity
      tension: 0.1,
      pointRadius: 3,
    };
  });
  
  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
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
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(12,9,24,0.9)',
        borderColor: 'rgba(42,42,78,0.6)',
        borderWidth: 1,
        titleColor: '#e5e7eb',
        bodyColor: '#6b7280',
        cornerRadius: 12,
        callbacks: {
          label: function(context) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            return `${label}: ${value !== null ? value.toLocaleString() : 'N/A'}`;
          }
        }
      },
    },
    scales: {
      y: {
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
      x: {
        grid: {
          color: 'rgba(42,42,78,0.25)',
        },
        border: {
          color: 'rgba(42,42,78,0.4)',
        },
        ticks: {
          color: '#6b7280',
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
  };
  
  return (
    <div className="w-full h-80">
      {dates.length > 0 ? (
        <Line 
          data={{
            labels: dates,
            datasets,
          }} 
          options={options}
        />
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500">
          No data available for selected timeframe
        </div>
      )}
    </div>
  );
}
