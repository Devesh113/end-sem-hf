import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';
import { useChat } from './hooks/useChat';

import Header from './components/Header/Header';
import ISSMap from './components/ISS/ISSMap';
import ISSStats from './components/ISS/ISSStats';
import Astronauts from './components/ISS/Astronauts';
import NewsDashboard from './components/News/NewsDashboard';
import SpeedChart from './components/Charts/SpeedChart';
import NewsChart from './components/Charts/NewsChart';
import Chatbot from './components/Chatbot/Chatbot';

function Dashboard() {
  const iss = useISS();
  const news = useNews();

  return (
    <DashboardProvider
      issData={{
        position: iss.position,
        positions: iss.positions,
        speed: iss.speed,
        locationName: iss.locationName,
        astronauts: iss.astronauts,
      }}
      newsData={{ articles: news.allArticles }}
    >
      <DashboardContent iss={iss} news={news} />
    </DashboardProvider>
  );
}

function DashboardContent({ iss, news }) {
  const { getDashboardSummary } = useDashboard();
  const chat = useChat(getDashboardSummary);

  return (
    <div className="min-h-screen bg-dark-bg dark:bg-dark-bg light:bg-light-bg transition-colors duration-300">
      <Header />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ─── SECTION: ISS Tracking ─── */}
        <section id="iss-section">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-accent to-cyan" />
            <h2 className="text-lg font-bold text-dark-text dark:text-dark-text light:text-light-text">
              ISS Live Tracking
            </h2>
            <div className="flex-1 h-px bg-gradient-to-r from-dark-border to-transparent dark:from-dark-border light:from-light-border" />
            <span className="flex items-center gap-1.5 text-[11px] text-emerald">
              <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
              LIVE
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Map - takes 2 columns */}
            <div className="lg:col-span-2">
              {iss.error ? (
                <div className="h-[350px] sm:h-[450px] rounded-2xl bg-dark-card dark:bg-dark-card light:bg-light-card border border-rose/30 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-4xl block mb-2">⚠️</span>
                    <p className="text-rose text-sm font-medium">{iss.error}</p>
                    <button
                      onClick={iss.refresh}
                      className="mt-3 px-4 py-2 text-xs font-medium rounded-lg bg-rose/20 text-rose hover:bg-rose/30 transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                </div>
              ) : iss.loading && !iss.position ? (
                <div className="h-[350px] sm:h-[450px] rounded-2xl bg-dark-card dark:bg-dark-card light:bg-light-card border border-dark-border animate-pulse flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-4xl block mb-2 animate-spin-slow">🛰️</span>
                    <p className="text-dark-text-secondary text-sm">Connecting to ISS...</p>
                  </div>
                </div>
              ) : (
                <ISSMap position={iss.position} positions={iss.positions} />
              )}
            </div>

            {/* Stats + Astronauts */}
            <div className="space-y-4">
              <ISSStats
                position={iss.position}
                speed={iss.speed}
                locationName={iss.locationName}
                positions={iss.positions}
                onRefresh={iss.refresh}
                loading={iss.loading}
              />
              <Astronauts astronauts={iss.astronauts} />
            </div>
          </div>
        </section>

        {/* ─── SECTION: Speed Chart ─── */}
        <section id="speed-chart-section">
          <SpeedChart speedHistory={iss.speedHistory} />
        </section>

        {/* ─── SECTION: News ─── */}
        <section id="news-section">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-cyan to-emerald" />
            <h2 className="text-lg font-bold text-dark-text dark:text-dark-text light:text-light-text">
              News Dashboard
            </h2>
            <div className="flex-1 h-px bg-gradient-to-r from-dark-border to-transparent dark:from-dark-border light:from-light-border" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
            <div className="xl:col-span-3">
              <NewsDashboard
                articles={news.articles}
                loading={news.loading}
                error={news.error}
                searchQuery={news.searchQuery}
                sortBy={news.sortBy}
                setSortBy={news.setSortBy}
                activeCategory={news.activeCategory}
                setActiveCategory={news.setActiveCategory}
                handleSearch={news.handleSearch}
                refreshCategory={news.refreshCategory}
                categories={news.categories}
              />
            </div>
            <div>
              <NewsChart
                articles={news.allArticles}
                onCategoryClick={(cat) => news.setActiveCategory(cat)}
              />
            </div>
          </div>
        </section>
      </main>

      {/* ─── Chatbot ─── */}
      <Chatbot
        messages={chat.messages}
        isTyping={chat.isTyping}
        isOpen={chat.isOpen}
        setIsOpen={chat.setIsOpen}
        sendMessage={chat.sendMessage}
        clearChat={chat.clearChat}
      />

      <Toaster
        position="bottom-left"
        toastOptions={{
          className: 'text-sm',
          style: {
            background: '#1a2236',
            color: '#e2e8f0',
            border: '1px solid #2a3550',
            borderRadius: '12px',
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Dashboard />
    </ThemeProvider>
  );
}

export default App;
