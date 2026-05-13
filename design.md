# SocialPulse — Design Direction

## Vibe
Clean tech. Modern. Like a Bloomberg terminal meets Notion meets a Gen-Z social app.
Black & white base, one sharp accent, zero fluff.

## Colors
- Background: `#FAFAFA` (off-white)
- Surface: `#FFFFFF`
- Border: `#E5E5E5`
- Text primary: `#0A0A0A`
- Text secondary: `#6B6B6B`
- Accent green (growth/positive): `#00C896`
- Accent red (decline/negative): `#FF4757`
- Dark sidebar: `#0A0A0A`
- Sidebar text: `#FFFFFF`
- Platform colors injected per card

## Typography
- Font: Poppins (Google Fonts)
- Display: 700 weight, tight letter-spacing
- Numbers/metrics: 800 weight, tabular nums
- Labels: 500 weight, uppercase, 0.05em letter-spacing
- Body: 400 weight

## Layout
- Left sidebar navigation (dark, 240px)
- Main content area: white with clean grid
- Metric cards: sharp corners (4px radius), thin 1px borders
- Dense but breathable — 24px gaps
- Stats with bold number + small label + delta badge

## Components
- Metric card: large bold number, delta pill (green/red), sparkline
- Platform badge: color dot + name
- Charts: Recharts, minimal axes, green accent lines
- Tables: clean, no zebra stripes, hover highlight
- Buttons: solid black, white text, 0 border-radius

## Motion
- Page load: staggered card reveals (CSS animation)
- Hover: subtle scale 1.01 on cards
- Transitions: 150ms ease
