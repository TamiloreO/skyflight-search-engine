/**
 * Flight Utility Functions
 * @author Tami
 * 
 * Helper functions for formatting and processing flight data
 */

import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

/**
 * Format ISO duration string (PT2H30M) to readable format (2h 30m)
 */
export function formatDuration(isoDuration: string): string {
  // Parse ISO 8601 duration
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return isoDuration;

  const hours = match[1] ? parseInt(match[1]) : 0;
  const minutes = match[2] ? parseInt(match[2]) : 0;

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * Format ISO datetime to time string (HH:MM)
 */
export function formatTime(isoDateTime: string): string {
  return dayjs(isoDateTime).format('HH:mm');
}

/**
 * Format ISO datetime to date string
 */
export function formatDate(isoDateTime: string, format: string = 'MMM D'): string {
  return dayjs(isoDateTime).format(format);
}

/**
 * Format ISO datetime to full date string
 */
export function formatFullDate(isoDateTime: string): string {
  return dayjs(isoDateTime).format('ddd, MMM D, YYYY');
}

/**
 * Get stops label based on number of stops
 */
export function getStopsLabel(stops: number): string {
  if (stops === 0) return 'Nonstop';
  if (stops === 1) return '1 stop';
  return `${stops} stops`;
}

/**
 * Calculate layover duration between segments
 */
export function calculateLayover(
  arrivalTime: string,
  departureTime: string
): string {
  const arrival = dayjs(arrivalTime);
  const departure = dayjs(departureTime);
  const diff = departure.diff(arrival, 'minute');

  const hours = Math.floor(diff / 60);
  const minutes = diff % 60;

  if (hours === 0) return `${minutes}m layover`;
  if (minutes === 0) return `${hours}h layover`;
  return `${hours}h ${minutes}m layover`;
}

/**
 * Parse duration string to minutes for comparison
 */
export function durationToMinutes(isoDuration: string): number {
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return 0;

  const hours = match[1] ? parseInt(match[1]) : 0;
  const minutes = match[2] ? parseInt(match[2]) : 0;

  return hours * 60 + minutes;
}

/**
 * Get hour from ISO datetime (0-23)
 */
export function getHour(isoDateTime: string): number {
  return dayjs(isoDateTime).hour();
}

/**
 * Format price with currency
 */
export function formatPrice(amount: number | string, currency: string = 'USD'): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numAmount);
}

/**
 * Get unique airlines from flight offers
 */
export function getUniqueAirlines(
  flights: Array<{ validatingAirlineCodes: string[] }>,
  carriers?: Record<string, string>
): Array<{ code: string; name: string }> {
  const airlineSet = new Set<string>();

  flights.forEach((flight) => {
    flight.validatingAirlineCodes.forEach((code) => {
      airlineSet.add(code);
    });
  });

  return Array.from(airlineSet).map((code) => ({
    code,
    name: carriers?.[code] || code,
  }));
}

/**
 * Get price range from flight offers
 */
export function getPriceRange(
  flights: Array<{ price: { grandTotal: string } }>
): [number, number] {
  if (flights.length === 0) return [0, 1000];

  const prices = flights.map((f) => parseFloat(f.price.grandTotal));
  return [Math.floor(Math.min(...prices)), Math.ceil(Math.max(...prices))];
}

/**
 * Get total stops for an itinerary
 */
export function getTotalStops(segments: Array<any>): number {
  return segments.length - 1;
}

/**
 * Airport coordinates for CO2 calculation
 * Major airports with their lat/lng coordinates
 */
const AIRPORT_COORDINATES: Record<string, { lat: number; lng: number }> = {
  // North America
  JFK: { lat: 40.6413, lng: -73.7781 },
  LAX: { lat: 33.9425, lng: -118.4081 },
  ORD: { lat: 41.9742, lng: -87.9073 },
  ATL: { lat: 33.6407, lng: -84.4277 },
  DFW: { lat: 32.8998, lng: -97.0403 },
  DEN: { lat: 39.8561, lng: -104.6737 },
  SFO: { lat: 37.6213, lng: -122.3790 },
  SEA: { lat: 47.4502, lng: -122.3088 },
  MIA: { lat: 25.7959, lng: -80.2870 },
  BOS: { lat: 42.3656, lng: -71.0096 },
  EWR: { lat: 40.6895, lng: -74.1745 },
  LGA: { lat: 40.7769, lng: -73.8740 },
  CLT: { lat: 35.2140, lng: -80.9431 },
  PHX: { lat: 33.4373, lng: -112.0078 },
  IAH: { lat: 29.9902, lng: -95.3368 },
  MSP: { lat: 44.8848, lng: -93.2223 },
  DTW: { lat: 42.2124, lng: -83.3534 },
  PHL: { lat: 39.8744, lng: -75.2424 },
  LAS: { lat: 36.0840, lng: -115.1537 },
  MCO: { lat: 28.4312, lng: -81.3081 },
  YYZ: { lat: 43.6777, lng: -79.6248 },
  YVR: { lat: 49.1967, lng: -123.1815 },
  MEX: { lat: 19.4361, lng: -99.0719 },
  
  // Europe
  LHR: { lat: 51.4700, lng: -0.4543 },
  CDG: { lat: 49.0097, lng: 2.5479 },
  FRA: { lat: 50.0379, lng: 8.5622 },
  AMS: { lat: 52.3105, lng: 4.7683 },
  MAD: { lat: 40.4983, lng: -3.5676 },
  BCN: { lat: 41.2974, lng: 2.0833 },
  FCO: { lat: 41.8003, lng: 12.2389 },
  MUC: { lat: 48.3537, lng: 11.7750 },
  ZRH: { lat: 47.4647, lng: 8.5492 },
  VIE: { lat: 48.1103, lng: 16.5697 },
  DUB: { lat: 53.4264, lng: -6.2499 },
  LIS: { lat: 38.7756, lng: -9.1354 },
  CPH: { lat: 55.6180, lng: 12.6508 },
  OSL: { lat: 60.1976, lng: 11.1004 },
  ARN: { lat: 59.6519, lng: 17.9186 },
  HEL: { lat: 60.3172, lng: 24.9633 },
  BRU: { lat: 50.9014, lng: 4.4844 },
  IST: { lat: 41.2753, lng: 28.7519 },
  
  // Asia
  NRT: { lat: 35.7720, lng: 140.3929 },
  HND: { lat: 35.5494, lng: 139.7798 },
  PEK: { lat: 40.0799, lng: 116.6031 },
  PVG: { lat: 31.1443, lng: 121.8083 },
  HKG: { lat: 22.3080, lng: 113.9185 },
  SIN: { lat: 1.3644, lng: 103.9915 },
  ICN: { lat: 37.4602, lng: 126.4407 },
  BKK: { lat: 13.6900, lng: 100.7501 },
  DEL: { lat: 28.5562, lng: 77.1000 },
  BOM: { lat: 19.0896, lng: 72.8656 },
  DXB: { lat: 25.2532, lng: 55.3657 },
  DOH: { lat: 25.2609, lng: 51.6138 },
  AUH: { lat: 24.4330, lng: 54.6511 },
  KUL: { lat: 2.7456, lng: 101.7072 },
  MNL: { lat: 14.5086, lng: 121.0194 },
  TPE: { lat: 25.0797, lng: 121.2342 },
  
  // Oceania
  SYD: { lat: -33.9399, lng: 151.1753 },
  MEL: { lat: -37.6690, lng: 144.8410 },
  AKL: { lat: -37.0082, lng: 174.7850 },
  BNE: { lat: -27.3942, lng: 153.1218 },
  
  // South America
  GRU: { lat: -23.4356, lng: -46.4731 },
  EZE: { lat: -34.8222, lng: -58.5358 },
  SCL: { lat: -33.3930, lng: -70.7858 },
  BOG: { lat: 4.7016, lng: -74.1469 },
  LIM: { lat: -12.0219, lng: -77.1143 },
  
  // Africa
  JNB: { lat: -26.1367, lng: 28.2411 },
  CPT: { lat: -33.9715, lng: 18.6021 },
  CAI: { lat: 30.1219, lng: 31.4056 },
  CMN: { lat: 33.3675, lng: -7.5898 },
  NBO: { lat: -1.3192, lng: 36.9278 },
  ADD: { lat: 8.9779, lng: 38.7993 },
};

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Estimate flight distance based on duration (fallback when coordinates unavailable)
 * Average commercial flight speed: ~850 km/h
 */
function estimateDistanceFromDuration(durationMinutes: number): number {
  const avgSpeedKmPerHour = 850;
  return (durationMinutes / 60) * avgSpeedKmPerHour;
}

/**
 * Calculate CO2 emissions for a flight
 * Based on ICAO Carbon Emissions Calculator methodology
 * 
 * Emission factors (kg CO2 per passenger-km):
 * - Short haul (<1500 km): 0.255 kg/km
 * - Medium haul (1500-4000 km): 0.156 kg/km  
 * - Long haul (>4000 km): 0.150 kg/km
 * 
 * Additional factors:
 * - Business class: 2x economy
 * - First class: 3x economy
 * - Radiative forcing multiplier: 1.9 (accounts for non-CO2 effects at altitude)
 */
export function calculateCO2Emissions(
  segments: Array<{
    departure: { iataCode: string };
    arrival: { iataCode: string };
    duration: string;
  }>,
  cabinClass?: string
): { totalKg: number; perSegment: number[]; distance: number } {
  let totalDistance = 0;
  const perSegment: number[] = [];

  segments.forEach((segment) => {
    const origin = AIRPORT_COORDINATES[segment.departure.iataCode];
    const destination = AIRPORT_COORDINATES[segment.arrival.iataCode];

    let distance: number;
    if (origin && destination) {
      distance = calculateDistance(origin.lat, origin.lng, destination.lat, destination.lng);
    } else {
      // Fallback: estimate from duration
      const durationMinutes = durationToMinutes(segment.duration);
      distance = estimateDistanceFromDuration(durationMinutes);
    }

    // Determine emission factor based on distance
    let emissionFactor: number;
    if (distance < 1500) {
      emissionFactor = 0.255; // Short haul
    } else if (distance < 4000) {
      emissionFactor = 0.156; // Medium haul
    } else {
      emissionFactor = 0.150; // Long haul
    }

    // Apply radiative forcing multiplier
    const radiativeForcingMultiplier = 1.9;
    let segmentEmissions = distance * emissionFactor * radiativeForcingMultiplier;

    // Adjust for cabin class
    if (cabinClass) {
      const classLower = cabinClass.toLowerCase();
      if (classLower === 'business' || classLower === 'premium_economy') {
        segmentEmissions *= 2;
      } else if (classLower === 'first') {
        segmentEmissions *= 3;
      }
    }

    perSegment.push(Math.round(segmentEmissions));
    totalDistance += distance;
  });

  const totalKg = perSegment.reduce((sum, kg) => sum + kg, 0);

  return {
    totalKg,
    perSegment,
    distance: Math.round(totalDistance),
  };
}

/**
 * Format CO2 emissions for display
 */
export function formatCO2(kg: number): string {
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(1)}t CO₂`;
  }
  return `${Math.round(kg)} kg CO₂`;
}

/**
 * Get CO2 comparison text (e.g., "equivalent to X trees for a year")
 */
export function getCO2Comparison(kg: number): string {
  // Average tree absorbs ~22 kg CO2 per year
  const treesNeeded = Math.ceil(kg / 22);
  
  if (treesNeeded === 1) {
    return '1 tree absorbs this in a year';
  } else if (treesNeeded <= 10) {
    return `${treesNeeded} trees absorb this in a year`;
  } else {
    // Compare to driving
    // Average car emits ~0.21 kg CO2 per km
    const drivingKm = Math.round(kg / 0.21);
    return `Same as driving ${drivingKm.toLocaleString()} km`;
  }
}

/**
 * Get CO2 rating (low, medium, high) based on emissions
 */
export function getCO2Rating(kg: number, distanceKm: number): 'low' | 'medium' | 'high' {
  // Calculate emissions per km
  const emissionsPerKm = kg / distanceKm;
  
  // Thresholds based on industry averages
  if (emissionsPerKm < 0.2) return 'low';
  if (emissionsPerKm < 0.35) return 'medium';
  return 'high';
}
