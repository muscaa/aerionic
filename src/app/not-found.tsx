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
                The link may be old, or the page may have moved. Your reports and account are unaffected — pick up from one of these.
            </TextP>
            <div className="flex gap-4">
                <Button>
                    Check a property
                </Button>
                <Button>
                    My reports
                </Button>
            </div>
            <TextP variant="muted" size="label" font="mono2" className="max-w-[56ch]">
                Looking for a report? Open it from the link in your email, or request a new link.
            </TextP>
        </Main>
    );
}
