import * as React from "react";
import { Body, Container, Head, Hr, Html, Img, Preview, Section, Text } from "@react-email/components";

export const brand = {
  forest: "#173D2D",
  cream: "#F5F2E8",
  sage: "#A6B79A",
  gold: "#B9A16B",
  charcoal: "#29352D",
};

export function EmailLayout(props: {
  preview: string;
  siteUrl: string;
  footer: string;
  demoNotice?: string;
  children: React.ReactNode;
}) {
  return (
    <Html>
      <Head />
      <Preview>{props.preview}</Preview>
      <Body style={{ backgroundColor: brand.cream, fontFamily: "Georgia, 'Noto Serif Devanagari', serif", margin: 0, padding: "24px 0" }}>
        <Container style={{ maxWidth: 560, margin: "0 auto", backgroundColor: "#ffffff", borderRadius: 12, overflow: "hidden", border: `1px solid ${brand.sage}` }}>
          <Section style={{ backgroundColor: brand.forest, padding: "24px", textAlign: "center" }}>
            <Img src={`${props.siteUrl}/brand/logo-192.png`} width="88" height="88" alt="Shree Nature" style={{ margin: "0 auto" }} />
          </Section>
          {props.demoNotice ? (
            <Section style={{ backgroundColor: "#FBF3DC", padding: "10px 24px" }}>
              <Text style={{ margin: 0, fontSize: 13, color: brand.charcoal }}>{props.demoNotice}</Text>
            </Section>
          ) : null}
          <Section style={{ padding: "24px", color: brand.charcoal, fontFamily: "Arial, 'Noto Sans Devanagari', sans-serif", fontSize: 15, lineHeight: "24px" }}>
            {props.children}
          </Section>
          <Hr style={{ borderColor: brand.sage, margin: 0 }} />
          <Section style={{ padding: "16px 24px" }}>
            <Text style={{ margin: 0, fontSize: 12, color: "#5d6b60", fontFamily: "Arial, sans-serif" }}>{props.footer}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
