import { useTheme } from '../../context/ThemeContext';

export default function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 glass border-b border-dark-border dark:border-dark-border light:border-light-border bg-dark-surface/80 dark:bg-dark-surface/80 light:bg-light-surface/80">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="text-3xl animate-float inline-block">🛰️</span>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald rounded-full animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-accent to-cyan bg-clip-text text-transparent">
              Space Dashboard
            </h1>
            <p className="text-[10px] sm:text-xs text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary tracking-wider uppercase">
              Live ISS Tracker • News • AI
            </p>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Current Time */}
          <div className="hidden sm:block text-right">
            <p className="text-xs text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </p>
            <p className="text-sm font-medium text-dark-text dark:text-dark-text light:text-light-text">
              {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="relative w-14 h-7 rounded-full bg-dark-border dark:bg-dark-border light:bg-light-border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Toggle theme"
            id="theme-toggle"
          >
            <div
              className={`absolute top-0.5 w-6 h-6 rounded-full transition-all duration-300 flex items-center justify-center text-sm ${
                theme === 'dark'
                  ? 'left-0.5 bg-dark-card'
                  : 'left-7 bg-amber'
              }`}
            >
              {theme === 'dark' ? '🌙' : '☀️'}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
