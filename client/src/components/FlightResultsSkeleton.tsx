/**
 * Flight Results Skeleton Component
 * @author Tami
 * 
 * Loading skeleton for flight results list
 * Demonstrates: Proper loading states, skeleton patterns
 */

import { Box, Card, CardContent, Skeleton } from '@mui/material';

interface FlightResultsSkeletonProps {
  count?: number;
}

export function FlightResultsSkeleton({ count = 5 }: FlightResultsSkeletonProps) {
  return (
    <Box>
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} sx={{ mb: 2 }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                gap: { xs: 2, md: 3 },
              }}
            >
              {/* Itinerary Skeleton */}
              <Box sx={{ flex: 1 }}>
                {/* Outbound */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    py: 1.5,
                  }}
                >
                  {/* Airline */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 140 }}>
                    <Skeleton variant="rounded" width={40} height={40} />
                    <Box>
                      <Skeleton variant="text" width={80} height={20} />
                      <Skeleton variant="text" width={50} height={16} />
                    </Box>
                  </Box>

                  {/* Times */}
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ textAlign: 'center', minWidth: 70 }}>
                      <Skeleton variant="text" width={50} height={28} sx={{ mx: 'auto' }} />
                      <Skeleton variant="text" width={30} height={16} sx={{ mx: 'auto' }} />
                    </Box>

                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <Skeleton variant="text" width={60} height={16} />
                      <Skeleton variant="rounded" width="100%" height={2} sx={{ my: 0.5 }} />
                      <Skeleton variant="text" width={50} height={16} />
                    </Box>

                    <Box sx={{ textAlign: 'center', minWidth: 70 }}>
                      <Skeleton variant="text" width={50} height={28} sx={{ mx: 'auto' }} />
                      <Skeleton variant="text" width={30} height={16} sx={{ mx: 'auto' }} />
                    </Box>
                  </Box>
                </Box>

                {/* Return (optional) */}
                <Box sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 1.5, pt: 1.5 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      py: 1.5,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 140 }}>
                      <Skeleton variant="rounded" width={40} height={40} />
                      <Box>
                        <Skeleton variant="text" width={80} height={20} />
                        <Skeleton variant="text" width={50} height={16} />
                      </Box>
                    </Box>

                    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ textAlign: 'center', minWidth: 70 }}>
                        <Skeleton variant="text" width={50} height={28} sx={{ mx: 'auto' }} />
                        <Skeleton variant="text" width={30} height={16} sx={{ mx: 'auto' }} />
                      </Box>

                      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Skeleton variant="text" width={60} height={16} />
                        <Skeleton variant="rounded" width="100%" height={2} sx={{ my: 0.5 }} />
                        <Skeleton variant="text" width={50} height={16} />
                      </Box>

                      <Box sx={{ textAlign: 'center', minWidth: 70 }}>
                        <Skeleton variant="text" width={50} height={28} sx={{ mx: 'auto' }} />
                        <Skeleton variant="text" width={30} height={16} sx={{ mx: 'auto' }} />
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>

              {/* Price Skeleton */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: { xs: 'center', md: 'flex-end' },
                  justifyContent: 'center',
                  minWidth: { md: 140 },
                  pt: { xs: 2, md: 0 },
                  borderTop: { xs: '1px solid', md: 'none' },
                  borderColor: 'divider',
                }}
              >
                <Skeleton variant="text" width={100} height={36} />
                <Skeleton variant="text" width={60} height={16} sx={{ mb: 1.5 }} />
                <Skeleton variant="rounded" width={100} height={40} />
              </Box>
            </Box>

            {/* Tags Skeleton */}
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                mt: 2,
                pt: 2,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Skeleton variant="rounded" width={90} height={24} />
              <Skeleton variant="rounded" width={70} height={24} />
              <Skeleton variant="rounded" width={100} height={24} />
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
