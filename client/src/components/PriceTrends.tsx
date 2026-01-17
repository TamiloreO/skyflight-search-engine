/**
 * Price Trends Component
 * @author Tami
 * 
 * Shows price trends across multiple days using Amadeus Flight Dates API
 * Falls back to searching multiple dates when Flight Dates API unavailable
 * Includes dropdown to select time range (3 days, 1 week, 14 days, 1 month)
 */

import { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Skeleton,
  useTheme,
  useMediaQuery,
  Chip,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Alert,
  LinearProgress,
} from '@mui/material';
import { TrendingUp, TrendingDown, Remove, CalendarMonth, Search } from '@mui/icons-material';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
  Line,
} from 'recharts';
import { trpc } from '@/lib/trpc';
import { formatPrice as defaultFormatPrice } from '@/lib/flightUtils';

interface PriceTrendsProps {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  currency?: string;
  formatPrice?: (amount: number, fromCurrency?: string) => string;
  isOneWay?: boolean;
  adults?: number;
  travelClass?: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
}

type TimeRange = '3days' | '7days' | '14days' | '30days';

const TIME_RANGE_OPTIONS: { value: TimeRange; label: string; days: number }[] = [
  { value: '3days', label: '3 Days', days: 3 },
  { value: '7days', label: '1 Week', days: 7 },
  { value: '14days', label: '2 Weeks', days: 14 },
  { value: '30days', label: '1 Month', days: 30 },
];

interface PriceDataPoint {
  date: string;
  displayDate: string;
  price: number;
  isSearchedDate: boolean;
}

export function PriceTrends({
  origin,
  destination,
  departureDate,
  returnDate,
  currency = 'USD',
  formatPrice: formatPriceProp,
  isOneWay = false,
  adults = 1,
  travelClass,
}: PriceTrendsProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [timeRange, setTimeRange] = useState<TimeRange>('7days');
  const [useFallback, setUseFallback] = useState(false);

  // Get selected time range config
  const selectedRange = TIME_RANGE_OPTIONS.find(r => r.value === timeRange) || TIME_RANGE_OPTIONS[1];

  // First try the Flight Dates API
  const { data: flightDates, isLoading: isLoadingDates, error: datesError } = trpc.flights.getFlightDates.useQuery(
    {
      origin,
      destination,
      departureDate,
      oneWay: isOneWay,
    },
    {
      enabled: !!origin && !!destination && !!departureDate && !useFallback,
      staleTime: 10 * 60 * 1000,
      retry: 1,
    }
  );

  // Fallback: search multiple dates when Flight Dates API fails
  const { data: priceTrends, isLoading: isLoadingTrends } = trpc.flights.getPriceTrends.useQuery(
    {
      originLocationCode: origin,
      destinationLocationCode: destination,
      departureDate,
      returnDate,
      adults,
      travelClass,
      daysRange: selectedRange.days,
    },
    {
      enabled: !!origin && !!destination && !!departureDate && useFallback,
      staleTime: 5 * 60 * 1000,
      retry: 1,
    }
  );

  // Switch to fallback if Flight Dates API returns no data
  useEffect(() => {
    if (!isLoadingDates && (datesError || !flightDates || flightDates.length === 0)) {
      setUseFallback(true);
    }
  }, [isLoadingDates, datesError, flightDates]);

  // Process data from either source
  const priceData = useMemo<PriceDataPoint[]>(() => {
    // If using fallback data
    if (useFallback && priceTrends && priceTrends.length > 0) {
      return priceTrends
        .filter((item): item is { date: string; lowestPrice: number; flightCount: number } => 
          item.lowestPrice !== null
        )
        .map((item) => {
          const itemDate = new Date(item.date);
          const isSearched = item.date === departureDate;
          return {
            date: item.date,
            displayDate: itemDate.toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric' 
            }),
            price: item.lowestPrice,
            isSearchedDate: isSearched,
          };
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    // If using Flight Dates API data
    if (!useFallback && flightDates && flightDates.length > 0) {
      const searchDate = new Date(departureDate);
      const halfRange = Math.floor(selectedRange.days / 2);
      const startDate = new Date(searchDate);
      startDate.setDate(startDate.getDate() - halfRange);
      const endDate = new Date(searchDate);
      endDate.setDate(endDate.getDate() + halfRange);

      return flightDates
        .filter((item: any) => {
          const itemDate = new Date(item.departureDate);
          return itemDate >= startDate && itemDate <= endDate;
        })
        .map((item: any) => {
          const itemDate = new Date(item.departureDate);
          const isSearched = item.departureDate === departureDate;
          return {
            date: item.departureDate,
            displayDate: itemDate.toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric' 
            }),
            price: parseFloat(item.price.total),
            isSearchedDate: isSearched,
          };
        })
        .sort((a: PriceDataPoint, b: PriceDataPoint) => 
          new Date(a.date).getTime() - new Date(b.date).getTime()
        );
    }

    return [];
  }, [flightDates, priceTrends, departureDate, selectedRange.days, useFallback]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (priceData.length === 0) {
      return { min: 0, max: 0, avg: 0, trend: 'neutral' as const, searchedPrice: 0 };
    }

    const prices = priceData.map(d => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const searchedItem = priceData.find(d => d.isSearchedDate);
    const searchedPrice = searchedItem?.price || avg;

    let trend: 'up' | 'down' | 'neutral' = 'neutral';
    if (searchedPrice <= min * 1.05) trend = 'down';
    else if (searchedPrice >= max * 0.95) trend = 'up';

    return { min, max, avg, trend, searchedPrice };
  }, [priceData]);

  // Format price display
  const formatPriceDisplay = (amount: number) => {
    if (formatPriceProp) {
      return formatPriceProp(amount, 'USD');
    }
    return defaultFormatPrice(amount, currency);
  };

  // Handle time range change - reset fallback to try API first with new range
  const handleTimeRangeChange = (event: SelectChangeEvent) => {
    const newRange = event.target.value as TimeRange;
    setTimeRange(newRange);
    // If using fallback, trigger a new search with the new range
    // The query will automatically refetch due to the daysRange dependency
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload as PriceDataPoint;

    return (
      <Paper
        elevation={3}
        sx={{
          p: 1.5,
          backgroundColor: 'background.paper',
          border: '1px solid',
          borderColor: data.isSearchedDate ? 'primary.main' : 'divider',
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          {new Date(data.date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </Typography>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>
          From {formatPriceDisplay(data.price)}
        </Typography>
        {data.isSearchedDate && (
          <Typography variant="caption" color="text.secondary">
            Your selected date
          </Typography>
        )}
      </Paper>
    );
  };

  const isLoading = isLoadingDates || (useFallback && isLoadingTrends);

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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Price Trends
            </Typography>
            {useFallback && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <Search sx={{ fontSize: 14, color: 'primary.main' }} />
                <Typography variant="caption" color="primary">
                  Searching prices for {selectedRange.days} days...
                </Typography>
              </Box>
            )}
          </Box>
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select
              value={timeRange}
              onChange={handleTimeRangeChange}
              sx={{ fontSize: '0.875rem' }}
            >
              {TIME_RANGE_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        {useFallback && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
        <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
          <Skeleton variant="text" width={80} />
          <Skeleton variant="text" width={80} />
          <Skeleton variant="text" width={80} />
        </Box>
      </Paper>
    );
  }

  // No data state - show message
  if (priceData.length === 0) {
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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Price Trends
          </Typography>
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select
              value={timeRange}
              onChange={handleTimeRangeChange}
              sx={{ fontSize: '0.875rem' }}
            >
              {TIME_RANGE_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          <Typography variant="body2">
            Unable to load price trends for this route. Try a different date range or search again.
          </Typography>
        </Alert>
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
            Price Trends
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Lowest prices by departure date
            {useFallback && ' (live search)'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Price indicator chip */}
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
                ? 'Good price'
                : stats.trend === 'up'
                ? 'High price'
                : 'Average'
            }
            sx={{
              backgroundColor:
                stats.trend === 'down'
                  ? 'success.light'
                  : stats.trend === 'up'
                  ? 'error.light'
                  : 'grey.100',
              '& .MuiChip-icon': {
                color:
                  stats.trend === 'down'
                    ? 'success.dark'
                    : stats.trend === 'up'
                    ? 'error.dark'
                    : 'text.secondary',
              },
              '& .MuiChip-label': {
                fontWeight: 600,
                color:
                  stats.trend === 'down'
                    ? 'success.dark'
                    : stats.trend === 'up'
                    ? 'error.dark'
                    : 'text.secondary',
              },
            }}
          />

          {/* Time range selector */}
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select
              value={timeRange}
              onChange={handleTimeRangeChange}
              sx={{ 
                fontSize: '0.875rem',
                '& .MuiSelect-select': {
                  py: 0.75,
                },
              }}
              startAdornment={
                <CalendarMonth sx={{ fontSize: 16, color: 'text.secondary', mr: 0.5 }} />
              }
            >
              {TIME_RANGE_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Chart */}
      <Box sx={{ height: isMobile ? 180 : 220, mt: 2 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={priceData}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0f4c81" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#0f4c81" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />
            <XAxis
              dataKey="displayDate"
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value}`}
              domain={['dataMin - 50', 'dataMax + 50']}
              width={55}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Average price reference line */}
            <ReferenceLine
              y={stats.avg}
              stroke="#94a3b8"
              strokeDasharray="5 5"
              label={{
                value: 'Avg',
                position: 'right',
                fill: '#94a3b8',
                fontSize: 10,
              }}
            />
            
            {/* Area under the line */}
            <Area
              type="monotone"
              dataKey="price"
              stroke="none"
              fill="url(#priceGradient)"
            />
            
            {/* Price line */}
            <Line
              type="monotone"
              dataKey="price"
              stroke="#0f4c81"
              strokeWidth={2}
              dot={(props: any) => {
                const { cx, cy, payload } = props;
                if (payload.isSearchedDate) {
                  return (
                    <circle
                      key={`dot-${payload.date}`}
                      cx={cx}
                      cy={cy}
                      r={6}
                      fill="#0f4c81"
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  );
                }
                return (
                  <circle
                    key={`dot-${payload.date}`}
                    cx={cx}
                    cy={cy}
                    r={3}
                    fill="#0f4c81"
                  />
                );
              }}
              activeDot={{
                r: 6,
                fill: '#0f4c81',
                stroke: '#fff',
                strokeWidth: 2,
              }}
            />
          </ComposedChart>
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

      {/* Insight */}
      {stats.searchedPrice > 0 && stats.min < stats.searchedPrice && (
        <Box
          sx={{
            mt: 2,
            p: 1.5,
            borderRadius: 2,
            backgroundColor: 'success.50',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <TrendingDown sx={{ fontSize: 18, color: 'success.main' }} />
          <Typography variant="caption" color="success.dark">
            Save {formatPriceDisplay(stats.searchedPrice - stats.min)} by flying on a different date
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
