import * as React from "react";
import { Button, Heading, Link, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "./layout";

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
  subtotal?: string;
  delivery?: string;
  total: string;
  placedAt?: string;
  address?: { lines: string[]; phone: string } | null;
  status?: string;
  statusLabel: string;
  courierName?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  refundAmount?: string | null;
  refundReference?: string | null;
  supportEmail: string | null;
  supportPhone?: string | null;
  instagramUrl?: string | null;
  isDemo: boolean;
}

const copy = {
  en: {
    subject: {
      order_received: "We've received your order",
      payment_confirmed: "Your order is confirmed",
      order_processing: "Your kit is being prepared",
      order_dispatched: "Your kit is on its way",
      order_delivered: "Your kit has been delivered",
      order_cancelled: "Your order has been cancelled",
      refund_recorded: "Refund update for your order",
    },
    icon: { order_received: "✓", payment_confirmed: "✓", order_processing: "❀", order_dispatched: "➜", order_delivered: "✓", order_cancelled: "✕", refund_recorded: "₹" },
    intro: {
      order_received: "Thank you for your order. We will confirm it as soon as your payment is verified.",
      payment_confirmed: "Thank you! Your payment has been received and your Nakshatra Tree Kit order is confirmed. Here are your order details — keep this email for reference.",
      order_processing: "Good news — your sapling is being selected and your kit is being packed with care.",
      order_dispatched: "Your kit has left us and is on its way to you. You can follow it with the tracking details below.",
      order_delivered: "Your kit has been delivered. We hope your tree settles in happily — the care guide in the box will help you in the first weeks.",
      order_cancelled: "Your order has been cancelled. If a payment was made, any refund will be confirmed to you separately.",
      refund_recorded: "A refund has been recorded for your order. The details are below.",
    },
    hello: "Namaste",
    orderNumber: "Order number",
    orderDate: "Order date",
    amountPaid: "Amount paid",
    status: "Status",
    steps: ["Confirmed", "Packing", "Dispatched", "Delivered"],
    yourOrder: "Your order",
    for: "For",
    qty: "Qty",
    kit: "Complete Nakshatra Tree Kit",
    subtotal: "Subtotal",
    delivery: "Delivery",
    total: "Total",
    deliveringTo: "Delivering to",
    shipment: "Shipment details",
    courier: "Courier",
    tracking: "Tracking number",
    track: "Track your parcel",
    refund: "Refund amount",
    refundRef: "Refund reference",
    refundNote: "Banks usually take a few working days to show the refund in your account.",
    view: "View order status",
    nextTitle: "What happens next",
    next: [
      "We choose a healthy sapling of your tree and pack your complete kit.",
      "When it ships, we'll email you the courier and tracking number.",
      "Your kit includes a care guide to help your tree settle in.",
    ],
    helpTitle: "Need help with your order?",
    helpText: "Just reply to this email, or reach us here. Please mention your order number.",
    call: "Call",
    email: "Email",
    instagram: "Instagram",
    demo: "Demo store — test payment only. This order will not be shipped.",
    footer: "You are receiving this email because an order was placed on Shree Nature with this address.",
  },
  mr: {
    subject: {
      order_received: "तुमची ऑर्डर मिळाली",
      payment_confirmed: "तुमची ऑर्डर निश्चित झाली",
      order_processing: "तुमचे किट तयार होत आहे",
      order_dispatched: "तुमचे किट रवाना झाले",
      order_delivered: "तुमचे किट पोहोचले",
      order_cancelled: "तुमची ऑर्डर रद्द झाली",
      refund_recorded: "तुमच्या ऑर्डरच्या परताव्याबद्दल",
    },
    icon: { order_received: "✓", payment_confirmed: "✓", order_processing: "❀", order_dispatched: "➜", order_delivered: "✓", order_cancelled: "✕", refund_recorded: "₹" },
    intro: {
      order_received: "ऑर्डर दिल्याबद्दल मनापासून धन्यवाद! पेमेंटची खात्री होताच आम्ही तुमची ऑर्डर निश्चित करू.",
      payment_confirmed: "धन्यवाद! तुमचे पेमेंट मिळाले असून तुमची नक्षत्र वृक्ष किटची ऑर्डर निश्चित झाली आहे. ऑर्डरची संपूर्ण माहिती खाली दिली आहे — हा ईमेल जपून ठेवा.",
      order_processing: "तुमच्यासाठी रोप निवडले जात आहे आणि किट काळजीपूर्वक पॅक केले जात आहे.",
      order_dispatched: "तुमचे किट तुमच्याकडे येण्यासाठी रवाना झाले आहे. खालील ट्रॅकिंग माहितीने तुम्ही ते पाहू शकता.",
      order_delivered: "तुमचे किट पोहोचले आहे. तुमचा वृक्ष छान रुजो आणि बहरो! पहिल्या काही आठवड्यांत बॉक्समधली मार्गदर्शिका तुमच्या सोबत असेल.",
      order_cancelled: "तुमची ऑर्डर रद्द झाली आहे. तुम्ही पेमेंट केले असेल, तर परताव्याची माहिती तुम्हाला वेगळ्याने कळवली जाईल.",
      refund_recorded: "तुमच्या ऑर्डरसाठी परतावा नोंदवला आहे. माहिती खाली दिली आहे.",
    },
    hello: "नमस्कार",
    orderNumber: "ऑर्डर क्रमांक",
    orderDate: "ऑर्डरची तारीख",
    amountPaid: "भरलेली रक्कम",
    status: "स्थिती",
    steps: ["निश्चित", "पॅकिंग", "रवाना", "पोहोचले"],
    yourOrder: "तुमची ऑर्डर",
    for: "यांच्यासाठी",
    qty: "संख्या",
    kit: "संपूर्ण नक्षत्र वृक्ष किट",
    subtotal: "उप-एकूण",
    delivery: "डिलिव्हरी",
    total: "एकूण",
    deliveringTo: "डिलिव्हरीचा पत्ता",
    shipment: "पार्सलची माहिती",
    courier: "कुरिअर",
    tracking: "ट्रॅकिंग क्रमांक",
    track: "पार्सल कुठे आहे ते पाहा",
    refund: "परताव्याची रक्कम",
    refundRef: "परतावा संदर्भ",
    refundNote: "परतावा तुमच्या खात्यात दिसायला बँकेला साधारण काही कामकाजाचे दिवस लागतात.",
    view: "ऑर्डरची स्थिती पाहा",
    nextTitle: "पुढे काय होईल",
    next: [
      "आम्ही तुमच्या वृक्षाचे निरोगी रोप निवडून संपूर्ण किट पॅक करू.",
      "किट रवाना होताच कुरिअर आणि ट्रॅकिंग क्रमांक ईमेलने कळवू.",
      "वृक्ष छान रुजावा म्हणून किटमध्ये निगा-मार्गदर्शिका असेल.",
    ],
    helpTitle: "ऑर्डरबद्दल मदत हवी आहे?",
    helpText: "या ईमेलला उत्तर द्या किंवा खालीलपैकी कुठेही संपर्क साधा. कृपया तुमचा ऑर्डर क्रमांक सांगा.",
    call: "फोन",
    email: "ईमेल",
    instagram: "इन्स्टाग्राम",
    demo: "हे डेमो स्टोअर आहे — फक्त चाचणी पेमेंट. ही ऑर्डर पाठवली जाणार नाही.",
    footer: "श्री नेचरवर या ईमेल पत्त्याने ऑर्डर दिली गेल्यामुळे तुम्हाला हा ईमेल आला आहे.",
  },
} as const;

export function orderEmailSubject(template: OrderEmailTemplate, locale: "en" | "mr", orderNumber: string, isDemo: boolean) {
  return `${isDemo ? "[TEST] " : ""}${copy[locale].subject[template]} · ${orderNumber}`;
}

const STEP_OF: Partial<Record<OrderEmailTemplate, number>> = {
  payment_confirmed: 0,
  order_processing: 1,
  order_dispatched: 2,
  order_delivered: 3,
};

const label: React.CSSProperties = { margin: 0, fontSize: 12, color: brand.muted, textTransform: "uppercase", letterSpacing: "0.06em" };
const value: React.CSSProperties = { margin: "2px 0 0", fontSize: 15, fontWeight: 600, color: brand.charcoal };
const h2: React.CSSProperties = { margin: "0 0 10px", fontFamily: fonts.serif, fontSize: 18, fontWeight: 400, color: brand.forest };
const cell: React.CSSProperties = { padding: "12px 0", borderBottom: `1px solid ${brand.line}`, verticalAlign: "top" };

function Progress({ step, labels }: { step: number; labels: readonly string[] }) {
  return (
    <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%", margin: "4px 0 24px" }}>
      <tbody>
        <tr>
          {labels.map((l, i) => (
            <td key={l} style={{ width: "25%", padding: "0 3px" }}>
              <div style={{ height: 6, borderRadius: 3, backgroundColor: i <= step ? brand.forest : brand.creamDeep }} />
              <p style={{ margin: "6px 0 0", fontSize: 12, fontWeight: i === step ? 700 : 400, color: i <= step ? brand.forest : brand.muted }}>
                {i < step ? "✓ " : ""}{l}
              </p>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

export default function OrderEmail(props: OrderEmailProps) {
  const c = copy[props.locale];
  const t = props.template;
  const step = STEP_OF[t];
  const negative = t === "order_cancelled" || t === "refund_recorded";
  const paid = t !== "order_received" && t !== "order_cancelled";

  const contact = (
    <Section style={{ backgroundColor: brand.forestSoft, borderRadius: 16, padding: "22px 28px", marginTop: 16 }}>
      <Text style={{ ...h2, margin: "0 0 4px" }}>{c.helpTitle}</Text>
      <Text style={{ margin: "0 0 12px", fontSize: 14, color: brand.charcoal }}>{c.helpText}</Text>
      <table role="presentation" cellPadding={0} cellSpacing={0} style={{ fontSize: 14 }}>
        <tbody>
          {props.supportPhone ? (
            <tr>
              <td style={{ padding: "3px 14px 3px 0", color: brand.muted }}>{c.call}</td>
              <td><Link href={`tel:${props.supportPhone.replace(/\s/g, "")}`} style={{ color: brand.forest, fontWeight: 600 }}>{props.supportPhone}</Link></td>
            </tr>
          ) : null}
          {props.supportEmail ? (
            <tr>
              <td style={{ padding: "3px 14px 3px 0", color: brand.muted }}>{c.email}</td>
              <td><Link href={`mailto:${props.supportEmail}?subject=${encodeURIComponent(props.orderNumber)}`} style={{ color: brand.forest, fontWeight: 600 }}>{props.supportEmail}</Link></td>
            </tr>
          ) : null}
          {props.instagramUrl ? (
            <tr>
              <td style={{ padding: "3px 14px 3px 0", color: brand.muted }}>{c.instagram}</td>
              <td><Link href={props.instagramUrl} style={{ color: brand.forest, fontWeight: 600 }}>@shreenatureofficial</Link></td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </Section>
  );

  return (
    <EmailLayout
      preview={`${c.subject[t]} · ${props.orderNumber} · ${props.total}`}
      siteUrl={props.siteUrl}
      footer={c.footer}
      demoNotice={props.isDemo ? c.demo : undefined}
      after={contact}
    >
      {/* Headline */}
      <table role="presentation" cellPadding={0} cellSpacing={0} style={{ margin: "0 auto 8px" }}>
        <tbody>
          <tr>
            <td
              style={{
                width: 56, height: 56, borderRadius: 28, textAlign: "center", verticalAlign: "middle", fontSize: 26, fontWeight: 700,
                backgroundColor: negative ? brand.goldSoft : brand.forestSoft, color: negative ? "#7D6A3E" : brand.forest,
              }}
            >
              {c.icon[t]}
            </td>
          </tr>
        </tbody>
      </table>
      <Heading as="h1" style={{ margin: "8px 0 4px", textAlign: "center", fontFamily: fonts.serif, fontSize: 26, fontWeight: 400, color: brand.forest }}>
        {c.subject[t]}
      </Heading>
      <Text style={{ margin: "0 0 20px", textAlign: "center", fontSize: 14, color: brand.muted }}>{props.orderNumber}</Text>

      <Text style={{ margin: "0 0 8px" }}>{c.hello} {props.customerName},</Text>
      <Text style={{ margin: "0 0 22px" }}>{c.intro[t]}</Text>

      {step !== undefined ? <Progress step={step} labels={c.steps} /> : null}

      {/* Key facts */}
      <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%", backgroundColor: brand.cream, borderRadius: 12, marginBottom: 24 }}>
        <tbody>
          <tr>
            <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
              <p style={label}>{c.orderNumber}</p>
              <p style={value}>{props.orderNumber}</p>
            </td>
            {props.placedAt ? (
              <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
                <p style={label}>{c.orderDate}</p>
                <p style={value}>{props.placedAt}</p>
              </td>
            ) : null}
            <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
              <p style={label}>{paid ? c.amountPaid : c.status}</p>
              <p style={value}>{paid ? props.total : props.statusLabel}</p>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Shipment */}
      {t === "order_dispatched" && (props.courierName || props.trackingNumber) ? (
        <Section style={{ border: `1px solid ${brand.sage}`, borderRadius: 12, padding: "16px 18px", marginBottom: 24 }}>
          <Text style={h2}>{c.shipment}</Text>
          {props.courierName ? <Text style={{ margin: 0 }}>{c.courier}: <strong>{props.courierName}</strong></Text> : null}
          {props.trackingNumber ? <Text style={{ margin: 0 }}>{c.tracking}: <strong style={{ fontFamily: "monospace" }}>{props.trackingNumber}</strong></Text> : null}
          {props.trackingUrl ? (
            <Button href={props.trackingUrl} style={{ marginTop: 12, backgroundColor: brand.gold, color: brand.forest, padding: "10px 18px", borderRadius: 999, fontWeight: 700, fontSize: 14 }}>
              {c.track} →
            </Button>
          ) : null}
        </Section>
      ) : null}

      {/* Refund */}
      {t === "refund_recorded" && props.refundAmount ? (
        <Section style={{ backgroundColor: brand.goldSoft, borderRadius: 12, padding: "16px 18px", marginBottom: 24 }}>
          <Text style={{ margin: 0 }}>{c.refund}: <strong>{props.refundAmount}</strong></Text>
          {props.refundReference ? <Text style={{ margin: 0, fontSize: 14 }}>{c.refundRef}: {props.refundReference}</Text> : null}
          <Text style={{ margin: "6px 0 0", fontSize: 13, color: brand.muted }}>{c.refundNote}</Text>
        </Section>
      ) : null}

      {/* Items */}
      <Text style={h2}>{c.yourOrder}</Text>
      <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%", borderTop: `1px solid ${brand.line}` }}>
        <tbody>
          {props.items.map((item, i) => (
            <tr key={i}>
              <td style={cell}>
                <p style={{ margin: 0, fontWeight: 600, color: brand.charcoal }}>{item.treeName}</p>
                <p style={{ margin: "2px 0 0", fontSize: 13, color: brand.muted }}>
                  {item.nakshatraName} · {c.kit}
                </p>
                {item.recipientName ? <p style={{ margin: "2px 0 0", fontSize: 13 }}>{c.for}: <strong>{item.recipientName}</strong></p> : null}
              </td>
              <td style={{ ...cell, width: 60, textAlign: "center", fontSize: 14, color: brand.muted }}>× {item.quantity}</td>
              <td style={{ ...cell, width: 90, textAlign: "right", fontWeight: 600 }}>{item.lineTotal}</td>
            </tr>
          ))}
          {props.subtotal ? (
            <tr>
              <td colSpan={2} style={{ padding: "10px 0 0", fontSize: 14, color: brand.muted }}>{c.subtotal}</td>
              <td style={{ padding: "10px 0 0", fontSize: 14, textAlign: "right" }}>{props.subtotal}</td>
            </tr>
          ) : null}
          {props.delivery ? (
            <tr>
              <td colSpan={2} style={{ padding: "4px 0 0", fontSize: 14, color: brand.muted }}>{c.delivery}</td>
              <td style={{ padding: "4px 0 0", fontSize: 14, textAlign: "right" }}>{props.delivery}</td>
            </tr>
          ) : null}
          <tr>
            <td colSpan={2} style={{ padding: "10px 0 0", fontSize: 16, fontWeight: 700, color: brand.forest }}>{c.total}</td>
            <td style={{ padding: "10px 0 0", fontSize: 16, fontWeight: 700, color: brand.forest, textAlign: "right" }}>{props.total}</td>
          </tr>
        </tbody>
      </table>

      {/* Address */}
      {props.address ? (
        <Section style={{ marginTop: 26 }}>
          <Text style={h2}>{c.deliveringTo}</Text>
          <Text style={{ margin: 0, fontWeight: 600 }}>{props.customerName}</Text>
          {props.address.lines.map((l, i) => <Text key={i} style={{ margin: 0 }}>{l}</Text>)}
          <Text style={{ margin: "4px 0 0", color: brand.muted, fontSize: 14 }}>{props.address.phone}</Text>
        </Section>
      ) : null}

      {/* What next */}
      {t === "payment_confirmed" ? (
        <Section style={{ marginTop: 26 }}>
          <Text style={h2}>{c.nextTitle}</Text>
          <table role="presentation" cellPadding={0} cellSpacing={0}>
            <tbody>
              {c.next.map((n, i) => (
                <tr key={i}>
                  <td style={{ width: 30, verticalAlign: "top", paddingTop: 2 }}>
                    <div style={{ width: 22, height: 22, lineHeight: "22px", borderRadius: 11, backgroundColor: brand.forest, color: brand.cream, fontSize: 12, fontWeight: 700, textAlign: "center" }}>{i + 1}</div>
                  </td>
                  <td style={{ padding: "0 0 10px", fontSize: 14 }}>{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      ) : null}

      <Section style={{ textAlign: "center", marginTop: 26 }}>
        <Button href={props.statusUrl} style={{ backgroundColor: brand.forest, color: brand.cream, padding: "14px 28px", borderRadius: 999, fontWeight: 700, fontSize: 15 }}>
          {c.view}
        </Button>
      </Section>
    </EmailLayout>
  );
}
