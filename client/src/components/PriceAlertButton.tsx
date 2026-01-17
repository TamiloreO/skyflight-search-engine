/**
 * Price Alert Button Component
 * @author Tami
 * 
 * Button to set price alerts for a specific route
 * Opens a dialog to configure the target price
 */

import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Box,
  InputAdornment,
  Alert,
  CircularProgress,
} from '@mui/material';
import { NotificationsActive, Flight } from '@mui/icons-material';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';

interface PriceAlertButtonProps {
  originCode: string;
  originName: string;
  destinationCode: string;
  destinationName: string;
  departureDate: string;
  returnDate?: string;
  currentPrice: number;
  currency: string;
  adults: number;
  travelClass?: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
  variant?: 'text' | 'outlined' | 'contained';
  size?: 'small' | 'medium' | 'large';
}

export function PriceAlertButton({
  originCode,
  originName,
  destinationCode,
  destinationName,
  departureDate,
  returnDate,
  currentPrice,
  currency,
  adults,
  travelClass,
  variant = 'outlined',
  size = 'small',
}: PriceAlertButtonProps) {
  const { user, loading: authLoading } = useAuth();
  const [open, setOpen] = useState(false);
  const [targetPrice, setTargetPrice] = useState(Math.floor(currentPrice * 0.9).toString());
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const createAlert = trpc.priceAlerts.create.useMutation({
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
      }, 2000);
    },
    onError: (err) => {
      setError(err.message || 'Failed to create alert');
    },
  });

  const handleOpen = () => {
    if (!user) {
      // Redirect to login
      window.location.href = getLoginUrl();
      return;
    }
    setOpen(true);
    setError(null);
    setSuccess(false);
  };

  const handleClose = () => {
    setOpen(false);
    setError(null);
  };

  const handleCreate = () => {
    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) {
      setError('Please enter a valid price');
      return;
    }

    createAlert.mutate({
      originCode,
      originName,
      destinationCode,
      destinationName,
      departureDate,
      returnDate,
      targetPrice: price,
      currency,
      adults,
      travelClass,
    });
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        startIcon={<NotificationsActive />}
        onClick={handleOpen}
        disabled={authLoading}
        sx={{ textTransform: 'none' }}
      >
        Set Price Alert
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NotificationsActive color="primary" />
          Set Price Alert
        </DialogTitle>
        <DialogContent>
          {success ? (
            <Alert severity="success" sx={{ mt: 1 }}>
              Price alert created! We'll notify you when the price drops.
            </Alert>
          ) : (
            <>
              {/* Route info */}
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1, 
                mb: 3,
                p: 2,
                backgroundColor: 'grey.50',
                borderRadius: 2,
              }}>
                <Flight sx={{ color: 'primary.main' }} />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {originCode} → {destinationCode}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(departureDate).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                    {returnDate && ` - ${new Date(returnDate).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}`}
                  </Typography>
                </Box>
              </Box>

              {/* Current price */}
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Current lowest price: <strong>${currentPrice.toFixed(2)}</strong>
              </Typography>

              {/* Target price input */}
              <TextField
                fullWidth
                label="Alert me when price drops to"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                type="number"
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                sx={{ mt: 2 }}
                helperText="We'll send you a notification when the price drops below this amount"
              />

              {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              )}
            </>
          )}
        </DialogContent>
        {!success && (
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleClose} disabled={createAlert.isPending}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleCreate}
              disabled={createAlert.isPending}
              startIcon={createAlert.isPending ? <CircularProgress size={16} /> : null}
            >
              {createAlert.isPending ? 'Creating...' : 'Create Alert'}
            </Button>
          </DialogActions>
        )}
      </Dialog>
    </>
  );
}
