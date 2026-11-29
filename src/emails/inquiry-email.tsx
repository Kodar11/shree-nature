import * as React from "react";
import { Heading, Text } from "@react-email/components";
import { EmailLayout, brand } from "./layout";

export interface InquiryEmailProps {
  audience: "customer" | "admin";
  locale: "en" | "mr";
  siteUrl: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  reference: string;
}

const copy = {
  en: {
    title: "We've received your message",
    body: "Thank you for writing to Shree Nature. We'll reply as soon as we can. A copy of your message is below.",
    ref: "Reference",
    footer: "Shree Nature · You are receiving this because you contacted us through our website.",
  },
  mr: {
    title: "तुमचा संदेश आम्हाला मिळाला",
    body: "श्री नेचरला लिहिल्याबद्दल धन्यवाद! आम्ही लवकरात लवकर उत्तर देऊ. तुमच्या संदेशाची प्रत खाली दिली आहे.",
    ref: "संदर्भ",
    footer: "श्री नेचर · तुम्ही आमच्या वेबसाइटवरून संपर्क साधल्यामुळे तुम्हाला हा ईमेल आला आहे.",
  },
};

export function inquirySubject(props: Pick<InquiryEmailProps, "audience" | "locale" | "reference">) {
  return props.audience === "admin"
    ? `New customer inquiry · ${props.reference}`
    : `${copy[props.locale].title} · ${props.reference}`;
}

export default function InquiryEmail(props: InquiryEmailProps) {
  const c = copy[props.audience === "admin" ? "en" : props.locale];
  const title = props.audience === "admin" ? "New customer inquiry" : c.title;
  return (
    <EmailLayout preview={title} siteUrl={props.siteUrl} footer={c.footer}>
      <Heading as="h1" style={{ color: brand.forest, fontSize: 22, margin: "0 0 12px", fontFamily: "Georgia, serif" }}>
        {title}
      </Heading>
      {props.audience === "customer" ? <Text>{c.body}</Text> : <Text>From: {props.name} &lt;{props.email}&gt;</Text>}
      <Text style={{ margin: 0 }}>
        <strong>{c.ref}:</strong> {props.reference}
      </Text>
      {props.subject ? <Text style={{ fontWeight: 700 }}>{props.subject}</Text> : null}
      <Text style={{ whiteSpace: "pre-wrap", backgroundColor: brand.cream, padding: 12, borderRadius: 8 }}>{props.message}</Text>
    </EmailLayout>
  );
}
