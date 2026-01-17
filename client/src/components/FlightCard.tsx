/**
 * Flight Card Component
 * @author Tami
 * 
 * Displays a single flight offer with itinerary details
 * Demonstrates: Complex data display, responsive design, click interactions
 */

import { useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Divider,
  useMediaQuery,
  useTheme,
  Checkbox,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  FlightTakeoff,
  FlightLand,
  AccessTime,
  AirlineSeatReclineNormal,
  Compare,
  EnergySavingsLeaf,
  Share,
} from '@mui/icons-material';
import { FlightOffer, FlightDictionaries } from '@shared/flight-types';
import { formatDuration, formatTime, formatDate, getStopsLabel, calculateCO2Emissions, formatCO2, getCO2Rating } from '@/lib/flightUtils';
import { AirlineLogo } from './AirlineLogo';

interface FlightCardProps {
  flight: FlightOffer;
  dictionaries?: FlightDictionaries;
  onSelect?: (flight: FlightOffer) => void;
  formatPrice?: (amount: number, currency: string) => string;
  onCompareToggle?: (flight: FlightOffer) => void;
  isInCompare?: boolean;
  compareDisabled?: boolean;
  onShare?: (flight: FlightOffer) => void;
}

export function FlightCard({ 
  flight, 
  dictionaries, 
  onSelect, 
  formatPrice,
  onCompareToggle,
  isInCompare = false,
  compareDisabled = false,
  onShare,
}: FlightCardProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const outbound = flight.itineraries[0];
  const returnFlight = flight.itineraries[1];
  const price = parseFloat(flight.price.grandTotal);
  const currency = flight.price.currency;

  // Get airline name from dictionaries
  const getAirlineName = (code: string) => {
    return dictionaries?.carriers?.[code] || code;
  };

  // Get aircraft name from dictionaries
  const getAircraftName = (code: string) => {
    return dictionaries?.aircraft?.[code] || code;
  };

  // Calculate total stops for an itinerary
  const getTotalStops = (segments: typeof outbound.segments) => {
    return segments.length - 1;
  };

  // Handle compare checkbox click
  const handleCompareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCompareToggle?.(flight);
  };

  // Handle share click
  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare?.(flight);
  };

  // Calculate CO2 emissions for all itineraries
  const co2Data = useMemo(() => {
    const cabinClass = flight.travelerPricings[0]?.fareDetailsBySegment[0]?.cabin;
    
    // Combine all segments from all itineraries
    const allSegments = flight.itineraries.flatMap(it => it.segments);
    
    return calculateCO2Emissions(allSegments, cabinClass);
  }, [flight]);

  const co2Rating = useMemo(() => {
    return getCO2Rating(co2Data.totalKg, co2Data.distance);
  }, [co2Data]);

  // Render a single itinerary (outbound or return)
  const renderItinerary = (
    itinerary: typeof outbound,
    label: string,
    isReturn: boolean = false
  ) => {
    const firstSegment = itinerary.segments[0];
    const lastSegment = itinerary.segments[itinerary.segments.length - 1];
    const stops = getTotalStops(itinerary.segments);
    const airlineCode = firstSegment.carrierCode;

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: { xs: 1.5, sm: 2 },
          py: 1.5,
        }}
      >
        {/* Airline Info */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            minWidth: { sm: 180 },
          }}
        >
          <AirlineLogo 
            code={airlineCode} 
            name={getAirlineName(airlineCode)}
            size="medium"
          />
          <Box>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}
            >
              {getAirlineName(airlineCode)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {airlineCode} {firstSegment.number}
            </Typography>
          </Box>
        </Box>

        {/* Flight Times */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1, sm: 2 },
          }}
        >
          {/* Departure */}
          <Box sx={{ textAlign: { xs: 'left', sm: 'center' }, minWidth: 70 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {formatTime(firstSegment.departure.at)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {firstSegment.departure.iataCode}
            </Typography>
          </Box>

          {/* Duration & Stops */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              px: 1,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mb: 0.5 }}
            >
              {formatDuration(itinerary.duration)}
            </Typography>
            <Box
              sx={{
                width: '100%',
                height: 2,
                backgroundColor: 'divider',
                position: 'relative',
                borderRadius: 1,
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  left: 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'primary.main',
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  right: 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'primary.main',
                }}
              />
              {/* Stop indicators */}
              {stops > 0 &&
                itinerary.segments.slice(0, -1).map((_, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      position: 'absolute',
                      left: `${((idx + 1) / itinerary.segments.length) * 100}%`,
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: 'warning.main',
                    }}
                  />
                ))}
            </Box>
            <Typography
              variant="caption"
              sx={{
                mt: 0.5,
                color: stops === 0 ? 'success.main' : 'text.secondary',
                fontWeight: stops === 0 ? 600 : 400,
              }}
            >
              {getStopsLabel(stops)}
            </Typography>
          </Box>

          {/* Arrival */}
          <Box sx={{ textAlign: { xs: 'right', sm: 'center' }, minWidth: 70 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {formatTime(lastSegment.arrival.at)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {lastSegment.arrival.iataCode}
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  };

  return (
    <Card
      sx={{
        mb: 2,
        cursor: onSelect ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        border: isInCompare ? '2px solid' : '1px solid',
        borderColor: isInCompare ? 'primary.main' : 'divider',
        '&:hover': onSelect
          ? {
              boxShadow: '0 4px 20px rgba(37, 99, 235, 0.15)',
              borderColor: isInCompare ? 'primary.main' : 'primary.light',
              transform: 'translateY(-2px)',
            }
          : {},
      }}
      onClick={() => onSelect?.(flight)}
    >
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 2, md: 3 },
          }}
        >
          {/* Itineraries */}
          <Box sx={{ flex: 1 }}>
            {renderItinerary(outbound, 'Outbound')}
            {returnFlight && (
              <>
                <Divider sx={{ my: 1.5 }} />
                {renderItinerary(returnFlight, 'Return', true)}
              </>
            )}
          </Box>

          {/* Price & Action */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'stretch', md: 'flex-end' },
              justifyContent: 'center',
              minWidth: { md: 140 },
              pt: { xs: 2, md: 0 },
              borderTop: { xs: '1px solid', md: 'none' },
              borderColor: 'divider',
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: 'primary.main',
                textAlign: { xs: 'center', md: 'right' },
              }}
            >
              {formatPrice ? formatPrice(price, currency) : `${currency} ${price.toLocaleString()}`}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textAlign: { xs: 'center', md: 'right' }, mb: 1.5 }}
            >
              per person
            </Typography>
            <Button
              variant="contained"
              size="medium"
              fullWidth={isMobile}
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(flight);
              }}
              sx={{ minWidth: 100 }}
            >
              View Details
            </Button>
          </Box>
        </Box>

        {/* Additional Info */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            mt: 2,
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            alignItems: 'center',
          }}
        >
          {/* Compare Checkbox */}
          {onCompareToggle && (
            <Tooltip title={compareDisabled ? 'Max 3 flights to compare' : isInCompare ? 'Remove from compare' : 'Add to compare'}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mr: 1,
                }}
                onClick={handleCompareClick}
              >
                <Checkbox
                  size="small"
                  checked={isInCompare}
                  disabled={compareDisabled}
                  icon={<Compare sx={{ fontSize: 20 }} />}
                  checkedIcon={<Compare sx={{ fontSize: 20 }} />}
                  sx={{
                    p: 0.5,
                    color: 'text.secondary',
                    '&.Mui-checked': {
                      color: 'primary.main',
                    },
                  }}
                />
                <Typography 
                  variant="caption" 
                  color={isInCompare ? 'primary.main' : 'text.secondary'}
                  sx={{ fontWeight: isInCompare ? 600 : 400 }}
                >
                  Compare
                </Typography>
              </Box>
            </Tooltip>
          )}

          {/* Share Button */}
          {onShare && (
            <Tooltip title="Share this flight">
              <IconButton
                size="small"
                onClick={handleShareClick}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                }}
              >
                <Share sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          )}
          
          {/* CO2 Emissions Chip */}
          <Tooltip title={`${co2Data.distance.toLocaleString()} km total distance`}>
            <Chip
              size="small"
              icon={<EnergySavingsLeaf sx={{ fontSize: 16 }} />}
              label={formatCO2(co2Data.totalKg)}
              variant="outlined"
              sx={{ 
                fontSize: '0.75rem',
                borderColor: co2Rating === 'low' 
                  ? 'success.main' 
                  : co2Rating === 'medium' 
                    ? 'warning.main' 
                    : 'error.main',
                color: co2Rating === 'low' 
                  ? 'success.main' 
                  : co2Rating === 'medium' 
                    ? 'warning.main' 
                    : 'error.main',
                '& .MuiChip-icon': {
                  color: 'inherit',
                },
              }}
            />
          </Tooltip>

          <Chip
            size="small"
            icon={<AirlineSeatReclineNormal />}
            label={`${flight.numberOfBookableSeats} seats left`}
            variant="outlined"
            sx={{ fontSize: '0.75rem' }}
          />
          {flight.travelerPricings[0]?.fareDetailsBySegment[0]?.cabin && (
            <Chip
              size="small"
              label={flight.travelerPricings[0].fareDetailsBySegment[0].cabin}
              variant="outlined"
              sx={{ fontSize: '0.75rem', textTransform: 'capitalize' }}
            />
          )}
          {flight.travelerPricings[0]?.fareDetailsBySegment[0]?.includedCheckedBags && (
            <Chip
              size="small"
              label={
                flight.travelerPricings[0].fareDetailsBySegment[0].includedCheckedBags.quantity
                  ? `${flight.travelerPricings[0].fareDetailsBySegment[0].includedCheckedBags.quantity} checked bag(s)`
                  : flight.travelerPricings[0].fareDetailsBySegment[0].includedCheckedBags.weight
                  ? `${flight.travelerPricings[0].fareDetailsBySegment[0].includedCheckedBags.weight}${flight.travelerPricings[0].fareDetailsBySegment[0].includedCheckedBags.weightUnit} baggage`
                  : 'Baggage included'
              }
              variant="outlined"
              sx={{ fontSize: '0.75rem' }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
