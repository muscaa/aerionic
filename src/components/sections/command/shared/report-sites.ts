import type { Property } from "@type/command";
import type { ReportSite } from "./report-incident-dialog";

/** Trims sites down to what the report dialog needs before they cross to the client. */
export function reportSites(sites: readonly Property[]): ReportSite[] {
    return sites.map(({ id, name, cameras }) => ({
        id,
        name,
        cameras: cameras.map(({ id, code, zone }) => ({ id, code, zone })),
    }));
}
