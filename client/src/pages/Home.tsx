/**
 * Home Page - Flight Search Engine
 * @author Tami
 * 
 * Main landing page with search form, results, filters, price trends, and comparison
 * Demonstrates: Complex state management, responsive layouts, real-time filtering
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  useMediaQuery,
  useTheme,
  ThemeProvider,
  CssBaseline,
  Badge,
  Button,
  Collapse,
  Fab,
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  Stack,
  Chip,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
} from '@mui/material';
import {
  FilterList,
  ExpandMore,
  ExpandLess,
  Flight,
  Close,
  Speed,
  AttachMoney,
  Compare,
  CheckCircle,
} from '@mui/icons-material';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { theme } from '@/lib/theme';
import { FlightSearchForm } from '@/components/FlightSearchForm';
import { FlightResults } from '@/components/FlightResults';
import { FilterPanel } from '@/components/FilterPanel';
import { PriceGraph } from '@/components/PriceGraph';
import { PriceTrends } from '@/components/PriceTrends';
import { FlightDetailsModal } from '@/components/FlightDetailsModal';
import { RecentSearches } from '@/components/RecentSearches';
import { useRecentSearches } from '@/hooks/useRecentSearches';
import { useCurrency } from '@/hooks/useCurrency';
import { CurrencySelector } from '@/components/CurrencySelector';
import { AirlineLogo } from '@/components/AirlineLogo';
import {
  FlightOffer,
  FlightSearchParams,
  FlightFilters,
  FlightDictionaries,
  Airport,
} from '@shared/flight-types';
import { NotificationsActive, Map as MapIcon } from '@mui/icons-material';
import { PriceAlertButton } from '@/components/PriceAlertButton';
import { FlexibleDateCalendar } from '@/components/FlexibleDateCalendar';
import { MultiCitySearchForm } from '@/components/MultiCitySearchForm';
import { durationToMinutes, formatDuration, getTotalStops, formatTime } from '@/lib/flightUtils';

export default function Home() {
  const [, setLocation] = useLocation();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));
  const isDesktop = useMediaQuery(muiTheme.breakpoints.up('lg'));

  // Search state
  const [searchParams, setSearchParams] = useState<FlightSearchParams | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // UI state
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showPriceTrends, setShowPriceTrends] = useState(true);
  const [selectedFlight, setSelectedFlight] = useState<FlightOffer | null>(null);
  const [tripType, setTripType] = useState<'roundtrip' | 'oneway' | 'multicity'>('roundtrip');
  const [showFlexibleDates, setShowFlexibleDates] = useState(false);
  
  // Quick filter state
  const [quickFilter, setQuickFilter] = useState<'all' | 'cheapest' | 'fastest'>('all');
  
  // Comparison state
  const [compareFlights, setCompareFlights] = useState<FlightOffer[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Recent searches
  const { recentSearches, addSearch, removeSearch, clearSearches } = useRecentSearches();

  // Currency
  const { selectedCurrency, setSelectedCurrency, formatPrice, convertFromCurrency } = useCurrency();

  // Filter state
  const [filters, setFilters] = useState<FlightFilters>({
    stops: 'any',
    priceRange: [0, 10000],
    airlines: [],
    departureTimeRange: [0, 24],
    arrivalTimeRange: [0, 24],
  });

  // Fetch flights
  const {
    data: searchResults,
    isLoading,
    error,
    refetch,
  } = trpc.flights.searchOffers.useQuery(searchParams!, {
    enabled: !!searchParams,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: 2,
  });

  const flights = searchResults?.flights || [];
  const dictionaries = searchResults?.dictionaries as FlightDictionaries | undefined;

  // Calculate price range from results
  const priceRange = useMemo<[number, number]>(() => {
    if (flights.length === 0) return [0, 10000];
    const prices = flights.map((f: FlightOffer) => parseFloat(f.price.grandTotal));
    return [Math.floor(Math.min(...prices)), Math.ceil(Math.max(...prices))];
  }, [flights]);

  // Update filters when price range changes
  useEffect(() => {
    if (flights.length > 0) {
      setFilters((prev) => ({
        ...prev,
        priceRange: priceRange,
      }));
    }
  }, [priceRange]);

  // Extract unique airlines from results
  const airlines = useMemo(() => {
    if (!dictionaries?.carriers) return [];
    const carriers = dictionaries.carriers;
    const airlineSet = new Set<string>();
    flights.forEach((flight: FlightOffer) => {
      flight.validatingAirlineCodes.forEach((code: string) => airlineSet.add(code));
    });
    return Array.from(airlineSet).map((code) => ({
      code,
      name: carriers[code] || code,
    }));
  }, [flights, dictionaries]);

  // Find cheapest and fastest flights
  const { cheapestFlight, fastestFlight } = useMemo(() => {
    if (flights.length === 0) return { cheapestFlight: null, fastestFlight: null };
    
    const sorted = [...flights];
    sorted.sort((a, b) => parseFloat(a.price.grandTotal) - parseFloat(b.price.grandTotal));
    const cheapest = sorted[0];
    
    sorted.sort((a, b) => 
      durationToMinutes(a.itineraries[0].duration) - durationToMinutes(b.itineraries[0].duration)
    );
    const fastest = sorted[0];
    
    return { cheapestFlight: cheapest, fastestFlight: fastest };
  }, [flights]);

  // Handle search
  const handleSearch = useCallback(
    (params: FlightSearchParams) => {
      setSearchParams(params);
      setHasSearched(true);
      setQuickFilter('all');
      setCompareFlights([]);
      // Reset filters
      setFilters({
        stops: 'any',
        priceRange: [0, 10000],
        airlines: [],
        departureTimeRange: [0, 24],
        arrivalTimeRange: [0, 24],
      });
      // Add to recent searches
      addSearch({
        origin: {
          iataCode: params.originLocationCode,
          name: params.originLocationCode,
          cityName: params.originLocationCode,
        } as Airport,
        destination: {
          iataCode: params.destinationLocationCode,
          name: params.destinationLocationCode,
          cityName: params.destinationLocationCode,
        } as Airport,
        departureDate: params.departureDate,
        returnDate: params.returnDate,
        passengers: params.adults,
      });
    },
    [addSearch]
  );

  // Handle recent search click
  const handleRecentSearchClick = useCallback(
    (search: {
      origin: Airport;
      destination: Airport;
      departureDate: string;
      returnDate?: string;
      passengers: number;
    }) => {
      const params: FlightSearchParams = {
        originLocationCode: search.origin.iataCode,
        destinationLocationCode: search.destination.iataCode,
        departureDate: search.departureDate,
        adults: search.passengers,
      };
      if (search.returnDate) {
        params.returnDate = search.returnDate;
      }
      handleSearch(params);
    },
    [handleSearch]
  );

  // Handle multi-city search
  const handleMultiCitySearch = useCallback(
    (params: { legs: Array<{ originLocationCode: string; destinationLocationCode: string; departureDate: string }>; adults: number; travelClass?: string }) => {
      // For now, search the first leg
      // In a full implementation, this would search all legs
      if (params.legs.length > 0) {
        const firstLeg = params.legs[0];
        handleSearch({
          originLocationCode: firstLeg.originLocationCode,
          destinationLocationCode: firstLeg.destinationLocationCode,
          departureDate: firstLeg.departureDate,
          adults: params.adults,
          travelClass: params.travelClass as any,
        });
      }
    },
    [handleSearch]
  );

  // Handle quick filter
  const handleQuickFilter = (filter: 'all' | 'cheapest' | 'fastest') => {
    setQuickFilter(filter);
  };

  // Handle compare toggle
  const handleCompareToggle = (flight: FlightOffer) => {
    setCompareFlights(prev => {
      const exists = prev.find(f => f.id === flight.id);
      if (exists) {
        return prev.filter(f => f.id !== flight.id);
      }
      if (prev.length >= 3) {
        return prev; // Max 3 flights
      }
      return [...prev, flight];
    });
  };

  // Check if flight is in compare list
  const isInCompare = (flightId: string) => {
    return compareFlights.some(f => f.id === flightId);
  };

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.stops !== 'any') count++;
    if (
      filters.priceRange[0] !== priceRange[0] ||
      filters.priceRange[1] !== priceRange[1]
    )
      count++;
    if (filters.airlines.length > 0) count++;
    if (
      filters.departureTimeRange[0] !== 0 ||
      filters.departureTimeRange[1] !== 24
    )
      count++;
    if (filters.arrivalTimeRange[0] !== 0 || filters.arrivalTimeRange[1] !== 24)
      count++;
    return count;
  }, [filters, priceRange]);

  // Get filtered flights based on quick filter
  const getQuickFilteredFlights = useMemo(() => {
    if (quickFilter === 'cheapest' && cheapestFlight) {
      return [cheapestFlight];
    }
    if (quickFilter === 'fastest' && fastestFlight) {
      return [fastestFlight];
    }
    return flights;
  }, [quickFilter, cheapestFlight, fastestFlight, flights]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: 'background.default',
        }}
      >
        {/* Header */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            backgroundColor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  backgroundColor: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Flight sx={{ color: 'white', fontSize: 18, transform: 'rotate(45deg)' }} />
              </Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: 'text.primary',
                  letterSpacing: '-0.01em',
                }}
              >
                SkySearch
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <IconButton
                onClick={() => setLocation('/alerts')}
                size="small"
                sx={{ color: 'text.secondary' }}
              >
                <NotificationsActive />
              </IconButton>
              <CurrencySelector
                value={selectedCurrency}
                onChange={setSelectedCurrency}
                size="small"
              />
              <Typography variant="body2" color="text.secondary">
                by Tami
              </Typography>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Hero Section */}
        <Box
          sx={{
            background: 'linear-gradient(180deg, #f0f7ff 0%, #f8fafc 100%)',
            py: { xs: 3, sm: 4, md: 6 },
            px: { xs: 2, sm: 3 },
          }}
        >
          <Container maxWidth="lg">
            <Typography
              variant="h3"
              component="h1"
              align="center"
              sx={{
                fontWeight: 700,
                mb: 1,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                color: 'text.primary',
              }}
            >
              Find Your Perfect Flight
            </Typography>
            <Typography
              variant="body1"
              align="center"
              color="text.secondary"
              sx={{
                mb: { xs: 3, md: 4 },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                maxWidth: 600,
                mx: 'auto',
              }}
            >
              Search hundreds of airlines and compare prices to find the best deals
            </Typography>

            {/* Trip Type Toggle */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
              <Stack direction="row" spacing={1}>
                <Chip
                  label="Round Trip"
                  onClick={() => setTripType('roundtrip')}
                  color={tripType === 'roundtrip' ? 'primary' : 'default'}
                  variant={tripType === 'roundtrip' ? 'filled' : 'outlined'}
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  label="One Way"
                  onClick={() => setTripType('oneway')}
                  color={tripType === 'oneway' ? 'primary' : 'default'}
                  variant={tripType === 'oneway' ? 'filled' : 'outlined'}
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  label="Multi-City"
                  onClick={() => setTripType('multicity')}
                  color={tripType === 'multicity' ? 'primary' : 'default'}
                  variant={tripType === 'multicity' ? 'filled' : 'outlined'}
                  sx={{ fontWeight: 600 }}
                />
              </Stack>
            </Box>

            {/* Search Form - Regular or Multi-City */}
            {tripType === 'multicity' ? (
              <MultiCitySearchForm onSearch={handleMultiCitySearch} isLoading={isLoading} />
            ) : (
              <FlightSearchForm 
                onSearch={handleSearch} 
                isLoading={isLoading}
                tripType={tripType === 'oneway' ? 'oneway' : 'roundtrip'}
              />
            )}
          </Container>
        </Box>

        {/* Main Content */}
        <Container
          maxWidth="lg"
          sx={{
            py: { xs: 2, sm: 3, md: 4 },
            px: { xs: 2, sm: 3 },
          }}
        >
          {/* Recent Searches (only show before first search) */}
          {!hasSearched && recentSearches.length > 0 && (
            <RecentSearches
              searches={recentSearches}
              onSelect={handleRecentSearchClick}
              onRemove={removeSearch}
              onClear={clearSearches}
            />
          )}

          {/* Results Section */}
          {hasSearched && (
            <Box>
              {/* Quick Filter Badges & Compare Button */}
              {flights.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    flexWrap="wrap"
                    alignItems="center"
                    sx={{ gap: 1 }}
                  >
                    {/* Cheapest Badge */}
                    {cheapestFlight && (
                      <Chip
                        icon={<AttachMoney sx={{ fontSize: 18 }} />}
                        label={`Cheapest: ${formatPrice(parseFloat(cheapestFlight.price.grandTotal), cheapestFlight.price.currency)}`}
                        onClick={() => handleQuickFilter(quickFilter === 'cheapest' ? 'all' : 'cheapest')}
                        color={quickFilter === 'cheapest' ? 'success' : 'default'}
                        variant={quickFilter === 'cheapest' ? 'filled' : 'outlined'}
                        sx={{ 
                          fontWeight: 600,
                          '&:hover': { backgroundColor: quickFilter === 'cheapest' ? undefined : 'success.50' },
                        }}
                      />
                    )}
                    
                    {/* Fastest Badge */}
                    {fastestFlight && (
                      <Chip
                        icon={<Speed sx={{ fontSize: 18 }} />}
                        label={`Fastest: ${formatDuration(fastestFlight.itineraries[0].duration)}`}
                        onClick={() => handleQuickFilter(quickFilter === 'fastest' ? 'all' : 'fastest')}
                        color={quickFilter === 'fastest' ? 'info' : 'default'}
                        variant={quickFilter === 'fastest' ? 'filled' : 'outlined'}
                        sx={{ 
                          fontWeight: 600,
                          '&:hover': { backgroundColor: quickFilter === 'fastest' ? undefined : 'info.50' },
                        }}
                      />
                    )}

                    {/* Show All */}
                    {quickFilter !== 'all' && (
                      <Chip
                        label="Show All"
                        onClick={() => handleQuickFilter('all')}
                        variant="outlined"
                        size="small"
                      />
                    )}

                    {/* Spacer */}
                    <Box sx={{ flex: 1 }} />

                    {/* Flexible Dates Button */}
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<MapIcon />}
                      onClick={() => setShowFlexibleDates(!showFlexibleDates)}
                      sx={{ textTransform: 'none' }}
                    >
                      {showFlexibleDates ? 'Hide Calendar' : 'Flexible Dates'}
                    </Button>

                    {/* Price Alert Button */}
                    {searchParams && cheapestFlight && (
                      <PriceAlertButton
                        originCode={searchParams.originLocationCode}
                        originName={searchParams.originLocationCode}
                        destinationCode={searchParams.destinationLocationCode}
                        destinationName={searchParams.destinationLocationCode}
                        departureDate={searchParams.departureDate}
                        returnDate={searchParams.returnDate}
                        currentPrice={parseFloat(cheapestFlight.price.grandTotal)}
                        currency={cheapestFlight.price.currency}
                        adults={searchParams.adults}
                        travelClass={searchParams.travelClass}
                      />
                    )}

                    {/* Compare Button */}
                    {compareFlights.length > 0 && (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Compare />}
                        onClick={() => setShowCompareModal(true)}
                        sx={{ textTransform: 'none' }}
                      >
                        Compare ({compareFlights.length})
                      </Button>
                    )}
                  </Stack>
                </Box>
              )}

              {/* Flexible Date Calendar */}
              {showFlexibleDates && searchParams && (
                <Box sx={{ mb: 3 }}>
                  <FlexibleDateCalendar
                    origin={searchParams.originLocationCode}
                    destination={searchParams.destinationLocationCode}
                    selectedDate={searchParams.departureDate}
                    returnDate={searchParams.returnDate}
                    adults={searchParams.adults}
                    travelClass={searchParams.travelClass}
                    formatPrice={(amount) => formatPrice(amount, 'USD')}
                    onSelectDate={(date) => {
                      // Update search with new date
                      handleSearch({
                        ...searchParams,
                        departureDate: date,
                      });
                    }}
                  />
                </Box>
              )}

              {/* Mobile/Tablet: Filter & Price Trends Toggle Buttons */}
              {isTablet && flights.length > 0 && (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ mb: 2 }}
                  flexWrap="wrap"
                >
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setMobileFiltersOpen(true)}
                    startIcon={<FilterList />}
                    sx={{ textTransform: 'none' }}
                  >
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge
                        badgeContent={activeFilterCount}
                        color="primary"
                        sx={{ ml: 1 }}
                      />
                    )}
                  </Button>
                  <Button
                    variant={showPriceTrends ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => setShowPriceTrends(!showPriceTrends)}
                    endIcon={showPriceTrends ? <ExpandLess /> : <ExpandMore />}
                    sx={{ textTransform: 'none' }}
                  >
                    {showPriceTrends ? 'Hide' : 'Show'} Price Trends
                  </Button>
                </Stack>
              )}

              {/* Mobile/Tablet: Collapsible Price Trends */}
              {isTablet && flights.length > 0 && searchParams && (
                <Collapse in={showPriceTrends}>
                  <Box sx={{ mb: 3 }}>
                    <PriceTrends
                      origin={searchParams.originLocationCode}
                      destination={searchParams.destinationLocationCode}
                      departureDate={searchParams.departureDate}
                      returnDate={searchParams.returnDate}
                      currency={selectedCurrency}
                      formatPrice={formatPrice}
                      isOneWay={!searchParams.returnDate}
                      adults={searchParams.adults}
                      travelClass={searchParams.travelClass}
                    />
                  </Box>
                </Collapse>
              )}

              {/* Desktop Layout: 3-column grid */}
              {!isTablet ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: isDesktop
                      ? '280px 1fr 320px'
                      : '260px 1fr',
                    gap: 3,
                    alignItems: 'start',
                  }}
                >
                  {/* Filter Panel - Desktop */}
                  <Box sx={{ 
                    position: 'sticky', 
                    top: 80,
                    maxHeight: 'calc(100vh - 100px)',
                    overflowY: 'auto',
                    '&::-webkit-scrollbar': {
                      width: '6px',
                    },
                    '&::-webkit-scrollbar-track': {
                      background: 'transparent',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: '#cbd5e1',
                      borderRadius: '3px',
                    },
                    '&::-webkit-scrollbar-thumb:hover': {
                      background: '#94a3b8',
                    },
                  }}>
                    <FilterPanel
                      filters={filters}
                      onFiltersChange={setFilters}
                      priceRange={priceRange}
                      airlines={airlines}
                      currency={flights[0]?.price.currency}
                    />
                  </Box>

                  {/* Flight Results */}
                  <Box>
                    <FlightResults
                      flights={quickFilter === 'all' ? flights : getQuickFilteredFlights}
                      dictionaries={dictionaries}
                      filters={filters}
                      isLoading={isLoading}
                      error={error as Error | null}
                      onRetry={() => refetch()}
                      onSelectFlight={setSelectedFlight}
                      formatPrice={formatPrice}
                      onCompareToggle={handleCompareToggle}
                      compareFlights={compareFlights}
                    />
                  </Box>

                  {/* Price Trends - Desktop Sidebar (only on large screens) */}
                  {isDesktop && searchParams && (
                    <Box sx={{ position: 'sticky', top: 80 }}>
                      <Stack spacing={2}>
                        <PriceTrends
                          origin={searchParams.originLocationCode}
                          destination={searchParams.destinationLocationCode}
                          departureDate={searchParams.departureDate}
                          returnDate={searchParams.returnDate}
                          currency={selectedCurrency}
                          formatPrice={formatPrice}
                          isOneWay={!searchParams.returnDate}
                          adults={searchParams.adults}
                          travelClass={searchParams.travelClass}
                        />
                        <PriceGraph
                          flights={flights}
                          filters={filters}
                          currency={selectedCurrency}
                          formatPrice={formatPrice}
                          isLoading={isLoading}
                        />
                      </Stack>
                    </Box>
                  )}
                </Box>
              ) : (
                /* Mobile/Tablet Layout: Single column */
                <Box>
                  <FlightResults
                    flights={quickFilter === 'all' ? flights : getQuickFilteredFlights}
                    dictionaries={dictionaries}
                    filters={filters}
                    isLoading={isLoading}
                    error={error as Error | null}
                    onRetry={() => refetch()}
                    onSelectFlight={setSelectedFlight}
                    formatPrice={formatPrice}
                    onCompareToggle={handleCompareToggle}
                    compareFlights={compareFlights}
                  />
                </Box>
              )}
            </Box>
          )}

          {/* Empty State - Before Search */}
          {!hasSearched && recentSearches.length === 0 && (
            <Box
              sx={{
                textAlign: 'center',
                py: { xs: 6, md: 8 },
                px: 3,
              }}
            >
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Ready to explore?
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enter your travel details above to search for flights
              </Typography>
            </Box>
          )}
        </Container>

        {/* Mobile/Tablet Filters Drawer */}
        <Drawer
          anchor="left"
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          PaperProps={{
            sx: {
              width: { xs: '100%', sm: 320 },
              maxWidth: '100%',
              p: 2,
            },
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
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Filters
            </Typography>
            <IconButton onClick={() => setMobileFiltersOpen(false)} size="small">
              <Close />
            </IconButton>
          </Box>
          <FilterPanel
            filters={filters}
            onFiltersChange={setFilters}
            priceRange={priceRange}
            airlines={airlines}
            currency={flights[0]?.price.currency}
          />
          <Button
            variant="contained"
            fullWidth
            onClick={() => setMobileFiltersOpen(false)}
            sx={{ mt: 3 }}
          >
            Apply Filters ({activeFilterCount} active)
          </Button>
        </Drawer>

        {/* Flight Details Modal */}
        <FlightDetailsModal
          open={!!selectedFlight}
          onClose={() => setSelectedFlight(null)}
          flight={selectedFlight}
          dictionaries={dictionaries}
          formatPrice={formatPrice}
        />

        {/* Flight Comparison Modal */}
        <Dialog
          open={showCompareModal}
          onClose={() => setShowCompareModal(false)}
          maxWidth="lg"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Compare color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Compare Flights
              </Typography>
            </Box>
            <IconButton onClick={() => setShowCompareModal(false)} size="small">
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Feature</TableCell>
                    {compareFlights.map((flight, index) => (
                      <TableCell key={flight.id} align="center" sx={{ fontWeight: 600 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                          <AirlineLogo 
                            code={flight.validatingAirlineCodes[0]} 
                            size="medium"
                          />
                          <Typography variant="caption">
                            {dictionaries?.carriers?.[flight.validatingAirlineCodes[0]] || flight.validatingAirlineCodes[0]}
                          </Typography>
                        </Box>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {/* Price */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Price</TableCell>
                    {compareFlights.map(flight => {
                      const isCheapest = cheapestFlight?.id === flight.id;
                      return (
                        <TableCell key={flight.id} align="center">
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              fontWeight: 700, 
                              color: isCheapest ? 'success.main' : 'text.primary' 
                            }}
                          >
                            {formatPrice(parseFloat(flight.price.grandTotal), flight.price.currency)}
                          </Typography>
                          {isCheapest && (
                            <Chip label="Cheapest" size="small" color="success" sx={{ mt: 0.5 }} />
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  
                  {/* Duration */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Duration</TableCell>
                    {compareFlights.map(flight => {
                      const isFastest = fastestFlight?.id === flight.id;
                      return (
                        <TableCell key={flight.id} align="center">
                          <Typography 
                            variant="body2"
                            sx={{ 
                              fontWeight: isFastest ? 600 : 400,
                              color: isFastest ? 'info.main' : 'text.primary'
                            }}
                          >
                            {formatDuration(flight.itineraries[0].duration)}
                          </Typography>
                          {isFastest && (
                            <Chip label="Fastest" size="small" color="info" sx={{ mt: 0.5 }} />
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  
                  {/* Stops */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Stops</TableCell>
                    {compareFlights.map(flight => {
                      const stops = getTotalStops(flight.itineraries[0].segments);
                      return (
                        <TableCell key={flight.id} align="center">
                          <Typography variant="body2">
                            {stops === 0 ? 'Nonstop' : `${stops} stop${stops > 1 ? 's' : ''}`}
                          </Typography>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  
                  {/* Departure */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Departure</TableCell>
                    {compareFlights.map(flight => (
                      <TableCell key={flight.id} align="center">
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {formatTime(flight.itineraries[0].segments[0].departure.at)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {flight.itineraries[0].segments[0].departure.iataCode}
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                  
                  {/* Arrival */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Arrival</TableCell>
                    {compareFlights.map(flight => {
                      const lastSegment = flight.itineraries[0].segments[flight.itineraries[0].segments.length - 1];
                      return (
                        <TableCell key={flight.id} align="center">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {formatTime(lastSegment.arrival.at)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {lastSegment.arrival.iataCode}
                          </Typography>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  
                  {/* Cabin Class */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Cabin</TableCell>
                    {compareFlights.map(flight => (
                      <TableCell key={flight.id} align="center">
                        <Typography variant="body2">
                          {flight.travelerPricings[0]?.fareDetailsBySegment[0]?.cabin || 'Economy'}
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                  
                  {/* Baggage */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Baggage</TableCell>
                    {compareFlights.map(flight => {
                      const baggage = flight.travelerPricings[0]?.fareDetailsBySegment[0]?.includedCheckedBags;
                      return (
                        <TableCell key={flight.id} align="center">
                          <Typography variant="body2">
                            {baggage?.quantity 
                              ? `${baggage.quantity} checked bag${baggage.quantity > 1 ? 's' : ''}`
                              : baggage?.weight 
                                ? `${baggage.weight}${baggage.weightUnit}`
                                : 'Included'}
                          </Typography>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  
                  {/* Seats Available */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 500 }}>Seats Left</TableCell>
                    {compareFlights.map(flight => (
                      <TableCell key={flight.id} align="center">
                        <Typography 
                          variant="body2"
                          sx={{ 
                            color: flight.numberOfBookableSeats <= 3 ? 'error.main' : 'text.primary',
                            fontWeight: flight.numberOfBookableSeats <= 3 ? 600 : 400,
                          }}
                        >
                          {flight.numberOfBookableSeats} seats
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setCompareFlights([])} color="inherit">
              Clear All
            </Button>
            <Button 
              variant="contained" 
              onClick={() => setShowCompareModal(false)}
            >
              Done
            </Button>
          </DialogActions>
        </Dialog>

        {/* Mobile Filter FAB */}
        {isMobile && hasSearched && flights.length > 0 && (
          <Fab
            color="primary"
            onClick={() => setMobileFiltersOpen(true)}
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1000,
            }}
          >
            <Badge badgeContent={activeFilterCount} color="error">
              <FilterList />
            </Badge>
          </Fab>
        )}
      </Box>
    </ThemeProvider>
  );
}
