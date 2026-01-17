/**
 * Price Alerts Page
 * @author Tami
 * 
 * Displays and manages user's price alerts
 * Shows current prices, allows toggling active status, and deleting alerts
 */

import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  IconButton,
  Button,
  Chip,
  Switch,
  Skeleton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  useTheme,
  useMediaQuery,
  ThemeProvider,
  CssBaseline,
  AppBar,
  Toolbar,
} from '@mui/material';
import {
  NotificationsActive,
  Delete,
  Refresh,
  Flight,
  ArrowBack,
  TrendingDown,
  TrendingUp,
} from '@mui/icons-material';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { theme } from '@/lib/theme';

export default function PriceAlertsPage() {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const [, setLocation] = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [alertToDelete, setAlertToDelete] = useState<number | null>(null);

  // Fetch user's price alerts
  const { data: alerts, isLoading, refetch } = trpc.priceAlerts.list.useQuery(undefined, {
    enabled: !!user,
  });

  // Mutations
  const toggleActive = trpc.priceAlerts.toggleActive.useMutation({
    onSuccess: () => refetch(),
  });

  const deleteAlert = trpc.priceAlerts.delete.useMutation({
    onSuccess: () => {
      refetch();
      setDeleteDialogOpen(false);
      setAlertToDelete(null);
    },
  });

  const checkPrice = trpc.priceAlerts.checkPrice.useMutation({
    onSuccess: () => refetch(),
  });

  // Handle delete confirmation
  const handleDeleteClick = (alertId: number) => {
    setAlertToDelete(alertId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (alertToDelete) {
      deleteAlert.mutate({ alertId: alertToDelete });
    }
  };

  // Redirect to login if not authenticated
  if (!authLoading && !user) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
          <NotificationsActive sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
            Sign in to view your price alerts
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => window.location.href = getLoginUrl()}
          >
            Sign In
          </Button>
        </Container>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        {/* Header */}
        <AppBar 
          position="sticky" 
          elevation={0}
          sx={{ 
            backgroundColor: 'white',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Toolbar>
            <IconButton
              edge="start"
              onClick={() => setLocation('/')}
              sx={{ mr: 2 }}
            >
              <ArrowBack />
            </IconButton>
            <NotificationsActive sx={{ color: 'primary.main', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Price Alerts
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth="md" sx={{ py: 4 }}>
          {/* Loading state */}
          {(isLoading || authLoading) && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[1, 2, 3].map(i => (
                <Skeleton key={i} variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
              ))}
            </Box>
          )}

          {/* Empty state */}
          {!isLoading && alerts?.length === 0 && (
            <Paper
              elevation={0}
              sx={{
                p: 4,
                textAlign: 'center',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <NotificationsActive sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>
                No price alerts yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Search for flights and set a price alert to get notified when prices drop
              </Typography>
              <Button
                variant="contained"
                onClick={() => setLocation('/')}
                startIcon={<Flight />}
              >
                Search Flights
              </Button>
            </Paper>
          )}

          {/* Alerts list */}
          {alerts && alerts.length > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {alerts.map((alert) => {
                const targetPrice = parseFloat(alert.targetPrice);
                const lastPrice = alert.lastCheckedPrice ? parseFloat(alert.lastCheckedPrice) : null;
                const isTriggered = lastPrice !== null && lastPrice <= targetPrice;
                const priceDiff = lastPrice !== null ? lastPrice - targetPrice : null;

                return (
                  <Paper
                    key={alert.id}
                    elevation={0}
                    sx={{
                      p: { xs: 2, sm: 3 },
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: isTriggered ? 'success.main' : 'divider',
                      backgroundColor: isTriggered ? 'success.50' : 'background.paper',
                      opacity: alert.isActive ? 1 : 0.6,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      {/* Route info */}
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {alert.originCode} → {alert.destinationCode}
                          </Typography>
                          {isTriggered && (
                            <Chip
                              size="small"
                              icon={<TrendingDown />}
                              label="Price dropped!"
                              color="success"
                            />
                          )}
                          {!alert.isActive && (
                            <Chip size="small" label="Paused" variant="outlined" />
                          )}
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {alert.originName} to {alert.destinationName}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary">
                          {new Date(alert.departureDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                          {alert.returnDate && ` - ${new Date(alert.returnDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}`}
                          {' · '}{alert.adults} {alert.adults === 1 ? 'traveler' : 'travelers'}
                          {alert.travelClass && ` · ${alert.travelClass}`}
                        </Typography>

                        {/* Price info */}
                        <Box sx={{ display: 'flex', gap: 3, mt: 2, flexWrap: 'wrap' }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Target Price
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              ${targetPrice.toFixed(2)}
                            </Typography>
                          </Box>
                          {lastPrice !== null && (
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                Current Price
                              </Typography>
                              <Typography 
                                variant="body1" 
                                sx={{ 
                                  fontWeight: 600,
                                  color: isTriggered ? 'success.main' : 'text.primary',
                                }}
                              >
                                ${lastPrice.toFixed(2)}
                                {priceDiff !== null && (
                                  <Typography
                                    component="span"
                                    variant="caption"
                                    sx={{
                                      ml: 1,
                                      color: priceDiff <= 0 ? 'success.main' : 'error.main',
                                    }}
                                  >
                                    {priceDiff <= 0 ? (
                                      <TrendingDown sx={{ fontSize: 14, verticalAlign: 'middle' }} />
                                    ) : (
                                      <TrendingUp sx={{ fontSize: 14, verticalAlign: 'middle' }} />
                                    )}
                                    {' '}${Math.abs(priceDiff).toFixed(2)}
                                  </Typography>
                                )}
                              </Typography>
                            </Box>
                          )}
                          {alert.lastCheckedAt && (
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                Last Checked
                              </Typography>
                              <Typography variant="body2">
                                {new Date(alert.lastCheckedAt).toLocaleString()}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>

                      {/* Actions */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                        <Tooltip title={alert.isActive ? 'Pause alert' : 'Resume alert'}>
                          <Switch
                            checked={alert.isActive}
                            onChange={() => toggleActive.mutate({ 
                              alertId: alert.id, 
                              isActive: !alert.isActive 
                            })}
                            disabled={toggleActive.isPending}
                          />
                        </Tooltip>
                        
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title="Check price now">
                            <IconButton
                              size="small"
                              onClick={() => checkPrice.mutate({ alertId: alert.id })}
                              disabled={checkPrice.isPending}
                            >
                              <Refresh fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete alert">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteClick(alert.id)}
                              color="error"
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </Box>
                  </Paper>
                );
              })}
            </Box>
          )}
        </Container>

        {/* Delete confirmation dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Price Alert?</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this price alert? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleDeleteConfirm}
              disabled={deleteAlert.isPending}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}
