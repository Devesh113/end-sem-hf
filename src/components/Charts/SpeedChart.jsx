import { useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useTheme } from '../../context/ThemeContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function SpeedChart({ speedHistory }) {
  const { theme } = useTheme();
  const chartRef = useRef(null);

  const isDark = theme === 'dark';
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(42, 53, 80, 0.5)' : 'rgba(226, 232, 240, 0.8)';

  const labels = speedHistory.map(s => {
    const d = new Date(s.timestamp);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Speed (km/h)',
        data: speedHistory.map(s => s.speed.toFixed(0)),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#6366f1',
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#818cf8',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: isDark ? '#1a2236' : '#ffffff',
        titleColor: isDark ? '#e2e8f0' : '#1e293b',
        bodyColor: isDark ? '#94a3b8' : '#64748b',
        borderColor: isDark ? '#2a3550' : '#e2e8f0',
        borderWidth: 1,
        cornerRadius: 12,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (ctx) => `⚡ ${Number(ctx.raw).toLocaleString()} km/h`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: textColor, font: { size: 10 }, maxTicksLimit: 8 },
        grid: { color: gridColor },
        border: { color: gridColor },
      },
      y: {
        ticks: {
          color: textColor,
          font: { size: 10 },
          callback: (v) => `${(v / 1000).toFixed(0)}k`,
        },
        grid: { color: gridColor },
        border: { color: gridColor },
      },
    },
  };

  return (
    <div className="p-4 rounded-2xl bg-dark-card dark:bg-dark-card light:bg-light-card border border-dark-border dark:border-dark-border light:border-light-border">
      <h3 className="text-sm font-bold text-dark-text dark:text-dark-text light:text-light-text mb-3 flex items-center gap-2">
        <span>📈</span> ISS Speed Over Time
        <span className="text-[10px] font-normal text-dark-text-secondary ml-auto">
          Last {speedHistory.length} readings
        </span>
      </h3>
      <div className="h-[200px]">
        {speedHistory.length > 1 ? (
          <Line ref={chartRef} data={data} options={options} />
        ) : (
          <div className="h-full flex items-center justify-center text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary text-sm">
            <span>Collecting speed data... (need at least 2 readings)</span>
          </div>
        )}
      </div>
    </div>
  );
}
