import { useState, useEffect, useCallback } from 'react';
import { fetchTopHeadlines, searchNews } from '../utils/api';
import { setWithExpiry, getWithExpiry } from '../utils/storage';
import toast from 'react-hot-toast';

const CATEGORIES = ['technology', 'science'];
const CACHE_TTL = 15; // minutes

export function useNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'source'
  const [activeCategory, setActiveCategory] = useState('all');

  const fetchCategoryNews = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);

    try {
      // Check cache first
      if (!forceRefresh) {
        const cached = getWithExpiry('news_articles');
        if (cached) {
          setArticles(cached);
          setLoading(false);
          return;
        }
      }

      const results = await Promise.all(
        CATEGORIES.map(async (cat) => {
          const arts = await fetchTopHeadlines(cat, 5);
          return arts.map(a => ({ ...a, _category: cat }));
        })
      );

      const allArticles = results.flat().filter(a => a.title !== '[Removed]');
      setArticles(allArticles);
      setWithExpiry('news_articles', allArticles, CACHE_TTL);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      toast.error('Failed to load news: ' + err.message);
    }
  }, []);

  const handleSearch = useCallback(async (query) => {
    if (!query.trim()) {
      fetchCategoryNews();
      return;
    }

    setLoading(true);
    setError(null);
    setSearchQuery(query);

    try {
      const results = await searchNews(query, 10);
      const filtered = results.filter(a => a.title !== '[Removed]');
      setArticles(filtered.map(a => ({ ...a, _category: 'search' })));
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      toast.error('Search failed: ' + err.message);
    }
  }, [fetchCategoryNews]);

  const refreshCategory = useCallback((category) => {
    toast.promise(fetchCategoryNews(true), {
      loading: 'Refreshing news...',
      success: 'News updated!',
      error: 'Failed to refresh',
    });
  }, [fetchCategoryNews]);

  // Sort articles
  const sortedArticles = [...articles].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    }
    return (a.source?.name || '').localeCompare(b.source?.name || '');
  });

  // Filter by category
  const filteredArticles = activeCategory === 'all' 
    ? sortedArticles 
    : sortedArticles.filter(a => a._category === activeCategory);

  // Initial fetch
  useEffect(() => {
    fetchCategoryNews();
  }, [fetchCategoryNews]);

  return {
    articles: filteredArticles,
    allArticles: articles,
    loading,
    error,
    searchQuery,
    sortBy,
    setSortBy,
    activeCategory,
    setActiveCategory,
    handleSearch,
    refreshCategory,
    categories: CATEGORIES,
    refresh: () => fetchCategoryNews(true),
  };
}
