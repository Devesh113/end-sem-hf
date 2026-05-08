/**
 * API helper functions for ISS, News, Geocoding, and HuggingFace
 */

const ISS_POSITION_API = 'https://api.wheretheiss.at/v1/satellites/25544';
const ISS_ASTRO_API = 'http://api.open-notify.org/astros.json';
const NEWS_API = 'https://newsapi.org/v2';
const GEOCODE_API = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const HF_API = 'https://router.huggingface.co/v1/chat/completions';
const HF_MODEL = 'meta-llama/Llama-3.2-1B-Instruct:novita';

// Mock news data for production fallback when NewsAPI free tier blocks browser requests
const MOCK_NEWS = [
  {
    title: "NASA's Artemis II Mission Preparations Hit Major Milestone",
    description: "Engineers have successfully completed the critical acoustic testing for the Orion spacecraft that will carry astronauts around the Moon.",
    url: "#",
    urlToImage: "https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?auto=format&fit=crop&q=80&w=800",
    publishedAt: new Date().toISOString(),
    source: { name: "Space Daily" },
    _category: "technology"
  },
  {
    title: "Webb Telescope Discovers Water Vapor in Distant Star System",
    description: "The James Webb Space Telescope has detected signs of water vapor in the inner disk of the star PDS 70, where rocky planets may be forming.",
    url: "#",
    urlToImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&q=80&w=800",
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    source: { name: "Science Today" },
    _category: "science"
  },
  {
    title: "New ISS Solar Arrays Boost Station Power by 30%",
    description: "Astronauts successfully installed the final set of iROSA solar arrays, significantly increasing the power available for scientific experiments.",
    url: "#",
    urlToImage: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=800",
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    source: { name: "Orbital News" },
    _category: "technology"
  },
  {
    title: "Breakthrough in Solid-State Battery Technology",
    description: "Researchers have developed a new solid-state battery architecture that promises to double the range of electric vehicles while improving safety.",
    url: "#",
    urlToImage: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=800",
    publishedAt: new Date(Date.now() - 86400000).toISOString(),
    source: { name: "Tech Weekly" },
    _category: "science"
  },
  {
    title: "Astronomers Map the Largest Known Cosmic Structure",
    description: "A newly discovered ring of galaxies spanning 1.3 billion light-years challenges our current understanding of the universe's evolution.",
    url: "#",
    urlToImage: "https://images.unsplash.com/photo-1464802686167-b939a6910659?auto=format&fit=crop&q=80&w=800",
    publishedAt: new Date(Date.now() - 172800000).toISOString(),
    source: { name: "Astrophysics Journal" },
    _category: "science"
  }
];

// ─── ISS ────────────────────────────────────────────────
export async function fetchISSPosition() {
  const res = await fetch(ISS_POSITION_API);
  if (!res.ok) throw new Error(`ISS API error: ${res.status}`);
  const data = await res.json();
  return {
    latitude: parseFloat(data.latitude),
    longitude: parseFloat(data.longitude),
    timestamp: data.timestamp * 1000,
  };
}

export async function fetchAstronauts() {
  const res = await fetch(ISS_ASTRO_API);
  if (!res.ok) throw new Error(`Astronauts API error: ${res.status}`);
  const data = await res.json();
  return {
    number: data.number,
    people: data.people,
  };
}

// ─── Geocoding ──────────────────────────────────────────
export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `${GEOCODE_API}?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    if (!res.ok) return 'Unknown Location';
    const data = await res.json();

    if (data.locality) return `${data.locality}, ${data.countryName}`;
    if (data.city) return `${data.city}, ${data.countryName}`;
    if (data.principalSubdivision) return `${data.principalSubdivision}, ${data.countryName}`;
    if (data.countryName) return data.countryName;

    const ocean = data.localityInfo?.informative?.find(i =>
      i.description === 'ocean' || i.order <= 2
    );
    if (ocean) return ocean.name;

    return 'Over Ocean';
  } catch {
    return 'Location unavailable';
  }
}

// ─── News ───────────────────────────────────────────────
export async function fetchTopHeadlines(category, pageSize = 5) {
  try {
    const apiKey = import.meta.env.VITE_NEWS_API_KEY;
    const res = await fetch(
      `${NEWS_API}/top-headlines?category=${category}&country=us&pageSize=${pageSize}&apiKey=${apiKey}`
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      // If NewsAPI blocks the request on production (developer plan restriction)
      if (res.status === 426 || err.message?.includes('browser')) {
        console.warn('NewsAPI browser restriction active. Using mock data.');
        return MOCK_NEWS.filter(n => category === 'general' || n._category === category).slice(0, pageSize);
      }
      throw new Error(err.message || `News API error: ${res.status}`);
    }
    const data = await res.json();
    return data.articles || [];
  } catch (error) {
    if (error.message.includes('browser') || error.message.includes('Failed to fetch')) {
      console.warn('Network error or CORS block. Using mock data.');
      return MOCK_NEWS.filter(n => category === 'general' || n._category === category).slice(0, pageSize);
    }
    throw error;
  }
}

export async function searchNews(query, pageSize = 10) {
  try {
    const apiKey = import.meta.env.VITE_NEWS_API_KEY;
    const res = await fetch(
      `${NEWS_API}/everything?q=${encodeURIComponent(query)}&pageSize=${pageSize}&language=en&sortBy=publishedAt&apiKey=${apiKey}`
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      if (res.status === 426 || err.message?.includes('browser')) {
        return MOCK_NEWS.slice(0, pageSize);
      }
      throw new Error(err.message || `News search error: ${res.status}`);
    }
    const data = await res.json();
    return data.articles || [];
  } catch (error) {
    console.warn('News search failed. Using mock data.');
    return MOCK_NEWS.slice(0, pageSize);
  }
}

// ─── HuggingFace AI (OpenAI-compatible chat completions) ─────
export async function queryHuggingFace(systemPrompt, userMessage) {
  const token = import.meta.env.VITE_AI_TOKEN;
  const res = await fetch(HF_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: HF_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 300,
      temperature: 0.7,
      top_p: 0.95,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    if (res.status === 503) {
      throw new Error('Model is loading. Please try again in a few seconds.');
    }
    throw new Error(err.error || `AI API error: ${res.status}`);
  }

  const data = await res.json();
  if (data.choices && data.choices[0]?.message?.content) {
    return data.choices[0].message.content.trim();
  }
  throw new Error('Unexpected AI response format');
}
