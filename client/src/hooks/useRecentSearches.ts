/**
 * Recent Searches Hook
 * @author Tami
 * 
 * Manages recent flight searches in localStorage
 * Demonstrates: Custom hooks, localStorage persistence, state management
 */

import { useState, useCallback, useEffect } from 'react';
import { RecentSearch, Airport } from '@shared/flight-types';
import { nanoid } from 'nanoid';

const STORAGE_KEY = 'skysearch_recent_searches';
const MAX_RECENT_SEARCHES = 5;

export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Validate and filter out invalid entries
        const valid = parsed.filter(
          (search: any) =>
            search.id &&
            search.origin?.iataCode &&
            search.destination?.iataCode &&
            search.departureDate
        );
        setRecentSearches(valid);
      }
    } catch (error) {
      console.error('Failed to load recent searches:', error);
    }
  }, []);

  // Save to localStorage whenever searches change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentSearches));
    } catch (error) {
      console.error('Failed to save recent searches:', error);
    }
  }, [recentSearches]);

  // Add a new search
  const addSearch = useCallback(
    (search: Omit<RecentSearch, 'id' | 'timestamp'>) => {
      setRecentSearches((prev) => {
        // Check if this search already exists (same route and date)
        const existingIndex = prev.findIndex(
          (s) =>
            s.origin.iataCode === search.origin.iataCode &&
            s.destination.iataCode === search.destination.iataCode &&
            s.departureDate === search.departureDate &&
            s.returnDate === search.returnDate
        );

        const newSearch: RecentSearch = {
          ...search,
          id: nanoid(),
          timestamp: Date.now(),
        };

        let updated: RecentSearch[];

        if (existingIndex >= 0) {
          // Update existing search timestamp and move to top
          updated = [
            newSearch,
            ...prev.filter((_, i) => i !== existingIndex),
          ];
        } else {
          // Add new search at the top
          updated = [newSearch, ...prev];
        }

        // Keep only the most recent searches
        return updated.slice(0, MAX_RECENT_SEARCHES);
      });
    },
    []
  );

  // Remove a search
  const removeSearch = useCallback((id: string) => {
    setRecentSearches((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Clear all searches
  const clearSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  return {
    recentSearches,
    addSearch,
    removeSearch,
    clearSearches,
  };
}
