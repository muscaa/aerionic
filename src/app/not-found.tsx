import { Main } from "@/components/main";
import { TextH1, TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
    return (
        <Main
            size="screen"
            align="center"
            className="gap-6 text-center"
        >
            <TextSpan variant="muted" size="sm" font="mono1">
                404 · page not found
            </TextSpan>
            <TextH1 size="display" font="heading1">
                That page isn't here.
            </TextH1>
            <TextP size="lead" className="max-w-[56ch]">
                The link may be old, or the page may have moved.
            </TextP>
        </Main>
    );
}
