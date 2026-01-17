# SkySearch Implementation Breakdown

**Author:** Tami  
**Project:** Flight Search Engine  
**Tech Assessment:** Frontend React Engineer - AI Systems (Spotter)

---

## Executive Summary

This document provides a comprehensive breakdown of the implementation decisions, architecture choices, and technical rationale behind the SkySearch Flight Search Engine. The project demonstrates proficiency in React, Material UI, complex data handling, and modern frontend engineering practices.

---

## 1. Architecture Overview

### 1.1 Technology Stack Selection

| Technology | Rationale |
|------------|-----------|
| **React 19** | Latest stable version with improved performance and concurrent features |
| **TypeScript** | Type safety, better IDE support, and reduced runtime errors |
| **Material UI (MUI) v6** | Directly aligns with JD requirement; provides accessible, consistent components |
| **tRPC** | End-to-end type safety between frontend and backend; eliminates API contract drift |
| **Recharts** | React-native charting library; composable and lightweight |
| **Day.js** | Lightweight date manipulation; excellent timezone support |
| **Express.js** | Simple, flexible backend for API proxy |

### 1.2 Project Structure Philosophy

The project follows a **feature-based organization** with clear separation of concerns:

```
client/src/
├── components/     # Reusable UI components
├── hooks/          # Custom React hooks
├── lib/            # Utilities and configuration
└── pages/          # Page-level components

server/
├── amadeus.ts      # External API integration
├── routers.ts      # tRPC API routes
└── *.test.ts       # Unit tests
```

**Key Principles:**
1. **Single Responsibility** - Each component has one clear purpose
2. **Composition over Inheritance** - Components are composed together
3. **Colocation** - Related code lives together
4. **Type Safety** - Shared types ensure consistency

---

## 2. Core Feature Implementation

### 2.1 Flight Search Form

**Component:** `FlightSearchForm.tsx`

**Implementation Decisions:**

1. **Controlled Components** - All form inputs are controlled for predictable state management
2. **Debounced Autocomplete** - 300ms debounce prevents excessive API calls
3. **Form Validation** - Client-side validation before submission
4. **Accessibility** - Proper ARIA labels and keyboard navigation

**Code Pattern:**
```tsx
// Debounced search for airport autocomplete
const debouncedOriginSearch = useDebouncedValue(originInput, 300);

useEffect(() => {
  if (debouncedOriginSearch.length >= 2) {
    // Fetch airports
  }
}, [debouncedOriginSearch]);
```

### 2.2 Complex Filtering System

**Component:** `FilterPanel.tsx`

**Filter Types Implemented:**

| Filter | Component | Update Strategy |
|--------|-----------|-----------------|
| Stops | Radio Group | Instant filter |
| Price Range | Dual Slider | Debounced (150ms) |
| Airlines | Checkbox Group | Instant filter |
| Departure Time | Range Slider | Debounced (150ms) |
| Arrival Time | Range Slider | Debounced (150ms) |

**Implementation Decisions:**

1. **Client-side Filtering** - All filtering happens in-memory after initial fetch
   - Rationale: Reduces API calls, instant feedback, better UX
   - Trade-off: Initial load fetches all results (acceptable for typical result sets)

2. **Filter State Management** - Single state object with reducer pattern
   ```tsx
   const [filters, setFilters] = useState<FilterState>({
     stops: 'any',
     priceRange: [0, 1000],
     airlines: [],
     departureTimeRange: [0, 24],
     arrivalTimeRange: [0, 24],
   });
   ```

3. **Real-time Graph Updates** - Filters affect both results list AND price graph
   - Demonstrates understanding of derived state
   - Shows attention to UX consistency

### 2.3 Live Price Graph

**Component:** `PriceGraph.tsx`

**Implementation Decisions:**

1. **Recharts Selection** - Chosen for:
   - React-native integration (no DOM manipulation)
   - Responsive by default
   - Composable chart components
   - Excellent TypeScript support

2. **Data Transformation** - Raw API data transformed for visualization
   ```tsx
   const chartData = useMemo(() => {
     return filteredFlights.reduce((acc, flight) => {
       // Group by date, calculate min price
     }, []);
   }, [filteredFlights]);
   ```

3. **Statistics Display** - Shows lowest, average, highest prices
   - Provides context for the graph
   - Helps users understand price distribution

### 2.4 Flight Details Modal

**Component:** `FlightDetailsModal.tsx`

**Information Architecture:**

```
Flight Details Modal
├── Outbound Flight
│   ├── Airline & Flight Number
│   ├── Departure (Time, Airport, Terminal)
│   ├── Duration & Stops
│   ├── Arrival (Time, Airport, Terminal)
│   └── Aircraft Type
├── Fare Details
│   ├── Cabin Class
│   ├── Seats Available
│   ├── Checked Baggage
│   └── Book By Date
└── Total Price + CTA
```

**Implementation Decisions:**

1. **MUI Dialog** - Accessible modal with proper focus management
2. **Segment Display** - Handles multi-leg flights with layover information
3. **Visual Timeline** - Clear visual representation of flight journey

---

## 3. API Integration

### 3.1 Amadeus API Service

**File:** `server/amadeus.ts`

**Token Management:**
```tsx
class AmadeusService {
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken; // Return cached token
    }
    // Fetch new token
  }
}
```

**Key Decisions:**

1. **Token Caching** - Tokens cached until expiry (typically 30 minutes)
   - Reduces authentication overhead
   - Improves response times

2. **Error Handling** - Comprehensive error handling with typed responses
   ```tsx
   try {
     const response = await this.searchFlightOffers(params);
     return { success: true, data: response };
   } catch (error) {
     return { success: false, error: this.parseError(error) };
   }
   ```

3. **Backend Proxy** - API calls routed through Express
   - Keeps API credentials secure (never exposed to client)
   - Allows for response transformation
   - Enables caching layer if needed

### 3.2 tRPC Router Design

**File:** `server/routers.ts`

**Endpoints:**

| Endpoint | Purpose | Input Validation |
|----------|---------|------------------|
| `flights.searchLocations` | Airport autocomplete | `z.string().min(2)` |
| `flights.searchOffers` | Flight search | Complex Zod schema |
| `flights.getFlightDates` | Price graph data | Route + date range |

**Type Safety Example:**
```tsx
searchOffers: publicProcedure
  .input(z.object({
    origin: z.string().length(3),
    destination: z.string().length(3),
    departureDate: z.string(),
    returnDate: z.string().optional(),
    adults: z.number().min(1).max(9),
  }))
  .query(async ({ input }) => {
    // TypeScript knows exact shape of input
  })
```

---

## 4. UI/UX Decisions

### 4.1 Design System

**Color Palette:**
- Primary: `#1976d2` (Blue 700)
- Background: `#f5f9ff` (Light blue tint)
- Surface: `#ffffff` (White)
- Text: `#1a1a2e` (Near black)

**Typography:**
- Font: Inter (Google Fonts)
- Headings: 600 weight
- Body: 400 weight

**Spacing System:**
- Base unit: 8px
- Consistent padding/margins using MUI spacing

### 4.2 Loading States

**Skeleton Loading Pattern:**
```tsx
if (isLoading) {
  return <FlightResultsSkeleton count={5} />;
}
```

**Rationale:**
- Skeletons provide better perceived performance than spinners
- Match the layout of actual content
- Reduce layout shift when data loads

### 4.3 Error Handling

**Error Boundary + Retry Pattern:**
```tsx
if (error) {
  return (
    <ErrorState
      message="Failed to load flights"
      onRetry={() => refetch()}
    />
  );
}
```

### 4.4 Responsive Design

**Breakpoint Strategy:**
- Mobile-first approach
- Key breakpoints: 600px, 900px, 1200px

**Layout Adaptations:**
| Viewport | Filter Panel | Results | Price Graph |
|----------|--------------|---------|-------------|
| Mobile (<600px) | Collapsible drawer | Full width | Below results |
| Tablet (600-900px) | Side panel | 2/3 width | 1/3 width |
| Desktop (>900px) | Fixed sidebar | Center column | Right sidebar |

---

## 5. Testing Strategy

### 5.1 Test Coverage

| Test Type | File | Coverage |
|-----------|------|----------|
| API Credentials | `amadeus.test.ts` | Token generation, location search |
| Router Logic | `flights.test.ts` | Input validation, response formatting |
| Unit Tests | `auth.logout.test.ts` | Authentication flow |

### 5.2 Test Philosophy

1. **Integration over Unit** - Test behavior, not implementation
2. **Mock External APIs** - Consistent, fast tests
3. **Type Safety** - TypeScript catches many potential bugs

---

## 6. Performance Considerations

### 6.1 Optimizations Implemented

1. **Memoization** - `useMemo` for expensive calculations
   ```tsx
   const filteredFlights = useMemo(() => {
     return flights.filter(applyFilters);
   }, [flights, filters]);
   ```

2. **Debouncing** - Prevent excessive API calls
3. **Lazy Loading** - Components loaded on demand
4. **Token Caching** - Reduce authentication overhead

### 6.2 Future Optimizations

- Virtual scrolling for large result sets
- Service worker for offline support
- Response caching with SWR/React Query

---

## 7. JD Alignment Summary

| JD Requirement | Implementation | Evidence |
|----------------|----------------|----------|
| React + MUI | ✅ Full MUI component library | All UI components use MUI |
| Rich Data Tables | ✅ Flight results with sorting | `FlightResults.tsx` |
| Complex Filters | ✅ Multi-filter system | `FilterPanel.tsx` |
| Reusable Components | ✅ Modular architecture | `/components` directory |
| REST API Integration | ✅ tRPC + Amadeus | `/server` directory |
| Loading/Error States | ✅ Skeletons + error handling | Throughout application |
| Attention to Detail | ✅ Spacing, animations, polish | Design system implementation |

---

## 8. Conclusion

This implementation demonstrates:

1. **Technical Proficiency** - Modern React patterns, TypeScript, API integration
2. **Product Sense** - User-focused features like recent searches, real-time filtering
3. **Code Quality** - Clean architecture, comprehensive testing, documentation
4. **Attention to Detail** - Polished UI, consistent design system, accessibility

The project is production-ready and showcases the skills required for a Frontend React Engineer role focused on building complex, data-rich applications.

---

**Author:** Tami  
**Date:** January 2026  
**Repository:** https://github.com/dioara/skysearch-flight-engine
