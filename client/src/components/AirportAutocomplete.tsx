/**
 * Airport Autocomplete Component
 * @author Tami
 * 
 * MUI Autocomplete with debounced search for airports/cities
 * Demonstrates: Complex autocomplete, REST API integration, loading states
 */

import { useState, useCallback } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import { FlightTakeoff, FlightLand, LocationOn } from '@mui/icons-material';
import { trpc } from '@/lib/trpc';
import { Airport } from '@shared/flight-types';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

interface AirportAutocompleteProps {
  label: string;
  value: Airport | null;
  onChange: (airport: Airport | null) => void;
  type: 'origin' | 'destination';
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
}

export function AirportAutocomplete({
  label,
  value,
  onChange,
  type,
  error,
  helperText,
  disabled,
}: AirportAutocompleteProps) {
  const [inputValue, setInputValue] = useState('');
  const debouncedInput = useDebouncedValue(inputValue, 300);

  // Query airports based on debounced input
  const { data: options = [], isLoading } = trpc.flights.searchLocations.useQuery(
    { keyword: debouncedInput },
    {
      enabled: debouncedInput.length >= 2,
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    }
  );

  const handleInputChange = useCallback((_: any, newInputValue: string) => {
    setInputValue(newInputValue);
  }, []);

  const handleChange = useCallback(
    (_: any, newValue: Airport | null) => {
      onChange(newValue);
    },
    [onChange]
  );

  const Icon = type === 'origin' ? FlightTakeoff : FlightLand;

  return (
    <Autocomplete
      value={value}
      onChange={handleChange}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      options={options}
      getOptionLabel={(option) =>
        `${option.cityName || option.name} (${option.iataCode})`
      }
      isOptionEqualToValue={(option, val) => option.iataCode === val.iataCode}
      loading={isLoading}
      disabled={disabled}
      filterOptions={(x) => x} // Disable client-side filtering, use server results
      noOptionsText={
        inputValue.length < 2
          ? 'Type at least 2 characters'
          : 'No airports found'
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={error}
          helperText={helperText}
          placeholder={type === 'origin' ? 'Where from?' : 'Where to?'}
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <InputAdornment position="start">
                <Icon sx={{ color: 'primary.main', ml: 0.5 }} />
              </InputAdornment>
            ),
            endAdornment: (
              <>
                {isLoading ? (
                  <CircularProgress color="primary" size={20} />
                ) : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      renderOption={(props, option) => {
        const { key, ...otherProps } = props;
        return (
          <Box
            component="li"
            key={option.iataCode}
            {...otherProps}
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1.5,
              py: 1.5,
              backgroundColor: 'transparent',
            }}
          >
            <LocationOn
              sx={{
                color: '#0f4c81',
                fontSize: 20,
                mt: 0.25,
              }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 600,
                  color: '#1e293b',
                  lineHeight: 1.3,
                }}
              >
                {option.cityName || option.name}
                <Typography
                  component="span"
                  sx={{
                    ml: 1,
                    color: '#0f4c81',
                    fontWeight: 700,
                  }}
                >
                  {option.iataCode}
                </Typography>
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: '#475569',
                  fontSize: '0.8125rem',
                  fontWeight: 400,
                }}
              >
                {option.name}
                {option.countryName && `, ${option.countryName}`}
              </Typography>
            </Box>
          </Box>
        );
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          pr: 1,
        },
      }}
    />
  );
}
