# UX Research Findings for Flight Search Engine

## Key Insights from Smashing Magazine Flight Search UX Article

### Pain Points in Flight Search:
1. **Searching is extremely stressful** - High prices, limited availability, artificial scarcity
2. **Long waiting times are nerve-wracking** - Queries take ~10 seconds on average
3. **The quest for the best deal** - Price is the most important criterion
4. **Feeling of having paid too much** - "From" prices create negative anchoring

### Best Practices:
1. **Break down the search form into individual tasks** - Don't overwhelm users
2. **Change the sequence of interactions** - More balanced approach between friction and progress
3. **Show price early** - Users should have an idea of pricing before entering all details
4. **Support decision-making** - Help users make trade-offs between price and convenience

## Color Psychology for Trust

### Trustworthy Blue Palettes (from research):

**Palette #17 - Professional & Calming Blue:**
- `#DCF1FF` - Light sky blue (backgrounds)
- `#73A1CA` - Soft steel blue (secondary)
- `#5881AA` - Medium blue (primary)
- `#3C5F85` - Deep blue (accents)
- `#384553` - Dark slate (text)

**Key Insight:** "Shades of blue and deep navy tones create a crisp, calming aesthetic. This palette works well for brands aiming to evoke trust, clarity, and a sense of serene professionalism."

### Color Psychology:
- Blue builds trust (perfect for financial/travel apps)
- Muted/desaturated blues feel more professional than bright saturated blues
- Combine with neutral grays for sophistication
- Avoid overly bright/saturated blues - they feel cheap

## Mobile Form Design Best Practices

### From Smashing Magazine Mobile Form Design:
1. **Single Column Design** - Stack inputs vertically on mobile
2. **Adequate spacing** - Min 44px touch targets, generous padding
3. **Clear visual hierarchy** - Labels above inputs, not floating
4. **Progressive disclosure** - Don't show all fields at once
5. **Proper field sizing** - Full width inputs on mobile

### Specific Fixes Needed:
1. **Return date field cut off** - Use proper responsive grid
2. **Swap button overlapping** - Position absolutely or use proper flex layout
3. **Cramped spacing** - Increase padding and margins
4. **Color too bright** - Use muted, desaturated blue palette

## Recommended Color Palette for SkySearch

### Primary Colors:
- Primary: `#1e40af` (Deep trustworthy blue - Tailwind blue-800)
- Primary Light: `#3b82f6` (Tailwind blue-500 for hover states)
- Primary Dark: `#1e3a8a` (Tailwind blue-900)

### Alternative Calmer Palette:
- Primary: `#0f4c81` (Classic Blue - Pantone Color of Year 2020)
- Secondary: `#5881AA` (Soft steel blue)
- Accent: `#3C5F85` (Deep blue)
- Background: `#f8fafc` (Slate-50)
- Surface: `#ffffff` (White)
- Text Primary: `#1e293b` (Slate-800)
- Text Secondary: `#64748b` (Slate-500)

### Final Recommended Palette:
```
Primary: #0f4c81 (Classic Blue - calm, trustworthy)
Primary Hover: #1a5a96
Primary Light: #e8f4fc
Secondary: #64748b (Slate-500)
Background: #f8fafc (Slate-50)
Surface: #ffffff
Text: #1e293b (Slate-800)
Text Muted: #64748b (Slate-500)
Border: #e2e8f0 (Slate-200)
Success: #059669 (Emerald-600)
Warning: #d97706 (Amber-600)
```
