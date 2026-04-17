import { useCallback, useState } from 'react';

const API_BASE = 'http://localhost:3000/api/v1/features';

export interface Feature {
  name: string;
  icon: string;
  desc: string;
  details: string;
}

export interface TripPlanner {
  id?: string;
  userId: string;
  destination: string;
  startDate: string;
  endDate: string;
  dailyBudget: number;
  activities?: string[];
  notes?: string;
}

export interface Recommendation {
  id?: string;
  userId: string;
  destination: string;
  title: string;
  category: string;
  description: string;
  rating?: number;
  isSaved?: boolean;
}

export const useFeatureSync = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Trip Planner Operations
  const createTripPlanner = useCallback(async (data: TripPlanner) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/trip-planners`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create trip planner');
      const result = await response.json();
      // Store locally as backup
      const cached = JSON.parse(localStorage.getItem('safara_trip_planners') || '[]');
      localStorage.setItem('safara_trip_planners', JSON.stringify([...cached, result]));
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getTripPlanners = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/trip-planners/${userId}`);
      if (!response.ok) {
        // Fall back to local cache if API fails
        const cached = JSON.parse(localStorage.getItem('safara_trip_planners') || '[]');
        return cached;
      }
      const result = await response.json();
      // Cache locally
      localStorage.setItem('safara_trip_planners', JSON.stringify(result));
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      // Return cached data on error
      return JSON.parse(localStorage.getItem('safara_trip_planners') || '[]');
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTripPlanner = useCallback(async (id: string, data: Partial<TripPlanner>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/trip-planners/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update trip planner');
      const result = await response.json();
      // Update local cache
      const cached = JSON.parse(localStorage.getItem('safara_trip_planners') || '[]');
      const updated = cached.map((item: any) => item.id === id ? result : item);
      localStorage.setItem('safara_trip_planners', JSON.stringify(updated));
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Recommendations Operations
  const createRecommendation = useCallback(async (data: Recommendation) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/recommendations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create recommendation');
      const result = await response.json();
      // Store locally
      const cached = JSON.parse(localStorage.getItem('safara_recommendations') || '[]');
      localStorage.setItem('safara_recommendations', JSON.stringify([...cached, result]));
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getRecommendations = useCallback(async (destination: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/recommendations/${destination}`);
      if (!response.ok) {
        const cached = JSON.parse(localStorage.getItem('safara_recommendations') || '[]');
        return cached;
      }
      const result = await response.json();
      localStorage.setItem('safara_recommendations', JSON.stringify(result));
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return JSON.parse(localStorage.getItem('safara_recommendations') || '[]');
    } finally {
      setLoading(false);
    }
  }, []);

  const saveRecommendation = useCallback(async (id: string, userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/recommendations/${id}/save`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!response.ok) throw new Error('Failed to save recommendation');
      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Travel Agencies Operations
  const getAgencies = useCallback(async (params?: { city?: string; specialization?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams(params as Record<string, string>);
      const response = await fetch(`${API_BASE}/agencies?${query}`);
      if (!response.ok) {
        const cached = JSON.parse(localStorage.getItem('safara_agencies') || '[]');
        return cached;
      }
      const result = await response.json();
      localStorage.setItem('safara_agencies', JSON.stringify(result));
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return JSON.parse(localStorage.getItem('safara_agencies') || '[]');
    } finally {
      setLoading(false);
    }
  }, []);

  const getAgencyById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/agencies/${id}`);
      if (!response.ok) throw new Error('Failed to fetch agency');
      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Track feature view/interaction
  const trackFeatureView = useCallback(async (featureName: string, userId: string) => {
    try {
      // Log locally
      const viewed = JSON.parse(localStorage.getItem('safara_features_viewed') || '[]');
      const timestamp = new Date().toISOString();
      localStorage.setItem(
        'safara_features_viewed',
        JSON.stringify([...viewed, { feature: featureName, timestamp, userId }])
      );

      // Try to sync with backend (best effort)
      await fetch(`${API_BASE}/agency-interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          agencyId: '',
          actionType: 'feature_view',
          metadata: { featureName, timestamp }
        }),
      }).catch(() => {}); // Ignore network errors
    } catch (err) {
      // Fail silently for tracking
    }
  }, []);

  return {
    loading,
    error,
    // Trip Planners
    createTripPlanner,
    getTripPlanners,
    updateTripPlanner,
    // Recommendations
    createRecommendation,
    getRecommendations,
    saveRecommendation,
    // Agencies
    getAgencies,
    getAgencyById,
    // Tracking
    trackFeatureView,
  };
};
