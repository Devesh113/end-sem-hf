/**
 * API helper functions for ISS, News, Geocoding, and HuggingFace
 */

const ISS_API_DIRECT = 'http://api.open-notify.org';
const ISS_API_PROXY = 'https://corsproxy.io/?url=http://api.open-notify.org';
const NEWS_API = 'https://newsapi.org/v2';
const GEOCODE_API = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const HF_API = 'https://router.huggingface.co/v1/chat/completions';
const HF_MODEL = 'meta-llama/Llama-3.2-1B-Instruct:novita';

// Helper: try direct fetch first, fall back to CORS proxy
async function fetchISS(endpoint) {
  try {
    const res = await fetch(`${ISS_API_DIRECT}${endpoint}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    // Direct HTTP blocked by browser (mixed content / CORS) — use proxy
    const res = await fetch(`${ISS_API_PROXY}${endpoint}`);
    if (!res.ok) throw new Error(`ISS API error: ${res.status}`);
    return await res.json();
  }
}

// ─── ISS ────────────────────────────────────────────────
export async function fetchISSPosition() {
  const data = await fetchISS('/iss-now.json');
  return {
    latitude: parseFloat(data.iss_position.latitude),
    longitude: parseFloat(data.iss_position.longitude),
    timestamp: data.timestamp * 1000, // convert to ms
  };
}

export async function fetchAstronauts() {
  const data = await fetchISS('/astros.json');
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

    // Over ocean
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
  const apiKey = import.meta.env.VITE_NEWS_API_KEY;
  const res = await fetch(
    `${NEWS_API}/top-headlines?category=${category}&country=us&pageSize=${pageSize}&apiKey=${apiKey}`
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `News API error: ${res.status}`);
  }
  const data = await res.json();
  return data.articles || [];
}

export async function searchNews(query, pageSize = 10) {
  const apiKey = import.meta.env.VITE_NEWS_API_KEY;
  const res = await fetch(
    `${NEWS_API}/everything?q=${encodeURIComponent(query)}&pageSize=${pageSize}&language=en&sortBy=publishedAt&apiKey=${apiKey}`
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `News search error: ${res.status}`);
  }
  const data = await res.json();
  return data.articles || [];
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
