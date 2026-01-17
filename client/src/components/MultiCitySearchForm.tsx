/**
 * Multi-City Search Form Component
 * @author Tami
 * 
 * Allows users to search for complex itineraries with multiple stops
 * Supports 2-6 flight legs with dynamic add/remove functionality
 */

import { useState, useCallback } from 'react';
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
  Typography,
  Divider,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  Add,
  Remove,
  Search,
  Person,
  AirlineSeatReclineExtra,
  FlightTakeoff,
} from '@mui/icons-material';
import dayjs, { Dayjs } from 'dayjs';
import { AirportAutocomplete } from './AirportAutocomplete';
import { Airport, FlightLeg, MultiCitySearchParams } from '@shared/flight-types';

type TravelClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';

const CABIN_CLASSES: { value: TravelClass; label: string }[] = [
  { value: 'ECONOMY', label: 'Economy' },
  { value: 'PREMIUM_ECONOMY', label: 'Premium Economy' },
  { value: 'BUSINESS', label: 'Business' },
  { value: 'FIRST', label: 'First Class' },
];

interface MultiCitySearchFormProps {
  onSearch: (params: MultiCitySearchParams) => void;
  isLoading?: boolean;
}

const createEmptyLeg = (id: string): FlightLeg => ({
  id,
  origin: null,
  destination: null,
  departureDate: null,
});

export function MultiCitySearchForm({
  onSearch,
  isLoading,
}: MultiCitySearchFormProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Form state - start with 2 legs
  const [legs, setLegs] = useState<FlightLeg[]>([
    createEmptyLeg('leg-1'),
    createEmptyLeg('leg-2'),
  ]);
  const [passengers, setPassengers] = useState(1);
  const [travelClass, setTravelClass] = useState<TravelClass>('ECONOMY');

  // Validation state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Add a new leg
  const handleAddLeg = useCallback(() => {
    if (legs.length >= 6) return;
    setLegs(prev => [...prev, createEmptyLeg(`leg-${Date.now()}`)]);
  }, [legs.length]);

  // Remove a leg
  const handleRemoveLeg = useCallback((legId: string) => {
    if (legs.length <= 2) return;
    setLegs(prev => prev.filter(leg => leg.id !== legId));
  }, [legs.length]);

  // Update a leg
  const updateLeg = useCallback((legId: string, updates: Partial<FlightLeg>) => {
    setLegs(prev => prev.map(leg => 
      leg.id === legId ? { ...leg, ...updates } : leg
    ));
  }, []);

  // Validate form
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    legs.forEach((leg, index) => {
      if (!leg.origin) {
        newErrors[`${leg.id}-origin`] = 'Select origin';
      }
      if (!leg.destination) {
        newErrors[`${leg.id}-destination`] = 'Select destination';
      }
      if (!leg.departureDate) {
        newErrors[`${leg.id}-date`] = 'Select date';
      }
      if (leg.origin && leg.destination && leg.origin.iataCode === leg.destination.iataCode) {
        newErrors[`${leg.id}-destination`] = 'Must be different';
      }
      // Check date order
      if (index > 0 && leg.departureDate && legs[index - 1].departureDate) {
        const prevDate = dayjs(legs[index - 1].departureDate);
        const currDate = dayjs(leg.departureDate);
        if (currDate.isBefore(prevDate)) {
          newErrors[`${leg.id}-date`] = 'Must be after previous leg';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [legs]);

  // Handle search
  const handleSearch = useCallback(() => {
    if (!validateForm()) return;

    const params: MultiCitySearchParams = {
      legs: legs.map(leg => ({
        originLocationCode: leg.origin!.iataCode,
        destinationLocationCode: leg.destination!.iataCode,
        departureDate: leg.departureDate!,
      })),
      adults: passengers,
      travelClass,
    };

    onSearch(params);
  }, [validateForm, legs, passengers, travelClass, onSearch]);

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
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <FlightTakeoff sx={{ color: 'primary.main' }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Multi-City Search
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
            {legs.length} flights
          </Typography>
        </Box>

        {/* Flight Legs */}
        <Stack spacing={2.5}>
          {legs.map((leg, index) => (
            <Box key={leg.id}>
              {/* Leg Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <Typography 
                  variant="subtitle2" 
                  sx={{ 
                    color: 'primary.main',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                  }}
                >
                  Flight {index + 1}
                </Typography>
                {legs.length > 2 && (
                  <Tooltip title="Remove flight">
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveLeg(leg.id)}
                      sx={{ ml: 1 }}
                    >
                      <Remove fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>

              {/* Leg Fields */}
              {isMobile ? (
                <Stack spacing={2}>
                  <AirportAutocomplete
                    label="From"
                    value={leg.origin}
                    onChange={(airport) => updateLeg(leg.id, { origin: airport })}
                    type="origin"
                    error={!!errors[`${leg.id}-origin`]}
                    helperText={errors[`${leg.id}-origin`]}
                    disabled={isLoading}
                  />
                  <AirportAutocomplete
                    label="To"
                    value={leg.destination}
                    onChange={(airport) => updateLeg(leg.id, { destination: airport })}
                    type="destination"
                    error={!!errors[`${leg.id}-destination`]}
                    helperText={errors[`${leg.id}-destination`]}
                    disabled={isLoading}
                  />
                  <DatePicker
                    label="Departure"
                    value={leg.departureDate ? dayjs(leg.departureDate) : null}
                    onChange={(date) => updateLeg(leg.id, { 
                      departureDate: date?.format('YYYY-MM-DD') || null 
                    })}
                    disabled={isLoading}
                    minDate={index > 0 && legs[index - 1].departureDate 
                      ? dayjs(legs[index - 1].departureDate) 
                      : dayjs()
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors[`${leg.id}-date`],
                        helperText: errors[`${leg.id}-date`],
                      },
                    }}
                  />
                </Stack>
              ) : (
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
                    <AirportAutocomplete
                      label="From"
                      value={leg.origin}
                      onChange={(airport) => updateLeg(leg.id, { origin: airport })}
                      type="origin"
                      error={!!errors[`${leg.id}-origin`]}
                      helperText={errors[`${leg.id}-origin`]}
                      disabled={isLoading}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <AirportAutocomplete
                      label="To"
                      value={leg.destination}
                      onChange={(airport) => updateLeg(leg.id, { destination: airport })}
                      type="destination"
                      error={!!errors[`${leg.id}-destination`]}
                      helperText={errors[`${leg.id}-destination`]}
                      disabled={isLoading}
                    />
                  </Box>
                  <Box sx={{ width: 170, flexShrink: 0 }}>
                    <DatePicker
                      label="Departure"
                      value={leg.departureDate ? dayjs(leg.departureDate) : null}
                      onChange={(date) => updateLeg(leg.id, { 
                        departureDate: date?.format('YYYY-MM-DD') || null 
                      })}
                      disabled={isLoading}
                      minDate={index > 0 && legs[index - 1].departureDate 
                        ? dayjs(legs[index - 1].departureDate) 
                        : dayjs()
                      }
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          error: !!errors[`${leg.id}-date`],
                          helperText: errors[`${leg.id}-date`],
                        },
                      }}
                    />
                  </Box>
                </Box>
              )}

              {/* Divider between legs */}
              {index < legs.length - 1 && (
                <Divider sx={{ mt: 2.5 }} />
              )}
            </Box>
          ))}
        </Stack>

        {/* Add Flight Button */}
        {legs.length < 6 && (
          <Button
            variant="outlined"
            startIcon={<Add />}
            onClick={handleAddLeg}
            disabled={isLoading}
            sx={{ mt: 2, textTransform: 'none' }}
          >
            Add Another Flight
          </Button>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Passengers & Cabin Class */}
        <Box sx={{ 
          display: 'flex', 
          gap: 2, 
          flexWrap: 'wrap',
          alignItems: 'flex-start',
        }}>
          <Box sx={{ width: isMobile ? '100%' : 140 }}>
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

          <Box sx={{ width: isMobile ? '100%' : 170 }}>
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

          <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleSearch}
              disabled={isLoading}
              startIcon={<Search />}
              sx={{
                height: 56,
                px: 4,
                minWidth: isMobile ? '100%' : 160,
                fontSize: '1rem',
                fontWeight: 600,
              }}
            >
              Search Flights
            </Button>
          </Box>
        </Box>
      </Paper>
    </LocalizationProvider>
  );
}
