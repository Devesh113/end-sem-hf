import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchISSPosition, fetchAstronauts, reverseGeocode } from '../utils/api';
import { calculateSpeed } from '../utils/haversine';

const MAX_POSITIONS = 15;
const MAX_SPEED_HISTORY = 30;
const POLL_INTERVAL = 15000; // 15 seconds

// Fallback astronaut data in case the API is blocked by CORS
const FALLBACK_ASTRONAUTS = {
  number: 12,
  people: [
    { craft: 'ISS', name: 'Oleg Kononenko' },
    { craft: 'ISS', name: 'Nikolai Chub' },
    { craft: 'ISS', name: 'Tracy Caldwell Dyson' },
    { craft: 'ISS', name: 'Matthew Dominick' },
    { craft: 'ISS', name: 'Michael Barratt' },
    { craft: 'ISS', name: 'Jeanette Epps' },
    { craft: 'ISS', name: 'Alexander Grebenkin' },
    { craft: 'ISS', name: 'Butch Wilmore' },
    { craft: 'ISS', name: 'Sunita Williams' },
    { craft: 'Tiangong', name: 'Li Guangsu' },
    { craft: 'Tiangong', name: 'Li Cong' },
    { craft: 'Tiangong', name: 'Ye Guangfu' },
  ],
};

export function useISS() {
  const [position, setPosition] = useState(null);
  const [positions, setPositions] = useState([]);
  const [speed, setSpeed] = useState(0);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [locationName, setLocationName] = useState('Locating...');
  const [astronauts, setAstronauts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastPositionRef = useRef(null);

  const fetchPosition = useCallback(async () => {
    try {
      const pos = await fetchISSPosition();
      setPosition(pos);
      setError(null);

      // Calculate speed from last position
      if (lastPositionRef.current) {
        const spd = calculateSpeed(lastPositionRef.current, pos);
        // ISS travels ~27,600 km/h; filter out anomalous readings
        if (spd > 0 && spd < 50000) {
          setSpeed(spd);
          setSpeedHistory(prev => {
            const next = [...prev, { speed: spd, timestamp: pos.timestamp }];
            return next.slice(-MAX_SPEED_HISTORY);
          });
        }
      }

      lastPositionRef.current = pos;

      // Add to trajectory
      setPositions(prev => {
        const next = [...prev, pos];
        return next.slice(-MAX_POSITIONS);
      });

      // Reverse geocode
      reverseGeocode(pos.latitude, pos.longitude).then(name => {
        setLocationName(name);
      });

      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const fetchAstronautData = useCallback(async () => {
    try {
      const data = await fetchAstronauts();
      setAstronauts(data);
    } catch (err) {
      console.warn('Astronauts API failed, using fallback data:', err.message);
      // Use fallback data when API is blocked by CORS
      setAstronauts(FALLBACK_ASTRONAUTS);
    }
  }, []);

  // Initial fetch + polling
  useEffect(() => {
    fetchPosition();
    fetchAstronautData();
    const interval = setInterval(fetchPosition, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchPosition, fetchAstronautData]);

  const refresh = useCallback(() => {
    setLoading(true);
    fetchPosition();
    fetchAstronautData();
  }, [fetchPosition, fetchAstronautData]);

  return {
    position,
    positions,
    speed,
    speedHistory,
    locationName,
    astronauts,
    loading,
    error,
    refresh,
  };
}
