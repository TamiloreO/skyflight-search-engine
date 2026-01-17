/**
 * Price Graph Component
 * @author Tami
 * 
 * Live price trend visualization using Recharts
 * Updates in real-time as filters are applied
 * Shows price distribution of filtered flight results
 */

import { useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Skeleton,
  useTheme,
  useMediaQuery,
  Chip,
} from '@mui/material';
import { TrendingUp, TrendingDown, Remove, Flight } from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import { FlightOffer, FlightFilters } from '@shared/flight-types';
import { formatPrice as defaultFormatPrice, getTotalStops, getHour } from '@/lib/flightUtils';

interface PriceGraphProps {
  flights: FlightOffer[];
  filters: FlightFilters;
  currency?: string;
  formatPrice?: (amount: number, fromCurrency?: string) => string;
  isLoading?: boolean;
}

interface PriceBucket {
  range: string;
  count: number;
  minPrice: number;
  maxPrice: number;
  flights: FlightOffer[];
}

export function PriceGraph({
  flights,
  filters,
  currency = 'USD',
  formatPrice: formatPriceProp,
  isLoading,
}: PriceGraphProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Apply filters to flights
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

      // Time filters
      if (
        departureHour < filters.departureTimeRange[0] ||
        departureHour > filters.departureTimeRange[1]
      ) {
        return false;
      }

      if (
        arrivalHour < filters.arrivalTimeRange[0] ||
        arrivalHour > filters.arrivalTimeRange[1]
      ) {
        return false;
      }

      return true;
    });
  }, [flights, filters]);

  // Calculate price distribution buckets
  const priceData = useMemo(() => {
    if (filteredFlights.length === 0) return [];

    const prices = filteredFlights.map(f => parseFloat(f.price.grandTotal));
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    // Create 6 price buckets
    const bucketCount = Math.min(6, filteredFlights.length);
    const range = maxPrice - minPrice;
    const bucketSize = range / bucketCount || 1;

    const buckets: PriceBucket[] = [];
    
    for (let i = 0; i < bucketCount; i++) {
      const bucketMin = minPrice + (i * bucketSize);
      const bucketMax = i === bucketCount - 1 ? maxPrice + 1 : minPrice + ((i + 1) * bucketSize);
      
      const flightsInBucket = filteredFlights.filter(f => {
        const price = parseFloat(f.price.grandTotal);
        return price >= bucketMin && price < bucketMax;
      });

      if (flightsInBucket.length > 0) {
        buckets.push({
          range: `$${Math.round(bucketMin)}-$${Math.round(bucketMax)}`,
          count: flightsInBucket.length,
          minPrice: bucketMin,
          maxPrice: bucketMax,
          flights: flightsInBucket,
        });
      }
    }

    return buckets;
  }, [filteredFlights]);

  // Calculate statistics from ALL filtered flights
  const stats = useMemo(() => {
    if (filteredFlights.length === 0) {
      return { min: 0, max: 0, avg: 0, count: 0, trend: 'neutral' as const };
    }

    const prices = filteredFlights.map(f => parseFloat(f.price.grandTotal));
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;

    // Determine price spread for trend indicator
    const spread = ((max - min) / avg) * 100;
    let trend: 'up' | 'down' | 'neutral' = 'neutral';
    if (spread > 30) trend = 'up'; // High price variance
    else if (spread < 10) trend = 'down'; // Low price variance (good for buyers)

    return { min, max, avg, count: filteredFlights.length, trend };
  }, [filteredFlights]);

  // Format price display
  const formatPriceDisplay = (amount: number) => {
    if (formatPriceProp) {
      return formatPriceProp(amount, 'USD');
    }
    return defaultFormatPrice(amount, currency);
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload as PriceBucket;

    return (
      <Paper
        elevation={3}
        sx={{
          p: 1.5,
          backgroundColor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          {data.range}
        </Typography>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>
          {data.count} flight{data.count !== 1 ? 's' : ''}
        </Typography>
      </Paper>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Skeleton variant="text" width={150} height={28} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
        <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
          <Skeleton variant="text" width={80} />
          <Skeleton variant="text" width={80} />
          <Skeleton variant="text" width={80} />
        </Box>
      </Paper>
    );
  }

  // Empty state
  if (filteredFlights.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          No price data available for current filters
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 2,
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Price Distribution
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {stats.count} flights in current results
          </Typography>
        </Box>

        {/* Price spread indicator */}
        <Chip
          size="small"
          icon={
            stats.trend === 'down' ? (
              <TrendingDown fontSize="small" />
            ) : stats.trend === 'up' ? (
              <TrendingUp fontSize="small" />
            ) : (
              <Remove fontSize="small" />
            )
          }
          label={
            stats.trend === 'down'
              ? 'Consistent pricing'
              : stats.trend === 'up'
              ? 'Wide price range'
              : 'Moderate range'
          }
          sx={{
            backgroundColor:
              stats.trend === 'down'
                ? 'success.light'
                : stats.trend === 'up'
                ? 'warning.light'
                : 'grey.100',
            '& .MuiChip-icon': {
              color:
                stats.trend === 'down'
                  ? 'success.dark'
                  : stats.trend === 'up'
                  ? 'warning.dark'
                  : 'text.secondary',
            },
            '& .MuiChip-label': {
              fontWeight: 600,
              color:
                stats.trend === 'down'
                  ? 'success.dark'
                  : stats.trend === 'up'
                  ? 'warning.dark'
                  : 'text.secondary',
            },
          }}
        />
      </Box>

      {/* Chart */}
      <Box sx={{ height: isMobile ? 180 : 220, mt: 2 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={priceData}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />
            <XAxis
              dataKey="range"
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={50}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              label={{ 
                value: 'Flights', 
                angle: -90, 
                position: 'insideLeft',
                style: { fontSize: 11, fill: '#64748b' }
              }}
              width={45}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="count"
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            >
              {priceData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === 0 ? '#10b981' : index === priceData.length - 1 ? '#f59e0b' : '#0f4c81'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Stats */}
      <Box
        sx={{
          display: 'flex',
          gap: { xs: 2, sm: 4 },
          mt: 2,
          pt: 2,
          borderTop: '1px solid',
          borderColor: 'divider',
          flexWrap: 'wrap',
        }}
      >
        <Box>
          <Typography variant="caption" color="text.secondary">
            Lowest
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: 'success.main' }}
          >
            {formatPriceDisplay(stats.min)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Average
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {formatPriceDisplay(stats.avg)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Highest
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: 'error.main' }}
          >
            {formatPriceDisplay(stats.max)}
          </Typography>
        </Box>
      </Box>

      {/* Quick insight */}
      <Box
        sx={{
          mt: 2,
          p: 1.5,
          borderRadius: 2,
          backgroundColor: 'primary.50',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Flight sx={{ fontSize: 18, color: 'primary.main' }} />
        <Typography variant="caption" color="primary.dark">
          {stats.min === stats.max
            ? `All ${stats.count} flights are priced at ${formatPriceDisplay(stats.min)}`
            : `Save up to ${formatPriceDisplay(stats.max - stats.min)} by choosing the cheapest option`}
        </Typography>
      </Box>
    </Paper>
  );
}
