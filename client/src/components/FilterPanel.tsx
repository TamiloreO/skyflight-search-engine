/**
 * Filter Panel Component
 * @author Tami
 * 
 * Complex filtering system with stops, price range, airlines, and time filters
 * Demonstrates: Complex filters, MUI Slider, multi-select, real-time updates
 */

import { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Slider,
  FormControl,
  FormControlLabel,
  RadioGroup,
  Radio,
  Checkbox,
  Chip,
  Button,
  Divider,
  Collapse,
  IconButton,
  useMediaQuery,
  useTheme,
  Drawer,
} from '@mui/material';
import {
  FilterList,
  ExpandMore,
  ExpandLess,
  Close,
  RestartAlt,
} from '@mui/icons-material';
import { FlightFilters } from '@shared/flight-types';
import { formatPrice } from '@/lib/flightUtils';
import { AirlineLogo } from './AirlineLogo';

interface FilterPanelProps {
  filters: FlightFilters;
  onFiltersChange: (filters: FlightFilters) => void;
  priceRange: [number, number];
  airlines: Array<{ code: string; name: string }>;
  currency?: string;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function FilterPanel({
  filters,
  onFiltersChange,
  priceRange,
  airlines,
  currency = 'USD',
  mobileOpen,
  onMobileClose,
}: FilterPanelProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Section collapse state
  const [expandedSections, setExpandedSections] = useState({
    stops: true,
    price: true,
    airlines: true,
    times: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Update individual filter
  const updateFilter = useCallback(
    <K extends keyof FlightFilters>(key: K, value: FlightFilters[K]) => {
      onFiltersChange({
        ...filters,
        [key]: value,
      });
    },
    [filters, onFiltersChange]
  );

  // Reset all filters
  const resetFilters = useCallback(() => {
    onFiltersChange({
      stops: 'any',
      priceRange: priceRange,
      airlines: [],
      departureTimeRange: [0, 24],
      arrivalTimeRange: [0, 24],
    });
  }, [onFiltersChange, priceRange]);

  // Check if any filters are active
  const hasActiveFilters =
    filters.stops !== 'any' ||
    filters.priceRange[0] !== priceRange[0] ||
    filters.priceRange[1] !== priceRange[1] ||
    filters.airlines.length > 0 ||
    filters.departureTimeRange[0] !== 0 ||
    filters.departureTimeRange[1] !== 24 ||
    filters.arrivalTimeRange[0] !== 0 ||
    filters.arrivalTimeRange[1] !== 24;

  // Format time for display
  const formatTimeLabel = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    if (hour === 24) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    return `${hour - 12} PM`;
  };

  const filterContent = (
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterList color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Filters
          </Typography>
        </Box>
        {hasActiveFilters && (
          <Button
            size="small"
            startIcon={<RestartAlt />}
            onClick={resetFilters}
            sx={{ textTransform: 'none' }}
          >
            Reset
          </Button>
        )}
      </Box>

      {/* Stops Filter */}
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            py: 1,
          }}
          onClick={() => toggleSection('stops')}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Stops
          </Typography>
          {expandedSections.stops ? <ExpandLess /> : <ExpandMore />}
        </Box>
        <Collapse in={expandedSections.stops}>
          <FormControl component="fieldset">
            <RadioGroup
              value={filters.stops}
              onChange={(e) =>
                updateFilter('stops', e.target.value as FlightFilters['stops'])
              }
            >
              <FormControlLabel
                value="any"
                control={<Radio size="small" />}
                label="Any number of stops"
              />
              <FormControlLabel
                value="nonstop"
                control={<Radio size="small" />}
                label="Nonstop only"
              />
              <FormControlLabel
                value="1stop"
                control={<Radio size="small" />}
                label="1 stop or fewer"
              />
              <FormControlLabel
                value="2plus"
                control={<Radio size="small" />}
                label="2+ stops"
              />
            </RadioGroup>
          </FormControl>
        </Collapse>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Price Range Filter */}
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            py: 1,
          }}
          onClick={() => toggleSection('price')}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Price
          </Typography>
          {expandedSections.price ? <ExpandLess /> : <ExpandMore />}
        </Box>
        <Collapse in={expandedSections.price}>
          <Box sx={{ px: 1, pt: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {formatPrice(filters.priceRange[0], currency)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatPrice(filters.priceRange[1], currency)}
              </Typography>
            </Box>
            <Slider
              value={filters.priceRange}
              onChange={(_, value) =>
                updateFilter('priceRange', value as [number, number])
              }
              min={priceRange[0]}
              max={priceRange[1]}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => formatPrice(value, currency)}
              sx={{ mt: 1 }}
            />
          </Box>
        </Collapse>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Airlines Filter */}
      {airlines.length > 0 && (
        <>
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                py: 1,
              }}
              onClick={() => toggleSection('airlines')}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                Airlines
              </Typography>
              {expandedSections.airlines ? <ExpandLess /> : <ExpandMore />}
            </Box>
            <Collapse in={expandedSections.airlines}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {airlines.map((airline) => (
                  <FormControlLabel
                    key={airline.code}
                    control={
                      <Checkbox
                        size="small"
                        checked={filters.airlines.includes(airline.code)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            updateFilter('airlines', [
                              ...filters.airlines,
                              airline.code,
                            ]);
                          } else {
                            updateFilter(
                              'airlines',
                              filters.airlines.filter((c) => c !== airline.code)
                            );
                          }
                        }}
                      />
                    }
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AirlineLogo 
                          code={airline.code} 
                          name={airline.name}
                          size="small"
                          showName
                        />
                      </Box>
                    }
                    sx={{ ml: 0 }}
                  />
                ))}
              </Box>
            </Collapse>
          </Box>

          <Divider sx={{ my: 2 }} />
        </>
      )}

      {/* Time Filters */}
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            py: 1,
          }}
          onClick={() => toggleSection('times')}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Times
          </Typography>
          {expandedSections.times ? <ExpandLess /> : <ExpandMore />}
        </Box>
        <Collapse in={expandedSections.times}>
          <Box sx={{ px: 1, pt: 2 }}>
            {/* Departure Time */}
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Departure Time
            </Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1,
              }}
            >
              <Typography variant="caption">
                {formatTimeLabel(filters.departureTimeRange[0])}
              </Typography>
              <Typography variant="caption">
                {formatTimeLabel(filters.departureTimeRange[1])}
              </Typography>
            </Box>
            <Slider
              value={filters.departureTimeRange}
              onChange={(_, value) =>
                updateFilter('departureTimeRange', value as [number, number])
              }
              min={0}
              max={24}
              step={1}
              valueLabelDisplay="auto"
              valueLabelFormat={formatTimeLabel}
            />

            {/* Arrival Time */}
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1, mt: 3 }}
            >
              Arrival Time
            </Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1,
              }}
            >
              <Typography variant="caption">
                {formatTimeLabel(filters.arrivalTimeRange[0])}
              </Typography>
              <Typography variant="caption">
                {formatTimeLabel(filters.arrivalTimeRange[1])}
              </Typography>
            </Box>
            <Slider
              value={filters.arrivalTimeRange}
              onChange={(_, value) =>
                updateFilter('arrivalTimeRange', value as [number, number])
              }
              min={0}
              max={24}
              step={1}
              valueLabelDisplay="auto"
              valueLabelFormat={formatTimeLabel}
            />
          </Box>
        </Collapse>
      </Box>
    </Box>
  );

  // Mobile drawer
  if (isMobile) {
    return (
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={onMobileClose}
        PaperProps={{
          sx: { width: 300, p: 2 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
          }}
        >
          <Typography variant="h6">Filters</Typography>
          <IconButton onClick={onMobileClose} size="small">
            <Close />
          </IconButton>
        </Box>
        {filterContent}
        <Button
          variant="contained"
          fullWidth
          onClick={onMobileClose}
          sx={{ mt: 2 }}
        >
          Apply Filters
        </Button>
      </Drawer>
    );
  }

  // Desktop sidebar
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        position: 'sticky',
        top: 16,
      }}
    >
      {filterContent}
    </Paper>
  );
}
