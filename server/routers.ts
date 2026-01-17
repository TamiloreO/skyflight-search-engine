/**
 * tRPC API Routers
 * @author Tami
 * 
 * Defines all API endpoints for the flight search engine
 */

import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { amadeusService } from "./amadeus";
import { SUPPORTED_CURRENCIES, getExchangeRates, convertCurrency } from "./currency";
import { 
  createPriceAlert, 
  getUserPriceAlerts, 
  getPriceAlertById, 
  updatePriceAlertStatus, 
  deletePriceAlert 
} from "./db";
import { notifyOwner } from "./_core/notification";

// Input validation schemas
const searchLocationsSchema = z.object({
  keyword: z.string().min(2).max(50),
});

const searchFlightsSchema = z.object({
  originLocationCode: z.string().length(3),
  destinationLocationCode: z.string().length(3),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  adults: z.number().min(1).max(9),
  children: z.number().min(0).max(8).optional(),
  infants: z.number().min(0).max(4).optional(),
  travelClass: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']).optional(),
  nonStop: z.boolean().optional(),
  currencyCode: z.string().length(3).optional(),
  maxPrice: z.number().positive().optional(),
  max: z.number().min(1).max(250).optional(),
});

const flightDatesSchema = z.object({
  origin: z.string().length(3),
  destination: z.string().length(3),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  oneWay: z.boolean().optional(),
});

// Multi-city search schema
const multiCitySearchSchema = z.object({
  legs: z.array(z.object({
    originLocationCode: z.string().length(3),
    destinationLocationCode: z.string().length(3),
    departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })).min(2).max(6),
  adults: z.number().min(1).max(9),
  children: z.number().min(0).max(8).optional(),
  infants: z.number().min(0).max(4).optional(),
  travelClass: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']).optional(),
  currencyCode: z.string().length(3).optional(),
  max: z.number().min(1).max(250).optional(),
});

// Price alert schemas
const createPriceAlertSchema = z.object({
  originCode: z.string().length(3),
  originName: z.string().min(1).max(255),
  destinationCode: z.string().length(3),
  destinationName: z.string().min(1).max(255),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  targetPrice: z.number().positive(),
  currency: z.string().length(3).default('USD'),
  adults: z.number().min(1).max(9).default(1),
  travelClass: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']).optional(),
});

// Flexible date search schema
const flexibleDateSearchSchema = z.object({
  originLocationCode: z.string().length(3),
  destinationLocationCode: z.string().length(3),
  month: z.string().regex(/^\d{4}-\d{2}$/), // YYYY-MM format
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  adults: z.number().min(1).max(9).default(1),
  travelClass: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']).optional(),
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Flight search API endpoints
  flights: router({
    /**
     * Search for airports and cities by keyword
     * Used for autocomplete in origin/destination inputs
     */
    searchLocations: publicProcedure
      .input(searchLocationsSchema)
      .query(async ({ input }) => {
        const locations = await amadeusService.searchLocations(input.keyword);
        return locations.map(loc => ({
          iataCode: loc.iataCode,
          name: loc.name,
          cityName: loc.address?.cityName || '',
          countryName: loc.address?.countryName || '',
          type: loc.subType,
        }));
      }),

    /**
     * Search for flight offers
     * Main search endpoint returning available flights
     */
    searchOffers: publicProcedure
      .input(searchFlightsSchema)
      .query(async ({ input }) => {
        const result = await amadeusService.searchFlights(input);
        return {
          flights: result.data,
          dictionaries: result.dictionaries,
        };
      }),

    /**
     * Multi-city flight search
     * Search for complex itineraries with multiple stops
     */
    searchMultiCity: publicProcedure
      .input(multiCitySearchSchema)
      .query(async ({ input }) => {
        // For multi-city, we need to search each leg separately
        // and combine the results
        const legResults = await Promise.all(
          input.legs.map(async (leg, index) => {
            try {
              const result = await amadeusService.searchFlights({
                originLocationCode: leg.originLocationCode,
                destinationLocationCode: leg.destinationLocationCode,
                departureDate: leg.departureDate,
                adults: input.adults,
                children: input.children,
                infants: input.infants,
                travelClass: input.travelClass,
                currencyCode: input.currencyCode,
                max: input.max || 50,
              });
              return {
                legIndex: index,
                leg,
                flights: result.data,
                dictionaries: result.dictionaries,
              };
            } catch (error) {
              console.error(`Error searching leg ${index}:`, error);
              return {
                legIndex: index,
                leg,
                flights: [],
                dictionaries: {},
              };
            }
          })
        );

        // Combine dictionaries from all legs
        const combinedDictionaries = legResults.reduce((acc, result) => {
          if (result.dictionaries) {
            return {
              locations: { ...acc.locations, ...result.dictionaries.locations },
              aircraft: { ...acc.aircraft, ...result.dictionaries.aircraft },
              currencies: { ...acc.currencies, ...result.dictionaries.currencies },
              carriers: { ...acc.carriers, ...result.dictionaries.carriers },
            };
          }
          return acc;
        }, { locations: {}, aircraft: {}, currencies: {}, carriers: {} });

        return {
          legs: legResults,
          dictionaries: combinedDictionaries,
        };
      }),

    /**
     * Get flight prices for different dates
     * Used for the price trend graph
     */
    getFlightDates: publicProcedure
      .input(flightDatesSchema)
      .query(async ({ input }) => {
        const dates = await amadeusService.getFlightDates(
          input.origin,
          input.destination,
          input.departureDate,
          input.oneWay
        );
        return dates;
      }),

    /**
     * Get price trends by searching multiple dates
     * Fallback when Flight Dates API doesn't have data
     */
    getPriceTrends: publicProcedure
      .input(z.object({
        originLocationCode: z.string().length(3),
        destinationLocationCode: z.string().length(3),
        departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        adults: z.number().min(1).max(9).default(1),
        travelClass: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']).optional(),
        daysRange: z.number().min(3).max(30).default(7),
      }))
      .query(async ({ input }) => {
        const { originLocationCode, destinationLocationCode, departureDate, returnDate, adults, travelClass, daysRange } = input;
        
        // Calculate date range centered on departure date
        const centerDate = new Date(departureDate);
        const halfRange = Math.floor(daysRange / 2);
        const dates: string[] = [];
        
        for (let i = -halfRange; i <= halfRange; i++) {
          const date = new Date(centerDate);
          date.setDate(date.getDate() + i);
          // Only include future dates
          if (date >= new Date(new Date().toDateString())) {
            dates.push(date.toISOString().split('T')[0]);
          }
        }
        
        // Limit concurrent requests to avoid rate limiting
        const results: { date: string; lowestPrice: number | null; flightCount: number }[] = [];
        
        // Process dates in batches of 3 to avoid rate limiting
        const batchSize = 3;
        for (let i = 0; i < dates.length; i += batchSize) {
          const batch = dates.slice(i, i + batchSize);
          const batchResults = await Promise.all(
            batch.map(async (date) => {
              try {
                const result = await amadeusService.searchFlights({
                  originLocationCode,
                  destinationLocationCode,
                  departureDate: date,
                  returnDate,
                  adults,
                  travelClass,
                  max: 5, // Only need a few results to get lowest price
                });
                
                if (result.data && result.data.length > 0) {
                  // Find lowest price from results
                  const prices = result.data.map(f => parseFloat(f.price.total));
                  return {
                    date,
                    lowestPrice: Math.min(...prices),
                    flightCount: result.data.length,
                  };
                }
                return { date, lowestPrice: null, flightCount: 0 };
              } catch (error) {
                console.error(`Error fetching price for ${date}:`, error);
                return { date, lowestPrice: null, flightCount: 0 };
              }
            })
          );
          results.push(...batchResults);
          
          // Small delay between batches to avoid rate limiting
          if (i + batchSize < dates.length) {
            await new Promise(resolve => setTimeout(resolve, 200));
          }
        }
        
        return results.filter(r => r.lowestPrice !== null);
      }),

    /**
     * Get prices for an entire month (flexible date search)
     * Returns lowest price for each day in the month
     */
    getMonthlyPrices: publicProcedure
      .input(flexibleDateSearchSchema)
      .query(async ({ input }) => {
        const { originLocationCode, destinationLocationCode, month, returnDate, adults, travelClass } = input;
        
        // Parse month to get all dates
        const [year, monthNum] = month.split('-').map(Number);
        const daysInMonth = new Date(year, monthNum, 0).getDate();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const dates: string[] = [];
        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(year, monthNum - 1, day);
          // Only include future dates
          if (date >= today) {
            dates.push(date.toISOString().split('T')[0]);
          }
        }
        
        const results: { date: string; lowestPrice: number | null; flightCount: number }[] = [];
        
        // Process dates in batches of 3 to avoid rate limiting
        const batchSize = 3;
        for (let i = 0; i < dates.length; i += batchSize) {
          const batch = dates.slice(i, i + batchSize);
          const batchResults = await Promise.all(
            batch.map(async (date) => {
              try {
                const result = await amadeusService.searchFlights({
                  originLocationCode,
                  destinationLocationCode,
                  departureDate: date,
                  returnDate,
                  adults,
                  travelClass,
                  max: 5,
                });
                
                if (result.data && result.data.length > 0) {
                  const prices = result.data.map(f => parseFloat(f.price.total));
                  return {
                    date,
                    lowestPrice: Math.min(...prices),
                    flightCount: result.data.length,
                  };
                }
                return { date, lowestPrice: null, flightCount: 0 };
              } catch (error) {
                console.error(`Error fetching price for ${date}:`, error);
                return { date, lowestPrice: null, flightCount: 0 };
              }
            })
          );
          results.push(...batchResults);
          
          // Small delay between batches
          if (i + batchSize < dates.length) {
            await new Promise(resolve => setTimeout(resolve, 200));
          }
        }
        
        // Find cheapest date
        const validResults = results.filter(r => r.lowestPrice !== null);
        let cheapestDate: string | null = null;
        let cheapestPrice: number | null = null;
        
        if (validResults.length > 0) {
          const cheapest = validResults.reduce((min, curr) => 
            (curr.lowestPrice! < min.lowestPrice!) ? curr : min
          );
          cheapestDate = cheapest.date;
          cheapestPrice = cheapest.lowestPrice;
        }
        
        return {
          month,
          prices: results,
          cheapestDate,
          cheapestPrice,
        };
      }),
  }),

  // Price Alerts API endpoints
  priceAlerts: router({
    /**
     * Create a new price alert
     */
    create: protectedProcedure
      .input(createPriceAlertSchema)
      .mutation(async ({ ctx, input }) => {
        const alert = await createPriceAlert({
          userId: ctx.user.id,
          originCode: input.originCode,
          originName: input.originName,
          destinationCode: input.destinationCode,
          destinationName: input.destinationName,
          departureDate: input.departureDate,
          returnDate: input.returnDate,
          targetPrice: input.targetPrice.toString(),
          currency: input.currency,
          adults: input.adults,
          travelClass: input.travelClass,
        });
        
        return { success: true, alertId: alert };
      }),

    /**
     * Get all price alerts for the current user
     */
    list: protectedProcedure.query(async ({ ctx }) => {
      const alerts = await getUserPriceAlerts(ctx.user.id);
      return alerts;
    }),

    /**
     * Get a specific price alert
     */
    get: protectedProcedure
      .input(z.object({ alertId: z.number() }))
      .query(async ({ ctx, input }) => {
        const alert = await getPriceAlertById(input.alertId, ctx.user.id);
        return alert;
      }),

    /**
     * Toggle price alert active status
     */
    toggleActive: protectedProcedure
      .input(z.object({ alertId: z.number(), isActive: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await updatePriceAlertStatus(input.alertId, ctx.user.id, {
          isActive: input.isActive,
        });
        return { success: true };
      }),

    /**
     * Delete a price alert
     */
    delete: protectedProcedure
      .input(z.object({ alertId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deletePriceAlert(input.alertId, ctx.user.id);
        return { success: true };
      }),

    /**
     * Check current price for an alert
     */
    checkPrice: protectedProcedure
      .input(z.object({ alertId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const alert = await getPriceAlertById(input.alertId, ctx.user.id);
        if (!alert) {
          throw new Error("Alert not found");
        }

        try {
          const result = await amadeusService.searchFlights({
            originLocationCode: alert.originCode,
            destinationLocationCode: alert.destinationCode,
            departureDate: alert.departureDate,
            returnDate: alert.returnDate || undefined,
            adults: alert.adults,
            travelClass: alert.travelClass as any,
            max: 5,
          });

          if (result.data && result.data.length > 0) {
            const prices = result.data.map(f => parseFloat(f.price.total));
            const lowestPrice = Math.min(...prices);
            const targetPrice = parseFloat(alert.targetPrice);

            // Update the alert with the latest price
            const updates: any = {
              lastCheckedPrice: lowestPrice.toString(),
              lastCheckedAt: new Date(),
            };

            // Check if price dropped below target
            if (lowestPrice <= targetPrice && !alert.triggeredAt) {
              updates.triggeredAt = new Date();
              
              // Send notification to owner
              await notifyOwner({
                title: `Price Alert Triggered! ${alert.originCode} → ${alert.destinationCode}`,
                content: `The price for ${alert.originName} to ${alert.destinationName} has dropped to $${lowestPrice.toFixed(2)}, below your target of $${targetPrice.toFixed(2)}!`,
              });
            }

            await updatePriceAlertStatus(input.alertId, ctx.user.id, updates);

            return {
              currentPrice: lowestPrice,
              targetPrice,
              isTriggered: lowestPrice <= targetPrice,
            };
          }

          return {
            currentPrice: null,
            targetPrice: parseFloat(alert.targetPrice),
            isTriggered: false,
          };
        } catch (error) {
          console.error("Error checking price:", error);
          throw new Error("Failed to check price");
        }
      }),
  }),

  // Currency conversion API endpoints
  currency: router({
    /**
     * Get list of supported currencies
     */
    getSupportedCurrencies: publicProcedure.query(() => {
      return SUPPORTED_CURRENCIES;
    }),

    /**
     * Get current exchange rates (USD base)
     */
    getExchangeRates: publicProcedure.query(async () => {
      const rates = await getExchangeRates();
      return rates;
    }),

    /**
     * Convert amount between currencies
     */
    convert: publicProcedure
      .input(z.object({
        amount: z.number().positive(),
        fromCurrency: z.string().length(3),
        toCurrency: z.string().length(3),
      }))
      .query(async ({ input }) => {
        const converted = await convertCurrency(
          input.amount,
          input.fromCurrency,
          input.toCurrency
        );
        return { 
          originalAmount: input.amount,
          convertedAmount: converted,
          fromCurrency: input.fromCurrency,
          toCurrency: input.toCurrency,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
