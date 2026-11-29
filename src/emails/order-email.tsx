import * as React from "react";
import { Button, Column, Heading, Row, Section, Text } from "@react-email/components";
import { EmailLayout, brand } from "./layout";

export const ORDER_EMAIL_TEMPLATES = [
  "order_received",
  "payment_confirmed",
  "order_processing",
  "order_dispatched",
  "order_delivered",
  "order_cancelled",
  "refund_recorded",
] as const;
export type OrderEmailTemplate = (typeof ORDER_EMAIL_TEMPLATES)[number];

export interface OrderEmailProps {
  template: OrderEmailTemplate;
  locale: "en" | "mr";
  siteUrl: string;
  orderNumber: string;
  statusUrl: string;
  customerName: string;
  items: { treeName: string; nakshatraName: string; recipientName: string | null; quantity: number; lineTotal: string }[];
  total: string;
  statusLabel: string;
  courierName?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  refundAmount?: string | null;
  refundReference?: string | null;
  supportEmail: string | null;
  isDemo: boolean;
}

const copy = {
  en: {
    subject: {
      order_received: "We've received your order",
      payment_confirmed: "Payment confirmed",
      order_processing: "Your order is being prepared",
      order_dispatched: "Your order is on its way",
      order_delivered: "Your order has been delivered",
      order_cancelled: "Your order has been cancelled",
      refund_recorded: "Refund update for your order",
    },
    intro: {
      order_received: "Thank you for your order. We will confirm it as soon as your payment is verified.",
      payment_confirmed: "Your payment has been verified and your order is confirmed. We'll let you know when it is being prepared.",
      order_processing: "Your trees are being selected and your kit is being packed with care.",
      order_dispatched: "Your kit has been dispatched.",
      order_delivered: "Your kit has been delivered. We hope your tree settles in happily — the care guide in the box will help in the first weeks.",
      order_cancelled: "Your order has been cancelled. If a payment was made, any refund will be confirmed separately.",
      refund_recorded: "A refund has been recorded for your order.",
    },
    hello: "Hello",
    order: "Order",
    status: "Status",
    tree: "Tree",
    for: "for",
    qty: "Qty",
    total: "Total",
    courier: "Courier",
    tracking: "Tracking number",
    track: "Track shipment",
    refund: "Refund amount",
    refundRef: "Reference",
    view: "View order status",
    support: "Questions? Reply to this email",
    supportAt: "or write to",
    demo: "Demo store — sample products and test payments. No real purchase will be fulfilled.",
    footer: "Shree Nature · You are receiving this email because an order was placed with this address.",
  },
  mr: {
    subject: {
      order_received: "तुमची ऑर्डर मिळाली",
      payment_confirmed: "तुमचे पेमेंट मिळाले",
      order_processing: "तुमचे किट तयार होत आहे",
      order_dispatched: "तुमचे किट रवाना झाले",
      order_delivered: "तुमचे किट पोहोचले",
      order_cancelled: "तुमची ऑर्डर रद्द झाली",
      refund_recorded: "तुमच्या ऑर्डरच्या परताव्याबद्दल",
    },
    intro: {
      order_received: "ऑर्डर दिल्याबद्दल मनापासून धन्यवाद! पेमेंटची खात्री होताच आम्ही तुमची ऑर्डर निश्चित करू.",
      payment_confirmed: "तुमचे पेमेंट मिळाले असून ऑर्डर निश्चित झाली आहे. किटची तयारी सुरू होताच आम्ही तुम्हाला कळवू.",
      order_processing: "तुमच्यासाठी रोप निवडले जात आहे आणि किट काळजीपूर्वक पॅक केले जात आहे.",
      order_dispatched: "तुमचे किट तुमच्याकडे येण्यासाठी रवाना झाले आहे.",
      order_delivered: "तुमचे किट पोहोचले आहे. तुमचा वृक्ष छान रुजो आणि बहरो! पहिल्या काही आठवड्यांत बॉक्समधली मार्गदर्शिका तुमच्या सोबत असेल.",
      order_cancelled: "तुमची ऑर्डर रद्द झाली आहे. तुम्ही पेमेंट केले असेल, तर परताव्याची माहिती तुम्हाला वेगळ्याने कळवली जाईल.",
      refund_recorded: "तुमच्या ऑर्डरसाठी परतावा नोंदवला आहे.",
    },
    hello: "नमस्कार",
    order: "ऑर्डर",
    status: "स्थिती",
    tree: "वृक्ष",
    for: "यांच्यासाठी",
    qty: "संख्या",
    total: "एकूण",
    courier: "कुरिअर",
    tracking: "ट्रॅकिंग क्रमांक",
    track: "पार्सल कुठे आहे ते पाहा",
    refund: "परताव्याची रक्कम",
    refundRef: "संदर्भ",
    view: "ऑर्डरची स्थिती पाहा",
    support: "काही प्रश्न असल्यास या ईमेलला उत्तर द्या",
    supportAt: "किंवा येथे लिहा:",
    demo: "हे डेमो स्टोअर आहे — उत्पादने नमुना म्हणून आणि पेमेंट फक्त चाचणीसाठी. कोणतीही खरी ऑर्डर पूर्ण केली जाणार नाही.",
    footer: "श्री नेचर · या ईमेल पत्त्याने ऑर्डर दिली गेल्यामुळे तुम्हाला हा ईमेल आला आहे.",
  },
} as const;

export function orderEmailSubject(template: OrderEmailTemplate, locale: "en" | "mr", orderNumber: string, isDemo: boolean) {
  return `${isDemo ? "[DEMO] " : ""}${copy[locale].subject[template]} · ${orderNumber}`;
}

export default function OrderEmail(props: OrderEmailProps) {
  const c = copy[props.locale];
  return (
    <EmailLayout
      preview={`${c.subject[props.template]} · ${props.orderNumber}`}
      siteUrl={props.siteUrl}
      footer={c.footer}
      demoNotice={props.isDemo ? c.demo : undefined}
    >
      <Heading as="h1" style={{ color: brand.forest, fontSize: 22, margin: "0 0 12px", fontFamily: "Georgia, serif" }}>
        {c.subject[props.template]}
      </Heading>
      <Text>
        {c.hello} {props.customerName},
      </Text>
      <Text>{c.intro[props.template]}</Text>

      <Section style={{ backgroundColor: brand.cream, borderRadius: 8, padding: "12px 16px", margin: "16px 0" }}>
        <Text style={{ margin: 0 }}>
          <strong>{c.order}:</strong> {props.orderNumber} · <strong>{c.status}:</strong> {props.statusLabel}
        </Text>
      </Section>

      {props.items.map((item, i) => (
        <Row key={i} style={{ borderBottom: `1px solid ${brand.cream}`, padding: "8px 0" }}>
          <Column>
            <Text style={{ margin: 0 }}>
              <strong>{item.treeName}</strong> — {item.nakshatraName}
              {item.recipientName ? ` · ${c.for}: ${item.recipientName}` : ""}
            </Text>
            <Text style={{ margin: 0, fontSize: 13, color: "#5d6b60" }}>
              {c.qty}: {item.quantity}
            </Text>
          </Column>
          <Column align="right">
            <Text style={{ margin: 0 }}>{item.lineTotal}</Text>
          </Column>
        </Row>
      ))}
      <Text style={{ textAlign: "right", fontWeight: 700 }}>
        {c.total}: {props.total}
      </Text>

      {props.template === "order_dispatched" && (props.courierName || props.trackingNumber) ? (
        <Section style={{ margin: "8px 0 16px" }}>
          {props.courierName ? <Text style={{ margin: 0 }}>{c.courier}: {props.courierName}</Text> : null}
          {props.trackingNumber ? <Text style={{ margin: 0 }}>{c.tracking}: {props.trackingNumber}</Text> : null}
          {props.trackingUrl ? (
            <Button href={props.trackingUrl} style={{ color: brand.forest, textDecoration: "underline", marginTop: 8 }}>
              {c.track}
            </Button>
          ) : null}
        </Section>
      ) : null}

      {props.template === "refund_recorded" && props.refundAmount ? (
        <Text>
          {c.refund}: {props.refundAmount}
          {props.refundReference ? ` · ${c.refundRef}: ${props.refundReference}` : ""}
        </Text>
      ) : null}

      <Button
        href={props.statusUrl}
        style={{ backgroundColor: brand.forest, color: "#ffffff", padding: "12px 20px", borderRadius: 8, fontWeight: 600, display: "inline-block", marginTop: 8 }}
      >
        {c.view}
      </Button>

      <Text style={{ fontSize: 13, color: "#5d6b60", marginTop: 24 }}>
        {c.support}
        {props.supportEmail ? ` ${c.supportAt} ${props.supportEmail}` : ""}.
      </Text>
    </EmailLayout>
  );
}
