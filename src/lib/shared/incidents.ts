import {
    INCIDENT_PERIODS,
    OUTCOMES,
    type Incident,
    type IncidentFilters,
} from "@type/command";
import type { SearchParam } from "@shared/routing";
import { formatDate, formatTime, formatTimeSeconds } from "@shared/format";
import { toCsv } from "@shared/csv";

const DAY = 86_400_000;

export const DEFAULT_INCIDENT_FILTERS: IncidentFilters = {
    query: "",
    outcome: "all",
    period: "all",
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

/** Reads filters back out of the URL, dropping anything that isn't a known option. */
export function parseIncidentFilters(params: SearchParams): IncidentFilters {
    const outcome = first(params.outcome);
    const period = first(params.period);

    return {
        query: first(params.q) ?? "",
        outcome: OUTCOMES.find((o) => o === outcome) ?? "all",
        period: INCIDENT_PERIODS.find((p) => p.value === period)?.value ?? "all",
    };
}

/** The inverse of `parseIncidentFilters`, leaving defaults out of the URL. */
export function incidentFiltersToSearchParams(filters: IncidentFilters): SearchParam[] {
    const params: SearchParam[] = [];
    if (filters.query.trim()) params.push(["q", filters.query.trim()]);
    if (filters.outcome !== "all") params.push(["outcome", filters.outcome]);
    if (filters.period !== "all") params.push(["period", filters.period]);
    return params;
}

export function hasIncidentFilters(filters: IncidentFilters) {
    return incidentFiltersToSearchParams(filters).length > 0;
}

export function filterIncidents(
    incidents: readonly Incident[],
    filters: IncidentFilters,
    now: number
) {
    const query = filters.query.trim().toLowerCase();
    const days = INCIDENT_PERIODS.find((p) => p.value === filters.period)?.days;

    return incidents.filter((incident) => {
        if (filters.outcome !== "all" && incident.outcome !== filters.outcome) return false;
        if (days && now - incident.at > days * DAY) return false;
        if (query) {
            const haystack = [
                incident.id,
                incident.type,
                incident.zone,
                incident.cameraId,
                incident.outcome,
                incident.propertyName,
            ].join(" ").toLowerCase();
            if (!haystack.includes(query)) return false;
        }
        return true;
    });
}

export function incidentsToCsv(incidents: readonly Incident[]) {
    return toCsv([
        ["Reference", "Date", "Time", "Property", "Zone", "Camera", "Type", "Outcome", "Aerial unit", "Police reference"],
        ...incidents.map((i) => [
            i.id,
            formatDate(i.at),
            formatTime(i.at),
            i.propertyName,
            i.zone,
            i.cameraId,
            i.type,
            i.outcome,
            i.aerial ? "Yes" : "No",
            i.policeRef ?? "",
        ]),
    ]);
}


/** One row per timeline event, for a single incident. */
export function incidentTimelineToCsv(incident: Incident) {
    return toCsv([
        ["Date", "Time", "Event", "Detail"],
        ...incident.events.map((e) => [formatDate(e.at), formatTimeSeconds(e.at), e.title, e.detail]),
    ]);
}
