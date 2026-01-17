/**
 * Recent Searches Component
 * @author Tami
 * 
 * Displays recent flight searches for quick access
 * Demonstrates: List rendering, localStorage integration, click interactions
 */

import {
  Box,
  Paper,
  Typography,
  IconButton,
  Button,
  Chip,
} from '@mui/material';
import {
  History,
  Close,
  FlightTakeoff,
  ArrowForward,
  DeleteSweep,
} from '@mui/icons-material';
import { RecentSearch } from '@shared/flight-types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface RecentSearchesProps {
  searches: RecentSearch[];
  onSelect: (search: RecentSearch) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function RecentSearches({
  searches,
  onSelect,
  onRemove,
  onClear,
}: RecentSearchesProps) {
  if (searches.length === 0) {
    return null;
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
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
          <History color="primary" />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Recent Searches
          </Typography>
        </Box>
        <Button
          size="small"
          startIcon={<DeleteSweep />}
          onClick={onClear}
          sx={{ textTransform: 'none' }}
        >
          Clear All
        </Button>
      </Box>

      {/* Search List */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {searches.map((search) => (
          <Box
            key={search.id}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              p: 1.5,
              borderRadius: 2,
              backgroundColor: 'grey.50',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'primary.50',
                '& .remove-btn': {
                  opacity: 1,
                },
              },
            }}
            onClick={() => onSelect(search)}
          >
            <FlightTakeoff color="primary" fontSize="small" />

            {/* Route */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {search.origin.cityName || search.origin.iataCode}
                </Typography>
                <Chip
                  label={search.origin.iataCode}
                  size="small"
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
                <ArrowForward fontSize="small" color="action" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {search.destination.cityName || search.destination.iataCode}
                </Typography>
                <Chip
                  label={search.destination.iataCode}
                  size="small"
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                {dayjs(search.departureDate).format('MMM D')}
                {search.returnDate && ` - ${dayjs(search.returnDate).format('MMM D')}`}
                {' · '}
                {search.passengers} traveler{search.passengers !== 1 ? 's' : ''}
                {' · '}
                {dayjs(search.timestamp).fromNow()}
              </Typography>
            </Box>

            {/* Remove Button */}
            <IconButton
              size="small"
              className="remove-btn"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(search.id);
              }}
              sx={{
                opacity: 0,
                transition: 'opacity 0.2s ease',
              }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
