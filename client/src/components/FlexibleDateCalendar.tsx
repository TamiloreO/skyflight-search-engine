/**
 * Flexible Date Calendar Component
 * @author Tami
 * 
 * Shows a calendar grid with prices for each day of the month
 * Allows users to find the cheapest travel dates at a glance
 */

import { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Skeleton,
  useTheme,
  useMediaQuery,
  Chip,
  Alert,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Star,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import { trpc } from '@/lib/trpc';

interface FlexibleDateCalendarProps {
  origin: string;
  destination: string;
  onSelectDate: (date: string) => void;
  selectedDate?: string;
  returnDate?: string;
  adults?: number;
  travelClass?: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
  formatPrice?: (amount: number) => string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function FlexibleDateCalendar({
  origin,
  destination,
  onSelectDate,
  selectedDate,
  returnDate,
  adults = 1,
  travelClass,
  formatPrice,
}: FlexibleDateCalendarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // Current month being displayed
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = dayjs();
    return today.format('YYYY-MM');
  });

  // Parse current month
  const monthDate = useMemo(() => dayjs(currentMonth + '-01'), [currentMonth]);
  const monthName = monthDate.format('MMMM YYYY');

  // Fetch monthly prices
  const { data: monthlyData, isLoading, error } = trpc.flights.getMonthlyPrices.useQuery(
    {
      originLocationCode: origin,
      destinationLocationCode: destination,
      month: currentMonth,
      returnDate,
      adults,
      travelClass,
    },
    {
      enabled: !!origin && !!destination,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const firstDay = monthDate.startOf('month');
    const lastDay = monthDate.endOf('month');
    const startPadding = firstDay.day(); // 0-6 (Sun-Sat)
    const daysInMonth = lastDay.date();
    const today = dayjs().startOf('day');

    const days: Array<{
      date: string | null;
      dayNum: number | null;
      price: number | null;
      isPast: boolean;
      isCheapest: boolean;
      isSelected: boolean;
    }> = [];

    // Add padding for days before the 1st
    for (let i = 0; i < startPadding; i++) {
      days.push({ date: null, dayNum: null, price: null, isPast: true, isCheapest: false, isSelected: false });
    }

    // Add actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = monthDate.date(day);
      const dateStr = date.format('YYYY-MM-DD');
      const isPast = date.isBefore(today);
      
      // Find price for this date
      const priceData = monthlyData?.prices.find(p => p.date === dateStr);
      const price = priceData?.lowestPrice ?? null;
      const isCheapest = monthlyData?.cheapestDate === dateStr;
      const isSelected = selectedDate === dateStr;

      days.push({
        date: dateStr,
        dayNum: day,
        price,
        isPast,
        isCheapest,
        isSelected,
      });
    }

    // Add padding to complete the last week
    const remaining = 7 - (days.length % 7);
    if (remaining < 7) {
      for (let i = 0; i < remaining; i++) {
        days.push({ date: null, dayNum: null, price: null, isPast: true, isCheapest: false, isSelected: false });
      }
    }

    return days;
  }, [monthDate, monthlyData, selectedDate]);

  // Navigation handlers
  const handlePrevMonth = () => {
    const prev = monthDate.subtract(1, 'month');
    // Don't go before current month
    if (prev.isBefore(dayjs().startOf('month'))) return;
    setCurrentMonth(prev.format('YYYY-MM'));
  };

  const handleNextMonth = () => {
    const next = monthDate.add(1, 'month');
    // Limit to 6 months ahead
    if (next.isAfter(dayjs().add(6, 'month'))) return;
    setCurrentMonth(next.format('YYYY-MM'));
  };

  // Format price for display
  const displayPrice = (price: number) => {
    if (formatPrice) return formatPrice(price);
    return `$${Math.round(price)}`;
  };

  // Get price color based on value
  const getPriceColor = (price: number | null, isCheapest: boolean) => {
    if (price === null) return 'text.disabled';
    if (isCheapest) return 'success.main';
    
    const cheapest = monthlyData?.cheapestPrice || price;
    const ratio = price / cheapest;
    
    if (ratio <= 1.1) return 'success.main';
    if (ratio <= 1.3) return 'warning.main';
    return 'error.main';
  };

  const canGoPrev = !monthDate.subtract(1, 'month').isBefore(dayjs().startOf('month'));
  const canGoNext = !monthDate.add(1, 'month').isAfter(dayjs().add(6, 'month'));

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <IconButton 
          onClick={handlePrevMonth} 
          disabled={!canGoPrev || isLoading}
          size="small"
        >
          <ChevronLeft />
        </IconButton>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {monthName}
        </Typography>
        <IconButton 
          onClick={handleNextMonth} 
          disabled={!canGoNext || isLoading}
          size="small"
        >
          <ChevronRight />
        </IconButton>
      </Box>

      {/* Cheapest indicator */}
      {monthlyData?.cheapestDate && monthlyData?.cheapestPrice && (
        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
          <Chip
            icon={<Star sx={{ fontSize: 16 }} />}
            label={`Cheapest: ${dayjs(monthlyData.cheapestDate).format('MMM D')} - ${displayPrice(monthlyData.cheapestPrice)}`}
            color="success"
            size="small"
            sx={{ fontWeight: 600 }}
          />
        </Box>
      )}

      {/* Weekday headers */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 0.5,
          mb: 1,
        }}
      >
        {WEEKDAYS.map(day => (
          <Box
            key={day}
            sx={{
              textAlign: 'center',
              py: 0.5,
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              {isMobile ? day.charAt(0) : day}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Calendar grid */}
      {isLoading ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}>
          {Array.from({ length: 35 }).map((_, i) => (
            <Skeleton 
              key={i} 
              variant="rectangular" 
              height={isMobile ? 50 : 60} 
              sx={{ borderRadius: 1 }} 
            />
          ))}
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          Failed to load prices. Please try again.
        </Alert>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 0.5,
          }}
        >
          {calendarDays.map((day, index) => (
            <Box
              key={index}
              onClick={() => {
                if (day.date && !day.isPast && day.price !== null) {
                  onSelectDate(day.date);
                }
              }}
              sx={{
                p: { xs: 0.5, sm: 1 },
                borderRadius: 1,
                minHeight: { xs: 50, sm: 60 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: day.date && !day.isPast && day.price !== null ? 'pointer' : 'default',
                backgroundColor: day.isSelected 
                  ? 'primary.main'
                  : day.isCheapest 
                    ? 'success.50'
                    : day.date && !day.isPast 
                      ? 'grey.50'
                      : 'transparent',
                border: day.isCheapest ? '2px solid' : '1px solid',
                borderColor: day.isSelected 
                  ? 'primary.main'
                  : day.isCheapest 
                    ? 'success.main'
                    : 'transparent',
                opacity: day.isPast || day.price === null ? 0.4 : 1,
                transition: 'all 0.15s ease',
                '&:hover': day.date && !day.isPast && day.price !== null ? {
                  backgroundColor: day.isSelected ? 'primary.dark' : 'primary.50',
                  transform: 'scale(1.02)',
                } : {},
              }}
            >
              {day.dayNum && (
                <>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: day.isSelected || day.isCheapest ? 700 : 500,
                      color: day.isSelected ? 'white' : 'text.primary',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    }}
                  >
                    {day.dayNum}
                  </Typography>
                  {day.price !== null && (
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color: day.isSelected 
                          ? 'white' 
                          : getPriceColor(day.price, day.isCheapest),
                        fontSize: { xs: '0.6rem', sm: '0.7rem' },
                        lineHeight: 1.2,
                      }}
                    >
                      {displayPrice(day.price)}
                    </Typography>
                  )}
                </>
              )}
            </Box>
          ))}
        </Box>
      )}

      {/* Legend */}
      <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 12, height: 12, borderRadius: 0.5, backgroundColor: 'success.main' }} />
          <Typography variant="caption" color="text.secondary">Cheapest</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 12, height: 12, borderRadius: 0.5, backgroundColor: 'warning.main' }} />
          <Typography variant="caption" color="text.secondary">Average</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 12, height: 12, borderRadius: 0.5, backgroundColor: 'error.main' }} />
          <Typography variant="caption" color="text.secondary">Higher</Typography>
        </Box>
      </Box>
    </Paper>
  );
}
