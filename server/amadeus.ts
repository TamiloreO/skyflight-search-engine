/**
 * Amadeus API Service
 * @author Tami
 * 
 * Handles authentication and API calls to Amadeus Self-Service APIs
 * for flight search, airport autocomplete, and price analytics.
 */

import axios, { AxiosInstance } from 'axios';

const AMADEUS_BASE_URL = 'https://test.api.amadeus.com';

interface AmadeusToken {
  access_token: string;
  token_type: string;
  expires_in: number;
  expiresAt: number;
}

interface AmadeusLocation {
  type: string;
  subType: string;
  name: string;
  detailedName: string;
  id: string;
  iataCode: string;
  address: {
    cityName: string;
    cityCode: string;
    countryName: string;
    countryCode: string;
  };
}

interface FlightSegment {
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

interface FlightItinerary {
  duration: string;
  segments: FlightSegment[];
}

interface FlightOffer {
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

interface FlightSearchParams {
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

interface FlightDatePrice {
  type: string;
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  price: {
    total: string;
  };
}

class AmadeusService {
  private token: AmadeusToken | null = null;
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: AMADEUS_BASE_URL,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  }

  /**
   * Get OAuth2 access token from Amadeus
   */
  private async authenticate(): Promise<string> {
    // Check if we have a valid token
    if (this.token && Date.now() < this.token.expiresAt) {
      return this.token.access_token;
    }

    const clientId = process.env.AMADEUS_CLIENT_ID;
    const clientSecret = process.env.AMADEUS_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('Amadeus API credentials not configured');
    }

    try {
      const response = await this.client.post(
        '/v1/security/oauth2/token',
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
        }).toString()
      );

      this.token = {
        ...response.data,
        expiresAt: Date.now() + (response.data.expires_in - 60) * 1000, // Refresh 1 min early
      };

      return this.token!.access_token;
    } catch (error: any) {
      console.error('Amadeus authentication failed:', error.response?.data || error.message);
      throw new Error('Failed to authenticate with Amadeus API');
    }
  }

  /**
   * Make authenticated API request
   */
  private async request<T>(method: 'GET' | 'POST', endpoint: string, params?: any, data?: any): Promise<T> {
    const token = await this.authenticate();

    try {
      const response = await this.client.request({
        method,
        url: endpoint,
        params,
        data,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': method === 'POST' ? 'application/json' : 'application/x-www-form-urlencoded',
        },
      });

      return response.data;
    } catch (error: any) {
      console.error(`Amadeus API error [${endpoint}]:`, error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Search for airports and cities by keyword
   * Used for autocomplete functionality
   */
  async searchLocations(keyword: string): Promise<AmadeusLocation[]> {
    if (!keyword || keyword.length < 2) {
      return [];
    }

    try {
      const response = await this.request<{ data: AmadeusLocation[] }>(
        'GET',
        '/v1/reference-data/locations',
        {
          keyword: keyword.toUpperCase(),
          subType: 'AIRPORT,CITY',
          'page[limit]': 10,
        }
      );

      return response.data || [];
    } catch (error) {
      console.error('Location search failed:', error);
      return [];
    }
  }

  /**
   * Search for flight offers
   */
  async searchFlights(params: FlightSearchParams): Promise<{ data: FlightOffer[]; dictionaries: any }> {
    const searchParams: any = {
      originLocationCode: params.originLocationCode,
      destinationLocationCode: params.destinationLocationCode,
      departureDate: params.departureDate,
      adults: params.adults,
      currencyCode: params.currencyCode || 'USD',
      max: params.max || 50,
    };

    if (params.returnDate) {
      searchParams.returnDate = params.returnDate;
    }
    if (params.children) {
      searchParams.children = params.children;
    }
    if (params.infants) {
      searchParams.infants = params.infants;
    }
    if (params.travelClass) {
      searchParams.travelClass = params.travelClass;
    }
    if (params.nonStop !== undefined) {
      searchParams.nonStop = params.nonStop;
    }
    if (params.maxPrice) {
      searchParams.maxPrice = params.maxPrice;
    }

    const response = await this.request<{ data: FlightOffer[]; dictionaries: any }>(
      'GET',
      '/v2/shopping/flight-offers',
      searchParams
    );

    return response;
  }

  /**
   * Get flight price analytics for date range
   * Used for the price graph feature
   */
  async getFlightDates(
    origin: string,
    destination: string,
    departureDate: string,
    oneWay: boolean = false
  ): Promise<FlightDatePrice[]> {
    try {
      const response = await this.request<{ data: FlightDatePrice[] }>(
        'GET',
        '/v1/shopping/flight-dates',
        {
          origin,
          destination,
          departureDate,
          oneWay,
        }
      );

      return response.data || [];
    } catch (error) {
      // Flight dates API may not be available for all routes
      console.error('Flight dates API error:', error);
      return [];
    }
  }

  /**
   * Validate API credentials by making a simple request
   */
  async validateCredentials(): Promise<boolean> {
    try {
      await this.authenticate();
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const amadeusService = new AmadeusService();

// Export types for use in routers
export type {
  AmadeusLocation,
  FlightOffer,
  FlightSegment,
  FlightItinerary,
  FlightSearchParams,
  FlightDatePrice,
};
