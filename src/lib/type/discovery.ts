/**
 * Option values for the "Discuss a partnership" enquiry, shared by the form that
 * renders them and the action that validates them.
 */

export const PARTNER_CATEGORIES = [
    "Aircraft & dock OEM or reseller",
    "UAS flight operator",
    "Payload & deterrence partner",
    "Monitoring & ARC partner",
    "K9 & mobile response partner",
    "Something else",
] as const;

export const COMPANY_SIZES = ["1–10", "11–50", "51–200", "Over 200"] as const;

export const TIME_WINDOWS = [
    "Morning (CET)",
    "Afternoon (CET)",
    "Evening (CET)",
    "Flexible",
] as const;

export const TIMINGS = [
    "Exploring only",
    "Within 3 months",
    "Within 6 months",
    "Already have a live opportunity",
] as const;

export type PartnerCategory = (typeof PARTNER_CATEGORIES)[number];
export type CompanySize = (typeof COMPANY_SIZES)[number];
export type TimeWindow = (typeof TIME_WINDOWS)[number];
export type Timing = (typeof TIMINGS)[number];
