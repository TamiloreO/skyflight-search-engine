/**
 * Amadeus API Integration Tests
 * @author Tami
 * 
 * Tests to validate Amadeus API credentials and basic functionality
 */

import { describe, expect, it } from 'vitest';
import { amadeusService } from './amadeus';

describe('Amadeus API', () => {
  it('should authenticate with valid credentials', async () => {
    const isValid = await amadeusService.validateCredentials();
    expect(isValid).toBe(true);
  }, 10000); // 10 second timeout for API call

  it('should search for airport locations', async () => {
    const locations = await amadeusService.searchLocations('JFK');
    expect(Array.isArray(locations)).toBe(true);
    // JFK should return at least one result
    if (locations.length > 0) {
      expect(locations[0]).toHaveProperty('iataCode');
      expect(locations[0]).toHaveProperty('name');
    }
  }, 10000);
});
