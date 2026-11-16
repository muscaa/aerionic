/**
 * What every email looks like, close to the site's dark theme: the wordmark, a card with the message, a footer. Emails
 * can't use the site's CSS, so the colors are written out here, taken from `theme.css`; most email clients ignore web
 * fonts, so the system's are used.
 */
import { Body, Button, Column, Container, Head, Heading, Html, Link, Preview, Row, Section, Text } from "@react-email/components";
import { envPublic } from "@shared/env";

const colors = {
    /** --blue, the primary */
    primary: "#2F7DF6",
    /** --void, the pages' background */
    background: "#050A12",
    /** --deep, cards */
    card: "#070D18",
    /** --panel, the code's box */
    panel: "#0B1322",
    /** --ink */
    foreground: "#EAF0FA",
    /** --grey */
    muted: "#8494AC",
    /** --hair, flattened onto the card for clients without rgba borders */
    border: "#1A2436",
};

const font = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const mono = "Menlo, Consolas, 'Courier New', monospace";

export function EmailLayout(props: { preview: string; children: React.ReactNode }) {
    const home = envPublic.NEXT_PUBLIC_URL;

    return (
        <Html lang="en-GB">
            <Head />
            <Preview>{props.preview}</Preview>
            <Body style={{ margin: 0, padding: "32px 12px", backgroundColor: colors.background, fontFamily: font, color: colors.foreground }}>
                <Container style={{ maxWidth: "520px", margin: "0 auto" }}>
                    <Section style={{ padding: "0 4px 24px" }}>
                        {/* the site's wordmark, as text: it reads even with images blocked */}
                        <Link href={home} style={{ fontSize: "20px", fontWeight: 600, letterSpacing: "0.13em", color: colors.foreground, textDecoration: "none" }}>
                            <span style={{ color: colors.primary }}>Λ</span>ERIONIC
                        </Link>
                    </Section>
                    <Section style={{ padding: "32px", backgroundColor: colors.card, border: `1px solid ${colors.border}` }}>
                        {props.children}
                    </Section>
                    <Text style={{ margin: "24px 4px 0", fontSize: "12px", lineHeight: "18px", color: colors.muted }}>
                        Sent by Aerionic about your account.
                        <br />
                        <Link href={home} style={{ color: colors.muted, textDecoration: "underline" }}>{new URL(home).host}</Link>
                    </Text>
                </Container>
            </Body>
        </Html>
    );
}

export function EmailHeading(props: { children: React.ReactNode }) {
    return (
        <Heading as="h1" style={{ margin: "0 0 12px", fontSize: "22px", lineHeight: "28px", fontWeight: 600, color: colors.foreground }}>
            {props.children}
        </Heading>
    );
}

export function EmailText(props: { children: React.ReactNode; muted?: boolean }) {
    return (
        <Text style={{ margin: "0 0 16px", fontSize: props.muted ? "13px" : "15px", lineHeight: props.muted ? "20px" : "24px", color: props.muted ? colors.muted : colors.foreground }}>
            {props.children}
        </Text>
    );
}

/** The site's primary button, and the link written out under it for clients that block buttons. */
export function EmailButton(props: { href: string; children: React.ReactNode }) {
    return (
        <>
            <Section style={{ margin: "8px 0 24px" }}>
                <Button
                    href={props.href}
                    style={{ display: "inline-block", padding: "12px 24px", backgroundColor: colors.primary, color: "#ffffff", fontSize: "15px", fontWeight: 600, textDecoration: "none" }}
                >
                    {props.children}
                </Button>
            </Section>
            <EmailText muted>
                If the button doesn&apos;t work, open this link:
                <br />
                <Link href={props.href} style={{ color: colors.primary, wordBreak: "break-all" }}>{props.href}</Link>
            </EmailText>
        </>
    );
}

/** A code to type in, big and spaced so it reads at a glance. */
export function EmailCode(props: { code: string }) {
    return (
        <Text style={{ margin: "8px 0 24px", padding: "16px", backgroundColor: colors.panel, textAlign: "center", fontSize: "30px", fontWeight: 600, letterSpacing: "0.3em", fontFamily: mono, color: colors.foreground }}>
            {props.code}
        </Text>
    );
}

/** What a form was sent with, a row per answer; unanswered ones are left out. */
export function EmailFields(props: { fields: [label: string, value: string | undefined][] }) {
    return (
        <Section style={{ margin: "8px 0 16px", borderTop: `1px solid ${colors.border}` }}>
            {props.fields
                .filter(([, value]) => value?.trim())
                .map(([label, value]) => (
                    <Row key={label} style={{ borderBottom: `1px solid ${colors.border}` }}>
                        <Column style={{ width: "34%", padding: "10px 12px 10px 0", verticalAlign: "top", fontSize: "13px", lineHeight: "20px", color: colors.muted }}>
                            {label}
                        </Column>
                        <Column style={{ padding: "10px 0", verticalAlign: "top", fontSize: "14px", lineHeight: "20px", color: colors.foreground, whiteSpace: "pre-wrap" }}>
                            {value}
                        </Column>
                    </Row>
                ))}
        </Section>
    );
}
