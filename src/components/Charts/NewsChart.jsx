import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useTheme } from '../../context/ThemeContext';

ChartJS.register(ArcElement, Tooltip, Legend);

const CATEGORY_COLORS = {
  technology: { bg: '#6366f1', hover: '#818cf8' },
  science: { bg: '#22d3ee', hover: '#67e8f9' },
  health: { bg: '#10b981', hover: '#34d399' },
  business: { bg: '#f59e0b', hover: '#fbbf24' },
  sports: { bg: '#f43f5e', hover: '#fb7185' },
  entertainment: { bg: '#8b5cf6', hover: '#a78bfa' },
  general: { bg: '#64748b', hover: '#94a3b8' },
  search: { bg: '#ec4899', hover: '#f472b6' },
};

export default function NewsChart({ articles, onCategoryClick }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Count articles per category
  const categoryCounts = {};
  articles.forEach(a => {
    const cat = a._category || 'general';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const labels = Object.keys(categoryCounts).map(c => c.charAt(0).toUpperCase() + c.slice(1));
  const values = Object.values(categoryCounts);
  const colors = Object.keys(categoryCounts).map(c => CATEGORY_COLORS[c]?.bg || '#64748b');
  const hoverColors = Object.keys(categoryCounts).map(c => CATEGORY_COLORS[c]?.hover || '#94a3b8');

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        hoverBackgroundColor: hoverColors,
        borderColor: isDark ? '#1a2236' : '#ffffff',
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: isDark ? '#94a3b8' : '#64748b',
          font: { size: 11, family: 'Inter' },
          padding: 12,
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#1a2236' : '#ffffff',
        titleColor: isDark ? '#e2e8f0' : '#1e293b',
        bodyColor: isDark ? '#94a3b8' : '#64748b',
        borderColor: isDark ? '#2a3550' : '#e2e8f0',
        borderWidth: 1,
        cornerRadius: 12,
        padding: 12,
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.raw} articles`,
        },
      },
    },
    onClick: (event, elements) => {
      if (elements.length > 0 && onCategoryClick) {
        const idx = elements[0].index;
        const category = Object.keys(categoryCounts)[idx];
        onCategoryClick(category);
      }
    },
  };

  const total = values.reduce((a, b) => a + b, 0);

  return (
    <div className="p-4 rounded-2xl bg-dark-card dark:bg-dark-card light:bg-light-card border border-dark-border dark:border-dark-border light:border-light-border">
      <h3 className="text-sm font-bold text-dark-text dark:text-dark-text light:text-light-text mb-3 flex items-center gap-2">
        <span>🍩</span> News Distribution
      </h3>
      <div className="relative h-[220px]">
        {total > 0 ? (
          <>
            <Doughnut data={data} options={options} />
            {/* Center label */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] text-center pointer-events-none">
              <p className="text-2xl font-bold text-dark-text dark:text-dark-text light:text-light-text">{total}</p>
              <p className="text-[10px] text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary">articles</p>
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-dark-text-secondary text-sm">
            No data to display
          </div>
        )}
      </div>
    </div>
  );
}
