# ✈️ SkySearch - Flight Search Engine

> A modern, responsive flight search engine built with React, Material UI, and Amadeus API.

**Author:** Tami
**Live hosted URL:** https://skyflight-search-engine-production.up.railway.app


![SkySearch Preview](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue) ![MUI](https://img.shields.io/badge/MUI-6.0-purple) ![License](https://img.shields.io/badge/License-MIT-green)

## 🎯 Overview

SkySearch is a full-featured flight search application that demonstrates modern React development practices, complex state management, and real-time data visualization. Built as a technical assessment for a Frontend React Engineer position, it showcases proficiency in:

- **React + Material UI (MUI)** - Component library expertise
- **Rich Data Tables** - Complex filtering, sorting, and pagination
- **Real-time Data Visualization** - Live price graphs with Recharts
- **REST API Integration** - Proper loading, error, and empty states
- **Responsive Design** - Mobile-first approach

## ✨ Features

### Core Functionality
- 🔍 **Flight Search** - Search flights by origin, destination, dates, and passengers
- 🏷️ **Airport Autocomplete** - Real-time airport search powered by Amadeus API
- 📊 **Live Price Graph** - Visualize price trends across dates with Recharts
- 🎛️ **Complex Filtering** - Filter by stops, price range, airlines, and departure times
- 📱 **Responsive Design** - Fully functional on mobile and desktop

### UI/UX Polish
- ⏳ **Skeleton Loading** - Smooth loading states for all components
- ❌ **Error Handling** - User-friendly error messages with retry functionality
- 📋 **Flight Details Modal** - Detailed view with layover times, aircraft type, and baggage info
- 🕐 **Recent Searches** - Quick access to previous search queries
- 🔄 **Real-time Updates** - Filters instantly update both results and price graph

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React 19, TypeScript |
| UI Library | Material UI (MUI) v6 |
| State Management | React Query (TanStack) |
| API Layer | tRPC |
| Backend | Express.js |
| Data Visualization | Recharts |
| Date Handling | Day.js |
| Flight Data | Amadeus Self-Service API |

## 📁 Project Structure

```
flight-search-engine/
├── client/
│   └── src/
│       ├── components/
│       │   ├── AirportAutocomplete.tsx  # Reusable airport search input
│       │   ├── FilterPanel.tsx          # Complex filtering controls
│       │   ├── FlightCard.tsx           # Individual flight result card
│       │   ├── FlightDetailsModal.tsx   # Detailed flight information
│       │   ├── FlightResults.tsx        # Results list with sorting
│       │   ├── FlightResultsSkeleton.tsx# Loading skeleton
│       │   ├── FlightSearchForm.tsx     # Main search form
│       │   ├── PriceGraph.tsx           # Recharts price visualization
│       │   └── RecentSearches.tsx       # Search history component
│       ├── hooks/
│       │   ├── useDebouncedValue.ts     # Debounce hook for search
│       │   └── useRecentSearches.ts     # LocalStorage persistence
│       ├── lib/
│       │   ├── flightUtils.ts           # Utility functions
│       │   └── theme.ts                 # MUI theme configuration
│       └── pages/
│           └── Home.tsx                 # Main application page
├── server/
│   ├── amadeus.ts                       # Amadeus API service
│   ├── amadeus.test.ts                  # API credential tests
│   ├── flights.test.ts                  # Router unit tests
│   └── routers.ts                       # tRPC API routes
└── shared/
    └── flight-types.ts                  # Shared TypeScript types
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- pnpm (recommended) or npm
- Amadeus API credentials (free test account)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/dioara/skysearch-flight-engine.git
   cd skysearch-flight-engine
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   # Create .env file with your Amadeus credentials
   AMADEUS_CLIENT_ID=your_client_id
   AMADEUS_CLIENT_SECRET=your_client_secret
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Tests include:
# - Amadeus API credential validation
# - Flight router unit tests
# - Utility function tests
```

## 📊 Key Implementation Details

### Complex Filtering System
The filtering system demonstrates advanced React patterns:
- Multiple simultaneous filters (stops, price, airlines, times)
- Real-time updates without re-fetching data
- Filter state management with React hooks
- Dynamic price range based on search results

### Live Price Graph
The price visualization showcases:
- Recharts integration for responsive charts
- Real-time updates when filters change
- Custom tooltips and formatting
- Price statistics (lowest, average, highest)

### Reusable Components
Following clean code principles:
- `AirportAutocomplete` - Debounced search with MUI Autocomplete
- `FilterPanel` - Modular filter controls
- `FlightCard` - Consistent flight display
- `FlightDetailsModal` - Detailed information view

## 🎨 Design Decisions

| Decision | Rationale |
|----------|-----------|
| Material UI | Aligns with job requirements; provides consistent, accessible components |
| tRPC | Type-safe API calls; excellent DX with TypeScript |
| Recharts | Lightweight, composable charts; React-native integration |
| Day.js | Lightweight alternative to Moment.js; excellent for date manipulation |
| LocalStorage | Simple persistence for recent searches; no backend required |

## 📝 API Integration

The application uses the **Amadeus Self-Service API** (Test Environment):

- **Flight Offers Search** - Get flight offers for specific routes and dates
- **Airport & City Search** - Autocomplete for origin/destination inputs
- **Flight Cheapest Dates** - Price data for the price graph

Token management includes automatic refresh and caching for optimal performance.

## 🔮 Future Enhancements

- [ ] Multi-city search support
- [ ] Price alerts and notifications
- [ ] User accounts with saved searches
- [ ] Booking integration
- [ ] Flight status tracking
- [ ] Compare flights side-by-side

## 📄 License

MIT License - feel free to use this project for learning or as a starting point for your own flight search application.

---

**Built with ❤️ by Tami**
