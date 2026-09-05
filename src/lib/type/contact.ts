/**
 * Option values for the "Discuss your site" enquiry, shared by the form that
 * renders them and the action that validates them. Adding an option here is
 * enough to make it selectable and accepted.
 */

export const SITE_TYPES = [
    "Logistics or warehousing",
    "Vehicle compound",
    "Plant & equipment depot",
    "Manufacturing or industrial",
    "Construction site",
    "Private estate or residential",
    "Other",
] as const;

export const SITE_COUNTS = ["1", "2–5", "6–20", "More than 20"] as const;

export const PERIMETERS = [
    "Under 500 m",
    "500 m – 1 km",
    "1–3 km",
    "Over 3 km",
    "Not sure",
] as const;

export const ALARM_VOLUMES = [
    "Under 5",
    "5–20",
    "20–50",
    "More than 50",
    "Not measured",
] as const;

export const CONTACT_PREFERENCES = ["Email", "Phone call", "Video call"] as const;

export type SiteType = (typeof SITE_TYPES)[number];
export type SiteCount = (typeof SITE_COUNTS)[number];
export type Perimeter = (typeof PERIMETERS)[number];
export type AlarmVolume = (typeof ALARM_VOLUMES)[number];
export type ContactPreference = (typeof CONTACT_PREFERENCES)[number];
