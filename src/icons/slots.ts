/**
 * Which icon goes where. Pages ask for a spot ("the icon of the 7th trip fact"); this file says which named icon fills it.
 * To use a different icon in a spot, change its name here; to change the drawing everywhere, replace the icon's svg file.
 */

/** The facts box of the trip page, in the order the page numbers them (see components/trip/Overview.tsx). */
export const FACT_ICON = [
  "trip-country", // 0 Country
  "trip-duration", // 1 Duration
  "trip-difficulty", // 2 Difficulty
  "trip-activity", // 3 Activity
  "trip-altitude", // 4 Max. altitude
  "trip-season", // 5 Best season
  "trip-accommodation", // 6 Accommodation
  "trip-meals", // 7 Meals
  "trip-route", // 8 Start / End point
] as const;

/** The facts under each day of the itinerary. */
export const DAY_ICON = {
  altitude: "day-altitude",
  distance: "day-distance",
  overnight: "day-overnight",
  meals: "day-meals",
} as const;

/** The icon of an activity of a day (Trek, Flight…): the admin stores the picture's key, e.g. "walk". */
export const activityIcon = (key: string) => `activity-${key}`;
