import * as React from "react";
import { Body, Container, Head, Html, Img, Link, Preview, Section, Text } from "@react-email/components";

export const brand = {
  forest: "#173D2D",
  forestSoft: "#E8EEE4",
  cream: "#F5F2E8",
  creamDeep: "#EBE5D3",
  sage: "#A6B79A",
  gold: "#B9A16B",
  goldSoft: "#F6EFDC",
  charcoal: "#29352D",
  muted: "#5B6B5F",
  line: "#E4DFCF",
};

export const fonts = {
  serif: "Georgia, 'Times New Roman', 'Noto Serif Devanagari', serif",
  sans: "'Segoe UI', Roboto, Helvetica, Arial, 'Noto Sans Devanagari', sans-serif",
};

/**
 * Shared shell for every transactional email: brand header, optional demo
 * strip, white card, footer. Inline styles + tables only (email-client safe).
 */
export function EmailLayout(props: {
  preview: string;
  siteUrl: string;
  footer: string;
  demoNotice?: string;
  children: React.ReactNode;
  /** Optional block rendered under the card (e.g. contact details). */
  after?: React.ReactNode;
}) {
  return (
    <Html>
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{props.preview}</Preview>
      <Body style={{ backgroundColor: brand.cream, fontFamily: fonts.sans, margin: 0, padding: "28px 12px" }}>
        <Container style={{ maxWidth: 600, margin: "0 auto" }}>
          <Section style={{ backgroundColor: brand.forest, borderRadius: "16px 16px 0 0", padding: "22px 28px" }}>
            <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%" }}>
              <tbody>
                <tr>
                  <td style={{ width: 52, verticalAlign: "middle" }}>
                    <Img src={`${props.siteUrl}/brand/logo-192.png`} width="44" height="44" alt="" style={{ borderRadius: 22, display: "block" }} />
                  </td>
                  <td style={{ verticalAlign: "middle" }}>
                    <Link href={props.siteUrl} style={{ color: brand.cream, fontFamily: fonts.serif, fontSize: 22, textDecoration: "none" }}>
                      Shree Nature
                    </Link>
                    <Text style={{ margin: 0, color: brand.sage, fontSize: 12, letterSpacing: "0.08em" }}>NAKSHATRA TREES · आराध्यवृक्ष</Text>
                  </td>
                </tr>
              </tbody>
            </table>
          </Section>

          {props.demoNotice ? (
            <Section style={{ backgroundColor: brand.goldSoft, padding: "10px 28px", borderLeft: `1px solid ${brand.line}`, borderRight: `1px solid ${brand.line}` }}>
              <Text style={{ margin: 0, fontSize: 13, lineHeight: "19px", color: "#6E5B2E" }}>{props.demoNotice}</Text>
            </Section>
          ) : null}

          <Section
            style={{
              backgroundColor: "#ffffff",
              padding: "32px 28px",
              color: brand.charcoal,
              fontSize: 15,
              lineHeight: "24px",
              border: `1px solid ${brand.line}`,
              borderTop: "none",
              borderRadius: "0 0 16px 16px",
            }}
          >
            {props.children}
          </Section>

          {props.after}

          <Section style={{ padding: "20px 8px 0", textAlign: "center" }}>
            <Text style={{ margin: 0, fontSize: 12, lineHeight: "18px", color: brand.muted }}>{props.footer}</Text>
            <Text style={{ margin: "6px 0 0", fontSize: 12, color: brand.muted }}>
              <Link href={props.siteUrl} style={{ color: brand.forest }}>{props.siteUrl.replace(/^https?:\/\//, "")}</Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
