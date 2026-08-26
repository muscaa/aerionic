import type { AppRoutes, AppRouteHandlerRoutes } from "../../../.next/dev/types/routes";
import { redirect as nextRedirect } from "next/navigation";

type UrlRoutes<T extends string> =
    T extends `${infer Head}[${infer _Param}]${infer Tail}`
    ? `${Head}${string}${UrlRoutes<Tail>}`
    : T;
export type UrlRoute = UrlRoutes<AppRoutes | AppRouteHandlerRoutes>;
export type SearchParam = [name: string, value: any];

export function toUrl(url: string, searchParams?: SearchParam[]) {
    return `${url}${searchParams?.length ? `?${searchParams.map(([name, value]) => `${name}=${encodeURIComponent(String(value))}`).join("&")}` : ""}`;
}

export function toHref(to: UrlRoute, searchParams?: SearchParam[]) {
    return toUrl(to, searchParams);
}

export function redirect(to: UrlRoute, searchParams?: SearchParam[]) {
    return nextRedirect(toHref(to, searchParams));
}
