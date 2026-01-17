# SkySearch - Flight Search Engine TODO

## Author: Tami

## Core Features
- [x] Flight search form with origin/destination inputs
- [x] Airport autocomplete using Amadeus API (MUI Autocomplete)
- [x] Date picker for departure and return dates (MUI DatePicker)
- [x] Passenger count selector
- [x] Flight results with MUI cards and sorting
- [x] Show price, duration, stops, airline info
- [x] Live price graph with Recharts
- [x] Price trends across different dates

## Complex Filtering (JD Focus: Rich Data Tables)
- [x] Filter by stops (non-stop, 1 stop, 2+ stops) - radio buttons
- [x] Filter by price range - MUI Slider
- [x] Filter by airlines - MUI checkboxes
- [x] Filter by departure/arrival time ranges
- [x] Real-time filter updates for results and graph
- [x] Sort by price/duration/departure time

## Backend & API
- [x] Amadeus API integration
- [x] Backend proxy for secure API credentials
- [x] Token management with caching
- [x] Flight offers search endpoint
- [x] Airport/city search endpoint for autocomplete
- [x] Flight dates endpoint for price graph

## UI/UX Features (JD Focus: Polished UX)
- [x] Responsive mobile-first design
- [x] Skeleton loading states for results (MUI Skeleton)
- [x] Skeleton loading states for price graph
- [x] Error handling with user-friendly messages
- [x] Retry functionality for failed requests
- [x] Empty state handling
- [x] Flight details modal (MUI Dialog)
- [x] Show layover times
- [x] Show aircraft type
- [x] Show baggage information
- [x] Recent searches history (localStorage)

## Design (JD Focus: Attention to Detail)
- [x] Clean white/blue brand aesthetic
- [x] Material UI (MUI) components throughout
- [x] Proper spacing and alignment
- [x] Smooth animations and transitions
- [x] Professional typography

## Reusable Components (JD Focus: Clean Code)
- [x] FlightCard component
- [x] AirportAutocomplete component
- [x] FilterPanel component
- [x] FlightResultsSkeleton component
- [x] FlightDetailsModal component
- [x] PriceGraph component
- [x] RecentSearches component

## Testing
- [x] Amadeus API credential validation test
- [x] Flight router unit tests
- [x] Utility function tests


## Responsive Design Fixes
- [x] Fix search form layout on mobile (stack inputs vertically)
- [x] Make filter panel collapsible drawer on mobile
- [x] Improve flight card layout for small screens
- [x] Fix price graph responsiveness
- [x] Ensure touch-friendly tap targets (min 44px)
- [x] Fix modal sizing on mobile devices

## Additional Features (Suggested)
- [ ] Cabin class selector (Economy/Business/First)
- [ ] Flight comparison feature (compare up to 3 flights)
- [ ] Sort options dropdown (price, duration, departure time)
- [ ] "Cheapest" and "Fastest" quick filter badges
- [x] Airline logos display
- [ ] CO2 emissions estimate per flight
- [ ] Share flight via URL
- [ ] Keyboard shortcuts for power users


## Critical UX Fixes (Reported Issues)
- [x] Fix Return date field cut off on mobile
- [x] Fix swap button overlapping To field border
- [x] Change blue color to calmer, more trustworthy shade (Classic Blue #0f4c81)
- [x] Fix cramped field spacing on mobile
- [x] Improve overall mobile form layout
- [x] Research and apply principal UX designer patterns


## Bug Fixes (User Reported - Jan 16)
- [x] Fix airport autocomplete dropdown text visibility (too faint/light)
- [x] Fix filter panel scrolling - should scroll independently on results page
- [x] Add airline logos instead of abbreviations (using pics.avs.io API)
- [x] Add "Select Flight" button in View Details modal
- [x] Fix Price Graph visibility on results page (now shows on all devices)
- [x] End-to-end testing for all flows


## Currency Converter Feature
- [x] Add currency selector dropdown in header/search form
- [x] Implement backend endpoint for currency conversion rates
- [x] Convert and display prices in selected currency
- [x] Persist user's currency preference in localStorage
- [x] Update all price displays (results, filters, graph, modal)


## Bug Fix - Price Trends Incorrect Stats
- [x] Fix Lowest/Average/Highest to show actual values from filtered flight results
- [x] Update graph to show meaningful price distribution data (bar chart with price brackets)
- [x] Ensure stats update when filters are applied
- [x] Added "Save up to X by choosing cheapest option" savings indicator


## New Features (Jan 17)
- [x] Fix Price Trends to show prices across multiple days using Amadeus Flight Dates API
- [x] Add dropdown filter for time range (3 days, 1 week, 14 days, 1 month)
- [x] Show line chart with lowest prices by departure date
- [x] Add cabin class selector (Economy/Business/First) to search form
- [x] Add "Cheapest" and "Fastest" quick filter badges above results
- [x] Implement flight comparison feature (compare up to 3 flights side-by-side)
- [x] Push all changes to GitHub


## Enhancements (Jan 17 - Part 2)
- [x] Fallback price trends: search multiple days in background when Flight Dates API unavailable
- [x] Auto-advance form fields: departure date → return date picker automatically


## Major Features (Jan 17)
- [x] Multi-city search: Allow complex itineraries with multiple stops (A→B→C→A)
  - [x] Add trip type toggle for multi-city
  - [x] Create dynamic flight leg inputs (add/remove legs)
  - [x] Update backend to handle multi-city searches
  - [x] Display multi-city results with all legs
- [x] Price alerts: Save routes and get notified when prices drop
  - [x] Create price_alerts database table
  - [x] Add "Set Price Alert" button on search results
  - [x] Create alert management page for users
  - [x] Implement notification system for price drops
- [x] Flexible date search: Calendar grid with monthly prices
  - [x] Create calendar component showing prices per day
  - [x] Fetch prices for entire month
  - [x] Highlight cheapest days
  - [x] Allow date selection from calendar


## Bug Fix (Jan 17 - Production Error)
- [x] Fix JavaScript error causing app crash on Railway production
- [x] Investigate URL-related error in stack trace (URL@[native code]) - caused by missing env vars
- [x] Add defensive URL construction to handle missing environment variables
- [x] Test fix locally before deploying (all 10 tests passing)
- [x] Push fix to GitHub for Railway to redeploy


## New Features & UI Review (Jan 17 - Part 3)
- [x] Add CO2 emissions estimate to flight cards (shows tonnage with leaf icon, distance-based calculation)
- [x] Implement flight sharing via URL (native share API + clipboard fallback + toast notification)
- [x] Comprehensive UI review as principal UI engineer
  - [x] Review color consistency and contrast - Good
  - [x] Review spacing and alignment - Good
  - [x] Review typography hierarchy - Good
  - [x] Review mobile responsiveness - Good
  - [x] Review loading states and animations - Good
  - [x] Review error states and empty states - Good
  - [x] Fixed double calendar issue (departure and return opening together)
  - [x] Share button has toast notification feedback
