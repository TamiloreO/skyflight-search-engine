/**
 * Flight Details Modal Component
 * @author Tami
 * 
 * Detailed flight information modal with layovers, aircraft, and baggage info
 * Demonstrates: MUI Dialog, complex data display, responsive modal
 */

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  IconButton,
  Divider,
  Chip,
  useMediaQuery,
  useTheme,
  Paper,
} from '@mui/material';
import {
  Close,
  FlightTakeoff,
  FlightLand,
  AccessTime,
  Luggage,
  AirplanemodeActive,
  Schedule,
  EventSeat,
} from '@mui/icons-material';
import { FlightOffer, FlightDictionaries, FlightItinerary } from '@shared/flight-types';
import {
  formatTime,
  formatFullDate,
  formatDuration,
  calculateLayover,
  getStopsLabel,
} from '@/lib/flightUtils';
import { AirlineLogo } from './AirlineLogo';
import { Snackbar, Alert } from '@mui/material';
import { useState } from 'react';

interface FlightDetailsModalProps {
  open: boolean;
  onClose: () => void;
  flight: FlightOffer | null;
  dictionaries?: FlightDictionaries;
  formatPrice?: (amount: number, currency: string) => string;
}

export function FlightDetailsModal({
  open,
  onClose,
  flight,
  dictionaries,
  formatPrice,
}: FlightDetailsModalProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  const handleSelectFlight = () => {
    setIsSelecting(true);
    // Simulate selection process
    setTimeout(() => {
      setIsSelecting(false);
      setShowConfirmation(true);
    }, 800);
  };

  if (!flight) return null;

  const getAirlineName = (code: string) => dictionaries?.carriers?.[code] || code;
  const getAircraftName = (code: string) => dictionaries?.aircraft?.[code] || code;

  // Render a single itinerary with all segments
  const renderItinerary = (itinerary: FlightItinerary, label: string) => {
    const segments = itinerary.segments;

    return (
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 600,
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {label === 'Outbound' ? <FlightTakeoff color="primary" /> : <FlightLand color="primary" />}
          {label} Flight
          <Chip
            size="small"
            label={formatDuration(itinerary.duration)}
            sx={{ ml: 1 }}
          />
          <Chip
            size="small"
            label={getStopsLabel(segments.length - 1)}
            color={segments.length === 1 ? 'success' : 'default'}
            variant="outlined"
          />
        </Typography>

        {segments.map((segment, index) => (
          <Box key={index}>
            {/* Segment Card */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 2,
                backgroundColor: 'background.paper',
              }}
            >
              {/* Airline & Flight Info */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  mb: 2,
                }}
              >
                <AirlineLogo 
                  code={segment.carrierCode}
                  name={getAirlineName(segment.carrierCode)}
                  size="large"
                />
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {getAirlineName(segment.carrierCode)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Flight {segment.carrierCode} {segment.number}
                    {segment.operating && segment.operating.carrierCode !== segment.carrierCode && (
                      <> · Operated by {getAirlineName(segment.operating.carrierCode)}</>
                    )}
                  </Typography>
                </Box>
              </Box>

              {/* Times & Locations */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'stretch',
                  gap: 2,
                }}
              >
                {/* Departure */}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {formatTime(segment.departure.at)}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {segment.departure.iataCode}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatFullDate(segment.departure.at)}
                  </Typography>
                  {segment.departure.terminal && (
                    <Typography variant="caption" display="block" color="text.secondary">
                      Terminal {segment.departure.terminal}
                    </Typography>
                  )}
                </Box>

                {/* Duration Line */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 100,
                  }}
                >
                  <AccessTime fontSize="small" color="action" />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                    {formatDuration(segment.duration)}
                  </Typography>
                  <Box
                    sx={{
                      width: '100%',
                      height: 2,
                      backgroundColor: 'primary.main',
                      my: 1,
                      borderRadius: 1,
                    }}
                  />
                  <AirplanemodeActive
                    fontSize="small"
                    color="primary"
                    sx={{ transform: 'rotate(90deg)' }}
                  />
                </Box>

                {/* Arrival */}
                <Box sx={{ flex: 1, textAlign: 'right' }}>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {formatTime(segment.arrival.at)}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {segment.arrival.iataCode}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatFullDate(segment.arrival.at)}
                  </Typography>
                  {segment.arrival.terminal && (
                    <Typography variant="caption" display="block" color="text.secondary">
                      Terminal {segment.arrival.terminal}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Aircraft Info */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  mt: 2,
                  pt: 2,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AirplanemodeActive fontSize="small" color="action" />
                  <Typography variant="caption" color="text.secondary">
                    {getAircraftName(segment.aircraft.code)}
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {/* Layover indicator */}
            {index < segments.length - 1 && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  py: 2,
                  gap: 1,
                }}
              >
                <Schedule fontSize="small" color="warning" />
                <Typography variant="body2" color="warning.main" sx={{ fontWeight: 500 }}>
                  {calculateLayover(
                    segment.arrival.at,
                    segments[index + 1].departure.at
                  )}{' '}
                  in {segment.arrival.iataCode}
                </Typography>
              </Box>
            )}
          </Box>
        ))}
      </Box>
    );
  };

  // Get baggage info
  const baggageInfo = flight.travelerPricings[0]?.fareDetailsBySegment[0]?.includedCheckedBags;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: fullScreen ? 0 : 3 },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Flight Details
        </Typography>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Itineraries */}
        {renderItinerary(flight.itineraries[0], 'Outbound')}
        {flight.itineraries[1] && renderItinerary(flight.itineraries[1], 'Return')}

        {/* Additional Info */}
        <Divider sx={{ my: 3 }} />

        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
          Fare Details
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
          }}
        >
          {/* Cabin Class */}
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}
          >
            <EventSeat color="primary" />
            <Box>
              <Typography variant="body2" color="text.secondary">
                Cabin Class
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                {flight.travelerPricings[0]?.fareDetailsBySegment[0]?.cabin?.toLowerCase() || 'Economy'}
              </Typography>
            </Box>
          </Paper>

          {/* Baggage */}
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}
          >
            <Luggage color="primary" />
            <Box>
              <Typography variant="body2" color="text.secondary">
                Checked Baggage
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {baggageInfo?.quantity
                  ? `${baggageInfo.quantity} bag${baggageInfo.quantity > 1 ? 's' : ''} included`
                  : baggageInfo?.weight
                  ? `${baggageInfo.weight}${baggageInfo.weightUnit} included`
                  : 'Check with airline'}
              </Typography>
            </Box>
          </Paper>

          {/* Seats Available */}
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}
          >
            <EventSeat color="primary" />
            <Box>
              <Typography variant="body2" color="text.secondary">
                Seats Available
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {flight.numberOfBookableSeats} seat{flight.numberOfBookableSeats !== 1 ? 's' : ''} left
              </Typography>
            </Box>
          </Paper>

          {/* Last Ticketing Date */}
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}
          >
            <Schedule color="primary" />
            <Box>
              <Typography variant="body2" color="text.secondary">
                Book By
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formatFullDate(flight.lastTicketingDate)}
              </Typography>
            </Box>
          </Paper>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Total Price
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
            {formatPrice 
              ? formatPrice(parseFloat(flight.price.grandTotal), flight.price.currency)
              : `${flight.price.currency} ${parseFloat(flight.price.grandTotal).toLocaleString()}`
            }
          </Typography>
          <Typography variant="caption" color="text.secondary">
            per person
          </Typography>
        </Box>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
        <Button 
          variant="contained" 
          size="large"
          onClick={handleSelectFlight}
          disabled={isSelecting}
          sx={{ minWidth: 140 }}
        >
          {isSelecting ? 'Selecting...' : 'Select Flight'}
        </Button>
      </DialogActions>

      {/* Confirmation Snackbar */}
      <Snackbar
        open={showConfirmation}
        autoHideDuration={4000}
        onClose={() => setShowConfirmation(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowConfirmation(false)} 
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          Flight selected! Redirecting to booking... (Demo mode)
        </Alert>
      </Snackbar>
    </Dialog>
  );
}
