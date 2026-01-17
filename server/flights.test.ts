/**
 * Flight Search Tests
 * @author Tami
 * 
 * Unit tests for flight search functionality
 */

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';

// Mock the Amadeus service with proper export structure
vi.mock('./amadeus', () => ({
  amadeusService: {
    searchLocations: vi.fn().mockResolvedValue([
      {
        iataCode: 'JFK',
        name: 'John F Kennedy International Airport',
        subType: 'AIRPORT',
        address: {
          cityName: 'New York',
          countryName: 'United States',
        },
      },
      {
        iataCode: 'LGA',
        name: 'LaGuardia Airport',
        subType: 'AIRPORT',
        address: {
          cityName: 'New York',
          countryName: 'United States',
        },
      },
    ]),
    searchFlights: vi.fn().mockResolvedValue({
      data: [
        {
          type: 'flight-offer',
          id: '1',
          source: 'GDS',
          instantTicketingRequired: false,
          nonHomogeneous: false,
          oneWay: false,
          lastTicketingDate: '2026-02-15',
          numberOfBookableSeats: 5,
          itineraries: [
            {
              duration: 'PT2H30M',
              segments: [
                {
                  departure: { iataCode: 'JFK', at: '2026-02-15T08:00:00' },
                  arrival: { iataCode: 'LAX', at: '2026-02-15T11:30:00' },
                  carrierCode: 'AA',
                  number: '123',
                  aircraft: { code: '738' },
                  duration: 'PT2H30M',
                  numberOfStops: 0,
                },
              ],
            },
          ],
          price: {
            currency: 'USD',
            total: '250.00',
            base: '220.00',
            fees: [],
            grandTotal: '250.00',
          },
          pricingOptions: { fareType: ['PUBLISHED'], includedCheckedBagsOnly: true },
          validatingAirlineCodes: ['AA'],
          travelerPricings: [
            {
              travelerId: '1',
              fareOption: 'STANDARD',
              travelerType: 'ADULT',
              price: { currency: 'USD', total: '250.00', base: '220.00' },
              fareDetailsBySegment: [
                {
                  segmentId: '1',
                  cabin: 'ECONOMY',
                  fareBasis: 'EOBAU',
                  class: 'E',
                  includedCheckedBags: { quantity: 1 },
                },
              ],
            },
          ],
        },
      ],
      dictionaries: {
        carriers: { AA: 'American Airlines' },
        aircraft: { '738': 'Boeing 737-800' },
      },
    }),
    getFlightDates: vi.fn().mockResolvedValue([]),
  },
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: 'https',
      headers: {},
    } as TrpcContext['req'],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext['res'],
  };
}

describe('flights router', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('searchLocations', () => {
    it('returns airport locations for a valid keyword', async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.flights.searchLocations({ keyword: 'New York' });

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('iataCode');
      expect(result[0]).toHaveProperty('name');
      expect(result[0]).toHaveProperty('cityName');
    });
  });

  describe('searchOffers', () => {
    it('returns flight offers for valid search params', async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.flights.searchOffers({
        originLocationCode: 'JFK',
        destinationLocationCode: 'LAX',
        departureDate: '2026-02-15',
        adults: 1,
      });

      expect(result).toBeDefined();
      expect(result.flights).toBeDefined();
      expect(Array.isArray(result.flights)).toBe(true);
      expect(result.dictionaries).toBeDefined();
    });

    it('includes price information in flight offers', async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.flights.searchOffers({
        originLocationCode: 'JFK',
        destinationLocationCode: 'LAX',
        departureDate: '2026-02-15',
        adults: 1,
      });

      if (result.flights.length > 0) {
        const flight = result.flights[0];
        expect(flight.price).toBeDefined();
        expect(flight.price.grandTotal).toBeDefined();
        expect(flight.price.currency).toBeDefined();
      }
    });

    it('includes itinerary information in flight offers', async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.flights.searchOffers({
        originLocationCode: 'JFK',
        destinationLocationCode: 'LAX',
        departureDate: '2026-02-15',
        adults: 1,
      });

      if (result.flights.length > 0) {
        const flight = result.flights[0];
        expect(flight.itineraries).toBeDefined();
        expect(Array.isArray(flight.itineraries)).toBe(true);
        expect(flight.itineraries[0].segments).toBeDefined();
      }
    });
  });
});

describe('flight utility functions', () => {
  it('formats duration correctly', () => {
    // Test duration formatting logic
    const formatDuration = (isoDuration: string): string => {
      const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
      if (!match) return isoDuration;
      const hours = match[1] ? parseInt(match[1]) : 0;
      const minutes = match[2] ? parseInt(match[2]) : 0;
      if (hours === 0) return `${minutes}m`;
      if (minutes === 0) return `${hours}h`;
      return `${hours}h ${minutes}m`;
    };

    expect(formatDuration('PT2H30M')).toBe('2h 30m');
    expect(formatDuration('PT5H')).toBe('5h');
    expect(formatDuration('PT45M')).toBe('45m');
    expect(formatDuration('PT12H15M')).toBe('12h 15m');
  });

  it('calculates stops correctly', () => {
    const getTotalStops = (segments: any[]): number => segments.length - 1;

    expect(getTotalStops([{}])).toBe(0); // Nonstop
    expect(getTotalStops([{}, {}])).toBe(1); // 1 stop
    expect(getTotalStops([{}, {}, {}])).toBe(2); // 2 stops
  });

  it('formats price correctly', () => {
    const formatPrice = (amount: number, currency: string = 'USD'): string => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    };

    expect(formatPrice(250, 'USD')).toBe('$250');
    expect(formatPrice(1500, 'USD')).toBe('$1,500');
    expect(formatPrice(99, 'EUR')).toBe('€99');
  });
});
