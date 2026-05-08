export default function ISSStats({ position, speed, locationName, positions, onRefresh, loading }) {
  const stats = [
    {
      label: 'Latitude',
      value: position ? position.latitude.toFixed(4) + '°' : '—',
      icon: '📍',
      color: 'text-cyan',
    },
    {
      label: 'Longitude',
      value: position ? position.longitude.toFixed(4) + '°' : '—',
      icon: '🧭',
      color: 'text-accent',
    },
    {
      label: 'Speed',
      value: speed ? speed.toFixed(0) + ' km/h' : 'Calculating...',
      icon: '⚡',
      color: 'text-amber',
    },
    {
      label: 'Location',
      value: locationName || 'Locating...',
      icon: '🌍',
      color: 'text-emerald',
    },
    {
      label: 'Tracked Points',
      value: positions.length.toString(),
      icon: '📊',
      color: 'text-violet',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-bold text-dark-text dark:text-dark-text light:text-light-text flex items-center gap-2">
          <span className="text-xl">📡</span> ISS Telemetry
        </h2>
        <button
          onClick={onRefresh}
          disabled={loading}
          id="iss-refresh-btn"
          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-accent/20 text-accent hover:bg-accent/30 transition-all disabled:opacity-50 flex items-center gap-1"
        >
          <span className={loading ? 'animate-spin-slow inline-block' : ''}>🔄</span>
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="flex items-center gap-3 p-3 rounded-xl bg-dark-card/50 dark:bg-dark-card/50 light:bg-light-bg/80 border border-dark-border/50 dark:border-dark-border/50 light:border-light-border transition-all hover:border-accent/30 animate-slide-up"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <span className="text-xl">{stat.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary">
                {stat.label}
              </p>
              <p className={`text-sm font-semibold truncate ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
