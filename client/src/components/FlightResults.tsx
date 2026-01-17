/**
 * Flight Results Component
 * @author Tami
 * 
 * Displays list of flight results with sorting options and comparison
 * Demonstrates: Data list rendering, sorting, empty states
 */

import { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Button,
  Snackbar,
} from '@mui/material';
import { SortRounded, RefreshRounded } from '@mui/icons-material';
import { FlightCard } from './FlightCard';
import { FlightResultsSkeleton } from './FlightResultsSkeleton';
import { FlightOffer, FlightDictionaries, FlightFilters } from '@shared/flight-types';
import { durationToMinutes, getTotalStops, getHour, formatDuration, formatTime, formatPrice as formatPriceUtil } from '@/lib/flightUtils';

type SortOption = 'price_asc' | 'price_desc' | 'duration_asc' | 'departure_asc' | 'stops_asc';

interface FlightResultsProps {
  flights: FlightOffer[];
  dictionaries?: FlightDictionaries;
  filters: FlightFilters;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onSelectFlight?: (flight: FlightOffer) => void;
  formatPrice?: (amount: number, currency: string) => string;
  onCompareToggle?: (flight: FlightOffer) => void;
  compareFlights?: FlightOffer[];
}

/**
 * Generate a shareable URL for a flight
 */
function generateFlightShareUrl(flight: FlightOffer, dictionaries?: FlightDictionaries): string {
  const outbound = flight.itineraries[0];
  const firstSegment = outbound.segments[0];
  const lastSegment = outbound.segments[outbound.segments.length - 1];
  
  const origin = firstSegment.departure.iataCode;
  const destination = lastSegment.arrival.iataCode;
  const departureDate = firstSegment.departure.at.split('T')[0];
  const price = flight.price.grandTotal;
  const currency = flight.price.currency;
  const airline = dictionaries?.carriers?.[flight.validatingAirlineCodes[0]] || flight.validatingAirlineCodes[0];
  
  // Create URL with search params
  const params = new URLSearchParams({
    origin,
    destination,
    date: departureDate,
    price,
    currency,
    airline,
    flightId: flight.id,
  });
  
  // Return URL (using current origin)
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return `${baseUrl}?${params.toString()}`;
}

/**
 * Generate share text for a flight
 */
function generateFlightShareText(flight: FlightOffer, dictionaries?: FlightDictionaries): string {
  const outbound = flight.itineraries[0];
  const firstSegment = outbound.segments[0];
  const lastSegment = outbound.segments[outbound.segments.length - 1];
  
  const origin = firstSegment.departure.iataCode;
  const destination = lastSegment.arrival.iataCode;
  const departureDate = new Date(firstSegment.departure.at).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const departureTime = formatTime(firstSegment.departure.at);
  const arrivalTime = formatTime(lastSegment.arrival.at);
  const duration = formatDuration(outbound.duration);
  const stops = outbound.segments.length - 1;
  const stopsText = stops === 0 ? 'Nonstop' : stops === 1 ? '1 stop' : `${stops} stops`;
  const price = formatPriceUtil(flight.price.grandTotal, flight.price.currency);
  const airline = dictionaries?.carriers?.[flight.validatingAirlineCodes[0]] || flight.validatingAirlineCodes[0];
  
  return `✈️ Flight Deal: ${origin} → ${destination}
📅 ${departureDate}
🕐 ${departureTime} - ${arrivalTime} (${duration}, ${stopsText})
✈️ ${airline}
💰 ${price}

Found on SkySearch`;
}

export function FlightResults({
  flights,
  dictionaries,
  filters,
  isLoading,
  error,
  onRetry,
  onSelectFlight,
  formatPrice,
  onCompareToggle,
  compareFlights = [],
}: FlightResultsProps) {
  const [sortBy, setSortBy] = useState<SortOption>('price_asc');
  const [shareSnackbar, setShareSnackbar] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });

  // Handle share flight
  const handleShareFlight = async (flight: FlightOffer) => {
    const shareUrl = generateFlightShareUrl(flight, dictionaries);
    const shareText = generateFlightShareText(flight, dictionaries);
    
    // Try native share API first (mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Flight Deal from SkySearch',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // User cancelled or share failed, fall back to clipboard
        if ((err as Error).name === 'AbortError') return;
      }
    }
    
    // Fall back to clipboard
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
      setShareSnackbar({ open: true, message: 'Flight link copied to clipboard!' });
    } catch (err) {
      // Final fallback - show the URL in a prompt
      setShareSnackbar({ open: true, message: 'Could not copy link. Please copy manually.' });
    }
  };

  // Apply filters
  const filteredFlights = useMemo(() => {
    return flights.filter((flight) => {
      const price = parseFloat(flight.price.grandTotal);
      const outboundStops = getTotalStops(flight.itineraries[0].segments);
      const departureHour = getHour(flight.itineraries[0].segments[0].departure.at);
      const arrivalHour = getHour(
        flight.itineraries[0].segments[flight.itineraries[0].segments.length - 1].arrival.at
      );

      // Price filter
      if (price < filters.priceRange[0] || price > filters.priceRange[1]) {
        return false;
      }

      // Stops filter
      if (filters.stops !== 'any') {
        if (filters.stops === 'nonstop' && outboundStops !== 0) return false;
        if (filters.stops === '1stop' && outboundStops !== 1) return false;
        if (filters.stops === '2plus' && outboundStops < 2) return false;
      }

      // Airlines filter
      if (filters.airlines.length > 0) {
        const flightAirlines = flight.validatingAirlineCodes;
        if (!flightAirlines.some((code) => filters.airlines.includes(code))) {
          return false;
        }
      }

      // Departure time filter
      if (
        departureHour < filters.departureTimeRange[0] ||
        departureHour > filters.departureTimeRange[1]
      ) {
        return false;
      }

      // Arrival time filter
      if (
        arrivalHour < filters.arrivalTimeRange[0] ||
        arrivalHour > filters.arrivalTimeRange[1]
      ) {
        return false;
      }

      return true;
    });
  }, [flights, filters]);

  // Sort flights
  const sortedFlights = useMemo(() => {
    const sorted = [...filteredFlights];

    switch (sortBy) {
      case 'price_asc':
        sorted.sort(
          (a, b) => parseFloat(a.price.grandTotal) - parseFloat(b.price.grandTotal)
        );
        break;
      case 'price_desc':
        sorted.sort(
          (a, b) => parseFloat(b.price.grandTotal) - parseFloat(a.price.grandTotal)
        );
        break;
      case 'duration_asc':
        sorted.sort(
          (a, b) =>
            durationToMinutes(a.itineraries[0].duration) -
            durationToMinutes(b.itineraries[0].duration)
        );
        break;
      case 'departure_asc':
        sorted.sort((a, b) => {
          const aTime = new Date(a.itineraries[0].segments[0].departure.at).getTime();
          const bTime = new Date(b.itineraries[0].segments[0].departure.at).getTime();
          return aTime - bTime;
        });
        break;
      case 'stops_asc':
        sorted.sort(
          (a, b) =>
            getTotalStops(a.itineraries[0].segments) -
            getTotalStops(b.itineraries[0].segments)
        );
        break;
    }

    return sorted;
  }, [filteredFlights, sortBy]);

  // Check if flight is in compare list
  const isInCompare = (flightId: string) => {
    return compareFlights.some(f => f.id === flightId);
  };

  // Loading state
  if (isLoading) {
    return <FlightResultsSkeleton count={5} />;
  }

  // Error state
  if (error) {
    return (
      <Alert
        severity="error"
        action={
          onRetry && (
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={onRetry}
            >
              Retry
            </Button>
          )
        }
        sx={{ borderRadius: 2 }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          Failed to load flights
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {error.message || 'Please try again later'}
        </Typography>
      </Alert>
    );
  }

  // Empty state (no flights found)
  if (flights.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
          px: 3,
          backgroundColor: 'background.paper',
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No flights found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Try adjusting your search criteria or selecting different dates
        </Typography>
      </Box>
    );
  }

  // Empty state after filtering
  if (sortedFlights.length === 0) {
    return (
      <Box>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            0 of {flights.length} flights match your filters
          </Typography>
        </Box>

        <Box
          sx={{
            textAlign: 'center',
            py: 6,
            px: 3,
            backgroundColor: 'background.paper',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No flights match your filters
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your filter settings to see more results
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header with count and sort */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Showing {sortedFlights.length} of {flights.length} flights
        </Typography>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Sort by</InputLabel>
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            label="Sort by"
            startAdornment={<SortRounded sx={{ color: 'text.secondary', mr: 1 }} />}
          >
            <MenuItem value="price_asc">Price: Low to High</MenuItem>
            <MenuItem value="price_desc">Price: High to Low</MenuItem>
            <MenuItem value="duration_asc">Duration: Shortest</MenuItem>
            <MenuItem value="departure_asc">Departure: Earliest</MenuItem>
            <MenuItem value="stops_asc">Stops: Fewest</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Flight list */}
      <Box>
        {sortedFlights.map((flight) => (
          <FlightCard
            key={flight.id}
            flight={flight}
            dictionaries={dictionaries}
            onSelect={onSelectFlight}
            formatPrice={formatPrice}
            onCompareToggle={onCompareToggle}
            isInCompare={isInCompare(flight.id)}
            compareDisabled={compareFlights.length >= 3 && !isInCompare(flight.id)}
            onShare={handleShareFlight}
          />
        ))}
      </Box>

      {/* Share Snackbar */}
      <Snackbar
        open={shareSnackbar.open}
        autoHideDuration={3000}
        onClose={() => setShareSnackbar({ ...shareSnackbar, open: false })}
        message={shareSnackbar.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
