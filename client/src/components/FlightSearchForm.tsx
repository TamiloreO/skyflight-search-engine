/**
 * Flight Search Form Component
 * @author Tami
 * 
 * Main search form with origin, destination, dates, passengers, and cabin class
 * Mobile-first responsive design with proper spacing and touch targets
 * Auto-advances from departure date to return date picker
 */

import { useState, useCallback, useRef } from 'react';
import {
  Box,
  Button,
  Paper,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  useMediaQuery,
  useTheme,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  SwapHoriz,
  SwapVert,
  Search,
  Person,
  AirlineSeatReclineExtra,
} from '@mui/icons-material';
import dayjs, { Dayjs } from 'dayjs';
import { AirportAutocomplete } from './AirportAutocomplete';
import { Airport, FlightSearchParams } from '@shared/flight-types';

type TravelClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';

const CABIN_CLASSES: { value: TravelClass; label: string }[] = [
  { value: 'ECONOMY', label: 'Economy' },
  { value: 'PREMIUM_ECONOMY', label: 'Premium Economy' },
  { value: 'BUSINESS', label: 'Business' },
  { value: 'FIRST', label: 'First Class' },
];

interface FlightSearchFormProps {
  onSearch: (params: FlightSearchParams) => void;
  isLoading?: boolean;
  tripType?: 'roundtrip' | 'oneway';
  initialValues?: {
    origin?: Airport | null;
    destination?: Airport | null;
    departureDate?: string;
    returnDate?: string;
    passengers?: number;
    travelClass?: TravelClass;
  };
}

export function FlightSearchForm({
  onSearch,
  isLoading,
  tripType = 'roundtrip',
  initialValues,
}: FlightSearchFormProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  // Form state
  const [origin, setOrigin] = useState<Airport | null>(
    initialValues?.origin || null
  );
  const [destination, setDestination] = useState<Airport | null>(
    initialValues?.destination || null
  );
  const [departureDate, setDepartureDate] = useState<Dayjs | null>(
    initialValues?.departureDate ? dayjs(initialValues.departureDate) : null
  );
  const [returnDate, setReturnDate] = useState<Dayjs | null>(
    initialValues?.returnDate ? dayjs(initialValues.returnDate) : null
  );
  const [passengers, setPassengers] = useState(initialValues?.passengers || 1);
  const [travelClass, setTravelClass] = useState<TravelClass>(
    initialValues?.travelClass || 'ECONOMY'
  );
  // tripType is now passed as a prop from parent

  // Date picker open state for auto-advance
  const [returnDateOpen, setReturnDateOpen] = useState(false);

  // Validation state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Swap origin and destination
  const handleSwap = useCallback(() => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  }, [origin, destination]);

  // Validate form
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!origin) {
      newErrors.origin = 'Please select origin';
    }
    if (!destination) {
      newErrors.destination = 'Please select destination';
    }
    if (!departureDate) {
      newErrors.departureDate = 'Please select departure date';
    }
    if (tripType === 'roundtrip' && !returnDate) {
      newErrors.returnDate = 'Please select return date';
    }
    if (
      departureDate &&
      returnDate &&
      returnDate.isBefore(departureDate)
    ) {
      newErrors.returnDate = 'Return date must be after departure';
    }
    if (origin && destination && origin.iataCode === destination.iataCode) {
      newErrors.destination = 'Origin and destination must be different';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [origin, destination, departureDate, returnDate, tripType]);

  // Handle search
  const handleSearch = useCallback(() => {
    if (!validateForm()) return;

    const params: FlightSearchParams = {
      originLocationCode: origin!.iataCode,
      destinationLocationCode: destination!.iataCode,
      departureDate: departureDate!.format('YYYY-MM-DD'),
      adults: passengers,
      travelClass: travelClass,
    };

    if (tripType === 'roundtrip' && returnDate) {
      params.returnDate = returnDate.format('YYYY-MM-DD');
    }

    onSearch(params);
  }, [
    validateForm,
    origin,
    destination,
    departureDate,
    returnDate,
    passengers,
    travelClass,
    tripType,
    onSearch,
  ]);

  // Track if we should auto-advance to return date
  const [shouldAutoAdvance, setShouldAutoAdvance] = useState(false);

  // Handle departure date change - mark for auto-advance
  const handleDepartureDateChange = useCallback((newDate: Dayjs | null) => {
    setDepartureDate(newDate);
    
    // Mark for auto-advance if round trip and date was selected
    if (newDate && tripType === 'roundtrip' && !returnDate) {
      setShouldAutoAdvance(true);
    }
  }, [tripType, returnDate]);

  // Handle departure date picker close - now open return date
  const handleDepartureDateClose = useCallback(() => {
    // Only auto-advance if we marked it and have a departure date
    if (shouldAutoAdvance && departureDate && tripType === 'roundtrip' && !returnDate) {
      // Delay to ensure departure picker is fully closed
      setTimeout(() => {
        setReturnDateOpen(true);
        setShouldAutoAdvance(false);
      }, 300);
    }
  }, [shouldAutoAdvance, departureDate, tripType, returnDate]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3, md: 3.5 },
          borderRadius: { xs: 3, md: 4 },
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
        }}
      >
        {/* Mobile Layout - Fully Stacked */}
        {isMobile ? (
          <Stack spacing={2.5}>
            {/* Origin Field */}
            <AirportAutocomplete
              label="From"
              value={origin}
              onChange={setOrigin}
              type="origin"
              error={!!errors.origin}
              helperText={errors.origin}
              disabled={isLoading}
            />

            {/* Swap Button - Centered */}
            <Box sx={{ display: 'flex', justifyContent: 'center', my: -0.5 }}>
              <Tooltip title="Swap">
                <IconButton
                  onClick={handleSwap}
                  disabled={isLoading}
                  size="small"
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'white',
                    width: 36,
                    height: 36,
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                    boxShadow: '0 2px 8px rgba(15, 76, 129, 0.25)',
                  }}
                >
                  <SwapVert fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Destination Field */}
            <AirportAutocomplete
              label="To"
              value={destination}
              onChange={setDestination}
              type="destination"
              error={!!errors.destination}
              helperText={errors.destination}
              disabled={isLoading}
            />

            {/* Departure Date - Full Width */}
            <DatePicker
              label="Departure"
              value={departureDate}
              onChange={handleDepartureDateChange}
              onClose={handleDepartureDateClose}
              disabled={isLoading}
              minDate={dayjs()}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!errors.departureDate,
                  helperText: errors.departureDate,
                },
              }}
            />

            {/* Return Date - Full Width (only for round trip) */}
            {tripType === 'roundtrip' && (
              <DatePicker
                label="Return"
                value={returnDate}
                onChange={setReturnDate}
                open={returnDateOpen}
                onOpen={() => setReturnDateOpen(true)}
                onClose={() => setReturnDateOpen(false)}
                disabled={isLoading}
                minDate={departureDate || dayjs()}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.returnDate,
                    helperText: errors.returnDate,
                  },
                }}
              />
            )}

            {/* Passengers & Cabin Class Row */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              {/* Passengers */}
              <FormControl sx={{ flex: 1 }}>
                <InputLabel>Travelers</InputLabel>
                <Select
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  label="Travelers"
                  disabled={isLoading}
                  startAdornment={
                    <Person sx={{ color: 'primary.main', mr: 1 }} />
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <MenuItem key={num} value={num}>
                      {num} {num === 1 ? 'Adult' : 'Adults'}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Cabin Class */}
              <FormControl sx={{ flex: 1 }}>
                <InputLabel>Cabin</InputLabel>
                <Select
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value as TravelClass)}
                  label="Cabin"
                  disabled={isLoading}
                  startAdornment={
                    <AirlineSeatReclineExtra sx={{ color: 'primary.main', mr: 1, fontSize: 20 }} />
                  }
                >
                  {CABIN_CLASSES.map((cabin) => (
                    <MenuItem key={cabin.value} value={cabin.value}>
                      {cabin.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Search Button - Full Width */}
            <Button
              variant="contained"
              size="large"
              onClick={handleSearch}
              disabled={isLoading}
              startIcon={<Search />}
              fullWidth
              sx={{
                height: 52,
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 2.5,
                mt: 1,
              }}
            >
              Search Flights
            </Button>
          </Stack>
        ) : isTablet ? (
          /* Tablet Layout - 2 rows */
          <Stack spacing={2.5}>
            {/* Row 1: Origin, Swap, Destination */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2,
              }}
            >
              <Box sx={{ flex: 1 }}>
                <AirportAutocomplete
                  label="From"
                  value={origin}
                  onChange={setOrigin}
                  type="origin"
                  error={!!errors.origin}
                  helperText={errors.origin}
                  disabled={isLoading}
                />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 56,
                  flexShrink: 0,
                }}
              >
                <Tooltip title="Swap origin and destination">
                  <IconButton
                    onClick={handleSwap}
                    disabled={isLoading}
                    sx={{
                      backgroundColor: 'primary.main',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: 'primary.dark',
                      },
                      width: 44,
                      height: 44,
                      boxShadow: '0 2px 8px rgba(15, 76, 129, 0.25)',
                    }}
                  >
                    <SwapHoriz />
                  </IconButton>
                </Tooltip>
              </Box>
              <Box sx={{ flex: 1 }}>
                <AirportAutocomplete
                  label="To"
                  value={destination}
                  onChange={setDestination}
                  type="destination"
                  error={!!errors.destination}
                  helperText={errors.destination}
                  disabled={isLoading}
                />
              </Box>
            </Box>

            {/* Row 2: Dates, Passengers, Cabin, Search */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ flex: 1, minWidth: 140 }}>
                <DatePicker
                  label="Departure"
                  value={departureDate}
                  onChange={handleDepartureDateChange}
                  onClose={handleDepartureDateClose}
                  disabled={isLoading}
                  minDate={dayjs()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.departureDate,
                      helperText: errors.departureDate,
                    },
                  }}
                />
              </Box>
              {tripType === 'roundtrip' && (
                <Box sx={{ flex: 1, minWidth: 140 }}>
                  <DatePicker
                    label="Return"
                    value={returnDate}
                    onChange={setReturnDate}
                    open={returnDateOpen}
                    onOpen={() => setReturnDateOpen(true)}
                    onClose={() => setReturnDateOpen(false)}
                    disabled={isLoading}
                    minDate={departureDate || dayjs()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.returnDate,
                        helperText: errors.returnDate,
                      },
                    }}
                  />
                </Box>
              )}
              <Box sx={{ width: 130, flexShrink: 0 }}>
                <FormControl fullWidth>
                  <InputLabel>Travelers</InputLabel>
                  <Select
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    label="Travelers"
                    disabled={isLoading}
                    startAdornment={
                      <Person sx={{ color: 'primary.main', mr: 1 }} />
                    }
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <MenuItem key={num} value={num}>
                        {num} {num === 1 ? 'Adult' : 'Adults'}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ width: 150, flexShrink: 0 }}>
                <FormControl fullWidth>
                  <InputLabel>Cabin</InputLabel>
                  <Select
                    value={travelClass}
                    onChange={(e) => setTravelClass(e.target.value as TravelClass)}
                    label="Cabin"
                    disabled={isLoading}
                  >
                    {CABIN_CLASSES.map((cabin) => (
                      <MenuItem key={cabin.value} value={cabin.value}>
                        {cabin.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ flexShrink: 0 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleSearch}
                  disabled={isLoading}
                  startIcon={<Search />}
                  sx={{
                    height: 56,
                    px: 3,
                    minWidth: 130,
                    fontSize: '1rem',
                    fontWeight: 600,
                  }}
                >
                  Search
                </Button>
              </Box>
            </Box>
          </Stack>
        ) : (
          /* Desktop Layout - Two rows for better spacing */
          <Stack spacing={2.5}>
            {/* Row 1: Origin, Swap, Destination */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2,
              }}
            >
              {/* Origin */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <AirportAutocomplete
                  label="From"
                  value={origin}
                  onChange={setOrigin}
                  type="origin"
                  error={!!errors.origin}
                  helperText={errors.origin}
                  disabled={isLoading}
                />
              </Box>

              {/* Swap Button */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 56,
                  flexShrink: 0,
                }}
              >
                <Tooltip title="Swap origin and destination">
                  <IconButton
                    onClick={handleSwap}
                    disabled={isLoading}
                    sx={{
                      backgroundColor: 'primary.main',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: 'primary.dark',
                      },
                      width: 44,
                      height: 44,
                      boxShadow: '0 2px 8px rgba(15, 76, 129, 0.25)',
                    }}
                  >
                    <SwapHoriz />
                  </IconButton>
                </Tooltip>
              </Box>

              {/* Destination */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <AirportAutocomplete
                  label="To"
                  value={destination}
                  onChange={setDestination}
                  type="destination"
                  error={!!errors.destination}
                  helperText={errors.destination}
                  disabled={isLoading}
                />
              </Box>
            </Box>

            {/* Row 2: Dates, Passengers, Cabin, Search */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2,
              }}
            >
              {/* Departure Date */}
              <Box sx={{ width: 170, flexShrink: 0 }}>
                <DatePicker
                  label="Departure"
                  value={departureDate}
                  onChange={handleDepartureDateChange}
                  onClose={handleDepartureDateClose}
                  disabled={isLoading}
                  minDate={dayjs()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.departureDate,
                      helperText: errors.departureDate,
                    },
                  }}
                />
              </Box>

              {/* Return Date (only for round trip) */}
              {tripType === 'roundtrip' && (
                <Box sx={{ width: 170, flexShrink: 0 }}>
                  <DatePicker
                    label="Return"
                    value={returnDate}
                    onChange={setReturnDate}
                    open={returnDateOpen}
                    onOpen={() => setReturnDateOpen(true)}
                    onClose={() => setReturnDateOpen(false)}
                    disabled={isLoading}
                    minDate={departureDate || dayjs()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.returnDate,
                        helperText: errors.returnDate,
                      },
                    }}
                  />
                </Box>
              )}

              {/* Passengers */}
              <Box sx={{ width: 140, flexShrink: 0 }}>
                <FormControl fullWidth>
                  <InputLabel>Travelers</InputLabel>
                  <Select
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    label="Travelers"
                    disabled={isLoading}
                    startAdornment={
                      <Person sx={{ color: 'primary.main', mr: 1 }} />
                    }
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <MenuItem key={num} value={num}>
                        {num} {num === 1 ? 'Adult' : 'Adults'}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              {/* Cabin Class */}
              <Box sx={{ width: 170, flexShrink: 0 }}>
                <FormControl fullWidth>
                  <InputLabel>Cabin Class</InputLabel>
                  <Select
                    value={travelClass}
                    onChange={(e) => setTravelClass(e.target.value as TravelClass)}
                    label="Cabin Class"
                    disabled={isLoading}
                    startAdornment={
                      <AirlineSeatReclineExtra sx={{ color: 'primary.main', mr: 1, fontSize: 20 }} />
                    }
                  >
                    {CABIN_CLASSES.map((cabin) => (
                      <MenuItem key={cabin.value} value={cabin.value}>
                        {cabin.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              {/* Spacer */}
              <Box sx={{ flex: 1 }} />

              {/* Search Button */}
              <Box sx={{ flexShrink: 0 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleSearch}
                  disabled={isLoading}
                  startIcon={<Search />}
                  sx={{
                    height: 56,
                    px: 4,
                    minWidth: 160,
                    fontSize: '1rem',
                    fontWeight: 600,
                  }}
                >
                  Search Flights
                </Button>
              </Box>
            </Box>
          </Stack>
        )}
      </Paper>
    </LocalizationProvider>
  );
}
