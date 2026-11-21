# Icons

Every icon of the site is one SVG file here: `svg/<set>/<name>.svg`. The icon's name is `<set>-<name>` (`svg/trip/altitude.svg` is `trip-altitude`).

| Set | What it holds |
|---|---|
| `trip` | The facts box of the trip page (country, duration, altitude…) |
| `day` | The facts under each itinerary day |
| `activity` | The pictures an activity of a day can have (Trek, Flight…), chosen in Site settings |
| `ui` | Arrows, chevrons, tick, close, plus/minus, search, menu, play, share, phone, clock, calendar, star… |
| `brand` | WhatsApp, Facebook, Instagram, YouTube, TikTok, X and the share-menu marks |
| `inc` | What is included, by group (accommodation, meals, transport…) |
| `status` | Departure status badges (available, selling fast, limited, sold out) |
| `hero` | The trust bar under the home hero |
| `why` | The "Why choose Ace" illustrations (home and About) |
| `about` | The coloured About us illustrations |
| `pack` | The packing list pictures. Large, so they load as image files (`<IconImg>`) instead of travelling with every page |

Two things stay outside the registry on purpose: the altitude chart on the trip page (drawn from data), and the one-off pictures that are really photos or logos (`/m/logos`, flags, `/m/pack/equipment-general.svg`, which is a bitmap wrapped in an svg).

## Use an icon

```tsx
import { Icon } from "@/icons/Icon";
<Icon name="trip-altitude" />
```

Which icon fills a spot of the page is listed in `slots.ts`. Do not paste `<svg>` drawings into a component.

## Replace an icon

1. Replace the file with the same name (same 24 x 24 box, drawn with `currentColor`, no fixed colours for a one-colour icon).
2. Run `python3 tools/build_icons.py`. It checks every file and writes the registry for the pages, the admin pickers and the icon sheet (`docs/mockups/icons.html`).

Nothing else changes: every page, the admin picker and the sheet use the new drawing.

## Use a different icon in one spot

Change the name in `slots.ts`.

## Add an icon

Add `svg/<set>/<name>.svg` (put a human name in `data-label="…"`), run the build, and use the new name. The admin pickers list it after the build.
