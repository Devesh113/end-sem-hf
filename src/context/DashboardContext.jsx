import { createContext, useContext } from 'react';

const DashboardContext = createContext();

export function DashboardProvider({ children, issData, newsData }) {
  /**
   * Build a text summary of all dashboard data for the AI chatbot.
   */
  function getDashboardSummary() {
    const parts = [];

    // ISS data
    if (issData?.position) {
      parts.push(
        `ISS Current Position: Latitude ${issData.position.latitude.toFixed(4)}, Longitude ${issData.position.longitude.toFixed(4)}.`
      );
    }
    if (issData?.speed !== undefined) {
      parts.push(`ISS Speed: ${issData.speed.toFixed(0)} km/h.`);
    }
    if (issData?.locationName) {
      parts.push(`ISS is currently near: ${issData.locationName}.`);
    }
    if (issData?.positions?.length) {
      parts.push(`ISS positions tracked: ${issData.positions.length}.`);
    }
    if (issData?.astronauts) {
      parts.push(
        `People in space right now: ${issData.astronauts.number}. Names: ${issData.astronauts.people.map(p => `${p.name} (${p.craft})`).join(', ')}.`
      );
    }

    // News data
    if (newsData?.articles) {
      const categories = {};
      newsData.articles.forEach(a => {
        const cat = a._category || 'general';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(a);
      });
      
      Object.entries(categories).forEach(([cat, articles]) => {
        parts.push(
          `\n${cat.charAt(0).toUpperCase() + cat.slice(1)} News (${articles.length} articles):`
        );
        articles.forEach((a, i) => {
          parts.push(
            `  ${i + 1}. "${a.title}" by ${a.author || 'Unknown'} from ${a.source?.name || 'Unknown source'}. Published: ${a.publishedAt ? new Date(a.publishedAt).toLocaleDateString() : 'Unknown date'}. Description: ${a.description || 'No description'}`
          );
        });
      });

      parts.push(`\nTotal news articles: ${newsData.articles.length}.`);
    }

    return parts.join('\n');
  }

  return (
    <DashboardContext.Provider value={{ issData, newsData, getDashboardSummary }}>
      {children}
    </DashboardContext.Provider>
  );
}

export const useDashboard = () => useContext(DashboardContext);
