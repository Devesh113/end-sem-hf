export default function NewsCard({ article }) {
  const { title, source, author, publishedAt, urlToImage, description, url } = article;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Unknown date';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="group rounded-2xl overflow-hidden bg-dark-card dark:bg-dark-card light:bg-light-card border border-dark-border dark:border-dark-border light:border-light-border transition-all duration-300 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5 hover:-translate-y-1">
      {/* Image */}
      <div className="relative h-40 overflow-hidden bg-dark-surface dark:bg-dark-surface light:bg-light-bg">
        {urlToImage ? (
          <img
            src={urlToImage}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          className={`w-full h-full ${urlToImage ? 'hidden' : 'flex'} items-center justify-center text-4xl bg-gradient-to-br from-accent/20 to-cyan/20`}
        >
          📰
        </div>
        {/* Category badge */}
        {article._category && (
          <span className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-accent/90 text-white backdrop-blur-sm">
            {article._category}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        {/* Source + Date */}
        <div className="flex items-center justify-between text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-cyan/10 text-cyan font-medium">
            {source?.name || 'Unknown'}
          </span>
          <span className="text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary">
            {formatDate(publishedAt)}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-bold leading-snug text-dark-text dark:text-dark-text light:text-light-text line-clamp-2">
          {title}
        </h3>

        {/* Author */}
        {author && (
          <p className="text-[11px] text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary">
            By {author}
          </p>
        )}

        {/* Description */}
        <p className="text-xs text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary line-clamp-3 leading-relaxed">
          {description || 'No description available.'}
        </p>

        {/* Read More */}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          id={`read-more-${article.title?.slice(0, 20)?.replace(/\s/g, '-')}`}
          className="inline-flex items-center gap-1 mt-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-accent/10 text-accent hover:bg-accent/20 transition-all"
        >
          Read More
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  );
}
