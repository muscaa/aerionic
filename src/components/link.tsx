import { Single } from "@type/utils";
import NextLink from "next/link";
import { SearchParam, toHref, UrlRoute } from "@shared/routing";

export type LinkProps = Single<{ to: UrlRoute; href: string; }> & { searchParams?: SearchParam[]; } & Omit<React.ComponentProps<typeof NextLink>, "href">;

export function Link({ to, href, searchParams, ...props }: LinkProps) {
    return (
        <NextLink
            href={toHref(to ?? href as UrlRoute, searchParams)}
            {...props}
        />
    );
}
