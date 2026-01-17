/**
 * Flight-related TypeScript Types
 * @author Tami
 * 
 * Type definitions for flight search functionality
 */

// Airport/Location types
export interface Airport {
  iataCode: string;
  name: string;
  cityName: string;
  countryName: string;
  type: string;
}

// Flight segment (single leg of a flight)
export interface FlightSegment {
  departure: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  arrival: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  carrierCode: string;
  number: string;
  aircraft: { code: string };
  operating?: { carrierCode: string };
  duration: string;
  numberOfStops: number;
}

// Flight itinerary (outbound or return journey)
export interface FlightItinerary {
  duration: string;
  segments: FlightSegment[];
}

// Complete flight offer
export interface FlightOffer {
  type: string;
  id: string;
  source: string;
  instantTicketingRequired: boolean;
  nonHomogeneous: boolean;
  oneWay: boolean;
  lastTicketingDate: string;
  numberOfBookableSeats: number;
  itineraries: FlightItinerary[];
  price: {
    currency: string;
    total: string;
    base: string;
    fees: Array<{ amount: string; type: string }>;
    grandTotal: string;
  };
  pricingOptions: {
    fareType: string[];
    includedCheckedBagsOnly: boolean;
  };
  validatingAirlineCodes: string[];
  travelerPricings: Array<{
    travelerId: string;
    fareOption: string;
    travelerType: string;
    price: {
      currency: string;
      total: string;
      base: string;
    };
    fareDetailsBySegment: Array<{
      segmentId: string;
      cabin: string;
      fareBasis: string;
      class: string;
      includedCheckedBags?: {
        weight?: number;
        weightUnit?: string;
        quantity?: number;
      };
    }>;
  }>;
}

// Dictionaries from Amadeus API
export interface FlightDictionaries {
  locations?: Record<string, { cityCode: string; countryCode: string }>;
  aircraft?: Record<string, string>;
  currencies?: Record<string, string>;
  carriers?: Record<string, string>;
}

// Search parameters
export interface FlightSearchParams {
  originLocationCode: string;
  destinationLocationCode: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children?: number;
  infants?: number;
  travelClass?: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
  nonStop?: boolean;
  currencyCode?: string;
  maxPrice?: number;
  max?: number;
}

// Multi-city flight leg
export interface FlightLeg {
  id: string;
  origin: Airport | null;
  destination: Airport | null;
  departureDate: string | null;
}

// Multi-city search parameters
export interface MultiCitySearchParams {
  legs: Array<{
    originLocationCode: string;
    destinationLocationCode: string;
    departureDate: string;
  }>;
  adults: number;
  children?: number;
  infants?: number;
  travelClass?: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
  currencyCode?: string;
  max?: number;
}

// Filter state
export interface FlightFilters {
  stops: 'any' | 'nonstop' | '1stop' | '2plus';
  priceRange: [number, number];
  airlines: string[];
  departureTimeRange: [number, number]; // Hours 0-24
  arrivalTimeRange: [number, number];
}

// Price data point for graph
export interface PriceDataPoint {
  date: string;
  price: number;
  formattedDate: string;
}

// Recent search entry
export interface RecentSearch {
  id: string;
  origin: Airport;
  destination: Airport;
  departureDate: string;
  returnDate?: string;
  passengers: number;
  timestamp: number;
}

// Price alert types
export interface CreatePriceAlertInput {
  originCode: string;
  originName: string;
  destinationCode: string;
  destinationName: string;
  departureDate: string;
  returnDate?: string;
  targetPrice: number;
  currency: string;
  adults: number;
  travelClass?: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
}

export interface PriceAlertData {
  id: number;
  userId: number;
  originCode: string;
  originName: string;
  destinationCode: string;
  destinationName: string;
  departureDate: string;
  returnDate: string | null;
  targetPrice: string;
  currency: string;
  adults: number;
  travelClass: string | null;
  isActive: boolean;
  lastCheckedPrice: string | null;
  lastCheckedAt: Date | null;
  triggeredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Flexible date calendar types
export interface FlexibleDatePrice {
  date: string;
  lowestPrice: number | null;
  flightCount: number;
}

export interface MonthlyPriceData {
  month: string; // YYYY-MM
  prices: FlexibleDatePrice[];
  cheapestDate: string | null;
  cheapestPrice: number | null;
}
