import { useState } from 'react';
import NewsCard from './NewsCard';

export default function NewsDashboard({
  articles,
  loading,
  error,
  searchQuery,
  sortBy,
  setSortBy,
  activeCategory,
  setActiveCategory,
  handleSearch,
  refreshCategory,
  categories,
}) {
  const [searchInput, setSearchInput] = useState(searchQuery);

  const onSearch = (e) => {
    e.preventDefault();
    handleSearch(searchInput);
  };

  // Skeleton loader
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 bg-dark-card dark:bg-dark-card light:bg-light-bg rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="rounded-2xl bg-dark-card dark:bg-dark-card light:bg-light-bg border border-dark-border dark:border-dark-border light:border-light-border animate-pulse">
              <div className="h-40 bg-dark-border/30 dark:bg-dark-border/30 light:bg-light-border" />
              <div className="p-4 space-y-2">
                <div className="h-3 bg-dark-border/30 rounded w-1/3" />
                <div className="h-4 bg-dark-border/30 rounded w-full" />
                <div className="h-4 bg-dark-border/30 rounded w-2/3" />
                <div className="h-3 bg-dark-border/30 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        {/* Search */}
        <form onSubmit={onSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles..."
              id="news-search-input"
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-dark-card dark:bg-dark-card light:bg-light-bg border border-dark-border dark:border-dark-border light:border-light-border text-dark-text dark:text-dark-text light:text-light-text placeholder-dark-text-secondary focus:outline-none focus:border-accent transition-colors"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button
            type="submit"
            id="news-search-btn"
            className="px-4 py-2 text-xs font-medium rounded-xl bg-accent text-white hover:bg-accent-hover transition-colors"
          >
            Search
          </button>
        </form>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          id="news-sort-select"
          className="px-3 py-2 text-xs rounded-xl bg-dark-card dark:bg-dark-card light:bg-light-bg border border-dark-border dark:border-dark-border light:border-light-border text-dark-text dark:text-dark-text light:text-light-text focus:outline-none focus:border-accent"
        >
          <option value="date">Sort by Date</option>
          <option value="source">Sort by Source</option>
        </select>

        {/* Refresh */}
        <button
          onClick={() => refreshCategory(activeCategory)}
          id="news-refresh-btn"
          className="px-3 py-2 text-xs font-medium rounded-xl bg-emerald/20 text-emerald hover:bg-emerald/30 transition-colors flex items-center gap-1"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => { setActiveCategory('all'); setSearchInput(''); handleSearch(''); }}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
            activeCategory === 'all'
              ? 'bg-accent text-white shadow-lg shadow-accent/20'
              : 'bg-dark-card dark:bg-dark-card light:bg-light-bg text-dark-text-secondary hover:text-accent border border-dark-border dark:border-dark-border light:border-light-border'
          }`}
        >
          All ({articles.length})
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all capitalize ${
              activeCategory === cat
                ? 'bg-accent text-white shadow-lg shadow-accent/20'
                : 'bg-dark-card dark:bg-dark-card light:bg-light-bg text-dark-text-secondary hover:text-accent border border-dark-border dark:border-dark-border light:border-light-border'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-rose/10 border border-rose/30 text-rose text-sm flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
          <button
            onClick={() => refreshCategory(activeCategory)}
            className="ml-auto px-3 py-1 text-xs font-medium rounded-lg bg-rose/20 hover:bg-rose/30 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Articles Grid */}
      {articles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {articles.map((article, i) => (
            <div key={article.url || i} className="animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <NewsCard article={article} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary">
          <span className="text-4xl block mb-2">📭</span>
          <p>No articles found</p>
        </div>
      )}
    </div>
  );
}
