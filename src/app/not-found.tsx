import { Main } from "@/components/main";
import { TextH1, TextP, TextSpan } from "@/components/typography";

export default async function NotFound() {
    return (
        <Main
            size="screen"
            align="center"
            className="theme-dark gap-6 bg-background text-center"
        >
            <TextSpan variant="muted" size="sm" font="mono1">
                404 · page not found
            </TextSpan>
            <TextH1 size="display" font="heading1">
                That page isn&apos;t here.
            </TextH1>
            <TextP size="lead" className="max-w-[56ch]">
                The link may be old, or the page may have moved.
            </TextP>
        </Main>
    );
}
