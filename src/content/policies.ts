/**
 * DRAFT policy text — prepared during development, NOT legal advice, and not
 * a claim of formal compliance. Must be reviewed with the owner (and ideally
 * a lawyer) before live launch. `{{OWNER:…}}` tokens render as visible
 * placeholders until the matching value is configured.
 *
 * Structure follows what Razorpay's website review typically looks for
 * (contact, terms, privacy, refund/cancellation, shipping) and the Indian
 * Consumer Protection (E-Commerce) Rules, 2020 and DPDP Act, 2023 themes
 * (seller identity, grievance contact, data use and retention).
 */
export type PolicySlug = "terms" | "privacy" | "cancellation-refund" | "shipping-delivery";

export interface Policy {
  slug: PolicySlug;
  title: { en: string; mr: string };
  description: { en: string; mr: string };
  sections: { heading: { en: string; mr: string }; body: { en: string[]; mr: string[] } }[];
}

const contactSection = {
  heading: { en: "Contact and grievances", mr: "संपर्क व तक्रार निवारण" },
  body: {
    en: [
      "Seller: {{OWNER:legalName}}, {{OWNER:address}}. GSTIN: {{OWNER:gstin}}.",
      "Customer support: {{OWNER:supportEmail}} · {{OWNER:supportPhone}}.",
      "Grievance officer: {{OWNER:grievanceOfficer}} ({{OWNER:grievanceEmail}}). We acknowledge complaints within 48 hours and aim to resolve them within one month.",
    ],
    mr: [
      "विक्रेता: {{OWNER:legalName}}, {{OWNER:address}}. GSTIN: {{OWNER:gstin}}.",
      "ग्राहक मदत: {{OWNER:supportEmail}} · {{OWNER:supportPhone}}.",
      "तक्रार निवारण अधिकारी: {{OWNER:grievanceOfficer}} ({{OWNER:grievanceEmail}}). तक्रार मिळाल्याची पोच ४८ तासांत दिली जाते, आणि एका महिन्याच्या आत तक्रार सोडवण्याचा आमचा प्रयत्न असतो.",
    ],
  },
};

export const policies: Policy[] = [
  {
    slug: "terms",
    title: { en: "Terms & Conditions", mr: "अटी व शर्ती" },
    description: { en: "The terms that apply when you use the Shree Nature website and order from us.", mr: "श्री नेचरची वेबसाइट वापरताना आणि आमच्याकडे ऑर्डर देताना लागू होणाऱ्या अटी." },
    sections: [
      {
        heading: { en: "About these terms", mr: "या अटींविषयी" },
        body: {
          en: ["By using this website or placing an order you agree to these terms. Please also read our Privacy Policy, Cancellation & Refund Policy and Shipping & Delivery Policy, which form part of these terms."],
          mr: ["ही वेबसाइट वापरून किंवा ऑर्डर देऊन तुम्ही या अटी मान्य करता. आमचे गोपनीयता धोरण, रद्दीकरण व परतावा धोरण आणि शिपिंग व डिलिव्हरी धोरण हेही या अटींचाच भाग आहेत, त्यामुळे तेही जरूर वाचा."],
        },
      },
      {
        heading: { en: "Cultural information, not advice", mr: "सांस्कृतिक माहिती, सल्ला नव्हे" },
        body: {
          en: [
            "Nakshatra–tree associations are presented as cultural tradition. We do not claim that any tree brings health, wealth, luck or particular life outcomes.",
            "Traditional uses of plants are recorded for cultural interest only and are not medical advice. Some plants are toxic; follow the safety notes on each tree page.",
            "The Nakshatra calculator gives a result based on the information you enter and a documented astronomical method. Near a Nakshatra boundary results can differ between Panchangs; please confirm important decisions with a Panchang.",
          ],
          mr: [
            "नक्षत्र आणि वृक्ष यांची जोडणी सांस्कृतिक परंपरा म्हणून मांडली आहे. कोणताही वृक्ष आरोग्य, संपत्ती, भाग्य किंवा आयुष्यात एखादा ठरावीक परिणाम घडवतो, असा दावा आम्ही करत नाही.",
            "वनस्पतींचे पारंपरिक उपयोग फक्त सांस्कृतिक माहिती म्हणून दिले आहेत; हा वैद्यकीय सल्ला नाही. काही वनस्पती विषारी असतात; प्रत्येक वृक्षाच्या पानावरील सुरक्षिततेच्या सूचना पाळा.",
            "नक्षत्र शोधक तुम्ही भरलेल्या माहितीवरून आणि जाहीर केलेल्या खगोलशास्त्रीय पद्धतीनुसार निकाल देतो. जन्मवेळ नक्षत्र बदलण्याच्या वेळेजवळ असेल, तर वेगवेगळ्या पंचांगांत निकाल वेगळा येऊ शकतो; महत्त्वाच्या निर्णयांसाठी पंचांग पाहून खात्री करून घ्या.",
          ],
        },
      },
      {
        heading: { en: "Orders and prices", mr: "ऑर्डर आणि किमती" },
        body: {
          en: [
            "Prices are in Indian Rupees and include applicable taxes unless stated otherwise. {{OWNER:taxStatement}}",
            "An order is confirmed only after your payment is verified. We may cancel an order and refund in full if a tree is unavailable, an address cannot be served, or a pricing error occurred.",
            "While the website shows the “Demo store” notice, prices are samples and payments are test transactions — no real order is fulfilled.",
          ],
          mr: [
            "सर्व किमती भारतीय रुपयांत आहेत आणि वेगळे नमूद केले नसेल तर त्यात लागू कर समाविष्ट आहेत. {{OWNER:taxStatement}}",
            "पेमेंटची खात्री झाल्यानंतरच ऑर्डर निश्चित होते. वृक्ष उपलब्ध नसेल, तुमच्या पत्त्यावर डिलिव्हरी शक्य नसेल किंवा किमतीत चूक झाली असेल, तर आम्ही ऑर्डर रद्द करून पूर्ण पैसे परत करू शकतो.",
            "वेबसाइटवर “डेमो स्टोअर” ही सूचना दिसत आहे तोपर्यंत किमती नमुना म्हणून आहेत आणि पेमेंट फक्त चाचणीसाठी आहे — कोणतीही खरी ऑर्डर पूर्ण केली जात नाही.",
          ],
        },
      },
      {
        heading: { en: "Live plants", mr: "जिवंत रोपे" },
        body: {
          en: ["Plants are living things: size, shape and leaf count vary from the photographs, and a plant may shed some leaves after travel. Follow the care guide in the kit for the first weeks."],
          mr: ["रोप हा जिवंत जीव आहे: त्याचा आकार, ठेवण आणि पानांची संख्या फोटोपेक्षा वेगळी असू शकते, आणि प्रवासानंतर काही पाने गळू शकतात. पहिल्या काही आठवड्यांत किटमधील मार्गदर्शिकेनुसार काळजी घ्या."],
        },
      },
      {
        heading: { en: "Payments", mr: "पेमेंट" },
        body: {
          en: ["Payments are processed by Razorpay. We do not receive or store your card, UPI or bank credentials."],
          mr: ["पेमेंट Razorpay मार्फत होते. तुमच्या कार्डचे, UPI चे किंवा बँकेचे तपशील आमच्यापर्यंत येत नाहीत आणि आम्ही ते साठवत नाही."],
        },
      },
      {
        heading: { en: "Governing law", mr: "लागू कायदा" },
        body: {
          en: ["These terms are governed by the laws of India. Courts at {{OWNER:jurisdiction}} have jurisdiction."],
          mr: ["या अटींना भारतीय कायदे लागू आहेत. यासंबंधीचे अधिकारक्षेत्र {{OWNER:jurisdiction}} येथील न्यायालयांकडे आहे."],
        },
      },
      contactSection,
    ],
  },
  {
    slug: "privacy",
    title: { en: "Privacy Policy", mr: "गोपनीयता धोरण" },
    description: { en: "What personal information Shree Nature collects, why, and how long we keep it.", mr: "श्री नेचर तुमची कोणती वैयक्तिक माहिती घेते, कशासाठी घेते आणि ती किती काळ ठेवते." },
    sections: [
      {
        heading: { en: "Birth details stay with you", mr: "जन्मतपशील तुमच्याकडेच राहतात" },
        body: {
          en: ["The Nakshatra calculator runs entirely in your browser. Your date, time and place of birth are not sent to our servers, not stored, not logged and not shared with analytics or advertisers."],
          mr: ["नक्षत्राची गणना पूर्णपणे तुमच्या ब्राउझरमध्येच होते. तुमची जन्मतारीख, वेळ आणि ठिकाण आमच्या सर्व्हरवर पाठवले जात नाही, साठवले जात नाही, कुठेही नोंदवले जात नाही, आणि विश्लेषण सेवांना किंवा जाहिरातदारांना दिले जात नाही."],
        },
      },
      {
        heading: { en: "What we collect", mr: "आम्ही कोणती माहिती घेतो" },
        body: {
          en: [
            "When you order: your name, email, mobile number and delivery address; the kits you chose, each kit's Nakshatra and tree, and an optional name for the tree card.",
            "Payment records from Razorpay: order and payment IDs, amount, status and payment method type. We never receive card numbers or UPI PINs.",
            "When you contact us: your name, email, optional phone and order number, and your message.",
            "Technical data: our hosting provider processes standard request data (such as IP address) for security and rate limiting. Rate-limit records store only a one-way hash, not your IP address.",
            "Your cart is saved in your own browser's local storage so it survives a page refresh. It contains no birth details.",
          ],
          mr: [
            "ऑर्डर देताना: तुमचे नाव, ईमेल, मोबाइल नंबर आणि डिलिव्हरीचा पत्ता; तुम्ही निवडलेली किट, प्रत्येक किटचे नक्षत्र व वृक्ष, आणि (दिल्यास) वृक्ष कार्डवर छापायचे नाव.",
            "Razorpay कडून मिळणाऱ्या पेमेंटच्या नोंदी: ऑर्डर व पेमेंट आयडी, रक्कम, स्थिती आणि पेमेंट कोणत्या प्रकारे केले ते. कार्ड नंबर किंवा UPI PIN आम्हाला कधीच मिळत नाही.",
            "आमच्याशी संपर्क साधताना: तुमचे नाव, ईमेल, (दिल्यास) फोन व ऑर्डर क्रमांक, आणि तुमचा संदेश.",
            "तांत्रिक माहिती: वेबसाइट सुरक्षित ठेवण्यासाठी आणि अतिवापर रोखण्यासाठी आमचा होस्टिंग प्रदाता नेहमीची तांत्रिक माहिती (उदा. IP पत्ता) हाताळतो. अतिवापर रोखण्याच्या नोंदींमध्ये तुमचा IP पत्ता नाही, तर त्याचा परत उलगडता न येणारा hash साठवला जातो.",
            "पान रिफ्रेश केले तरी कार्ट तसेच राहावे म्हणून ते तुमच्याच ब्राउझरच्या local storage मध्ये जतन होते. त्यात जन्मतपशील नसतात.",
          ],
        },
      },
      {
        heading: { en: "How we use it", mr: "ही माहिती कशासाठी वापरतो" },
        body: {
          en: ["Only to process, deliver and support your order, to reply to your messages, to meet legal and tax obligations, and to keep the website secure. We do not sell your data."],
          mr: ["फक्त तुमची ऑर्डर पूर्ण करणे, ती तुमच्यापर्यंत पोहोचवणे आणि त्यासंबंधी मदत करणे, तुमच्या संदेशांना उत्तर देणे, कायदेशीर व कराच्या जबाबदाऱ्या पाळणे आणि वेबसाइट सुरक्षित ठेवणे — एवढ्याचसाठी. तुमची माहिती आम्ही कोणालाही विकत नाही."],
        },
      },
      {
        heading: { en: "Who processes it for us", mr: "आमच्या वतीने माहिती हाताळणाऱ्या सेवा" },
        body: {
          en: ["Razorpay (payments), Supabase (database hosting in Mumbai, India), Vercel (website hosting) and Resend (transactional email). They process data only to provide their service to us."],
          mr: ["Razorpay (पेमेंट), Supabase (मुंबई, भारत येथे डेटाबेस होस्टिंग), Vercel (वेबसाइट होस्टिंग) आणि Resend (ऑर्डर व संपर्कासंबंधी ईमेल). या सेवा फक्त आम्हाला त्यांची सेवा देण्यापुरतीच माहिती हाताळतात."],
        },
      },
      {
        heading: { en: "How long we keep it", mr: "माहिती किती काळ ठेवली जाते" },
        body: {
          en: ["Order and payment records are kept for as long as tax and accounting law requires {{OWNER:retentionPeriod}}. Contact messages are kept for up to {{OWNER:inquiryRetention}} after they are resolved. Test (demo) data can be deleted at any time."],
          mr: ["ऑर्डर आणि पेमेंटच्या नोंदी कर व लेखा कायद्यानुसार आवश्यक तितका काळ ठेवल्या जातात {{OWNER:retentionPeriod}}. संपर्क संदेश त्यावर उत्तर देऊन झाल्यानंतर {{OWNER:inquiryRetention}} पर्यंत ठेवले जातात. चाचणी (डेमो) माहिती केव्हाही हटवली जाऊ शकते."],
        },
      },
      {
        heading: { en: "Your choices", mr: "तुमचे अधिकार" },
        body: {
          en: ["You can ask us to access, correct or delete your personal data, or withdraw consent, by contacting us. Some records must be kept for legal reasons; we will tell you if so."],
          mr: ["तुमची वैयक्तिक माहिती पाहायची असेल, दुरुस्त करायची असेल किंवा हटवायची असेल, किंवा दिलेली संमती मागे घ्यायची असेल, तर आमच्याशी संपर्क साधा. काही नोंदी कायद्यानुसार ठेवाव्याच लागतात; तसे असल्यास आम्ही तुम्हाला स्पष्ट सांगू."],
        },
      },
      contactSection,
    ],
  },
  {
    slug: "cancellation-refund",
    title: { en: "Cancellation & Refund Policy", mr: "रद्दीकरण व परतावा धोरण" },
    description: { en: "How to cancel an order and how refunds work for our planting kits.", mr: "ऑर्डर कशी रद्द करायची आणि आमच्या लागवड किटसाठी पैसे परत कसे मिळतात." },
    sections: [
      {
        heading: { en: "Cancelling an order", mr: "ऑर्डर रद्द करणे" },
        body: {
          en: ["You can cancel free of charge until your order is dispatched — contact us with your order number. Once a live plant has been dispatched, the order cannot be cancelled. {{OWNER:cancellationWindow}}"],
          mr: ["ऑर्डर रवाना होईपर्यंत तुम्ही ती कोणतेही शुल्क न देता रद्द करू शकता — त्यासाठी ऑर्डर क्रमांकासह आमच्याशी संपर्क साधा. जिवंत रोप एकदा रवाना झाले की ऑर्डर रद्द करता येत नाही. {{OWNER:cancellationWindow}}"],
        },
      },
      {
        heading: { en: "Damaged or unhealthy plants", mr: "खराब झालेली किंवा आजारी रोपे" },
        body: {
          en: ["If your plant arrives damaged, dead or clearly unhealthy, tell us within {{OWNER:damageReportWindow}} of delivery with photos of the plant and packaging. We will send a replacement or refund the affected kit."],
          mr: ["रोप खराब झालेले, सुकून गेलेले किंवा स्पष्टपणे आजारी अवस्थेत पोहोचले, तर डिलिव्हरीनंतर {{OWNER:damageReportWindow}} आत रोप आणि पॅकेजिंगचे फोटो पाठवून आम्हाला कळवा. आम्ही त्याऐवजी दुसरे किट पाठवू किंवा त्या किटचे पैसे परत करू."],
        },
      },
      {
        heading: { en: "How refunds are paid", mr: "पैसे परत कसे मिळतात" },
        body: {
          en: ["Approved refunds are made to the original payment method through Razorpay. Banks usually take 5–7 working days to show the credit after we initiate it. {{OWNER:refundTimeline}}"],
          mr: ["मंजूर झालेला परतावा Razorpay मार्फत, तुम्ही ज्या पद्धतीने पेमेंट केले होते त्याच पद्धतीत परत जमा होतो. आम्ही परतावा सुरू केल्यानंतर ती रक्कम तुमच्या खात्यात दिसायला साधारण ५–७ कामकाजाचे दिवस लागतात. {{OWNER:refundTimeline}}"],
        },
      },
      {
        heading: { en: "What we can't refund", mr: "कोणत्या परिस्थितीत पैसे परत मिळत नाहीत" },
        body: {
          en: ["Plants that were healthy on delivery but later declined due to care or growing conditions, and orders refused at delivery without a valid reason."],
          mr: ["डिलिव्हरीच्या वेळी निरोगी असलेले पण नंतर निगा किंवा वाढीच्या परिस्थितीमुळे खालावलेले रोप, आणि कोणत्याही योग्य कारणाशिवाय डिलिव्हरीच्या वेळी नाकारलेली ऑर्डर."],
        },
      },
      contactSection,
    ],
  },
  {
    slug: "shipping-delivery",
    title: { en: "Shipping & Delivery Policy", mr: "शिपिंग व डिलिव्हरी धोरण" },
    description: { en: "Where we deliver, delivery charges and how live plants are shipped.", mr: "आम्ही कुठे डिलिव्हरी करतो, त्याचे शुल्क आणि जिवंत रोपे कशी पाठवली जातात." },
    sections: [
      {
        heading: { en: "Where we deliver", mr: "आम्ही कुठे डिलिव्हरी करतो" },
        body: {
          en: ["We deliver within India, starting with Maharashtra. Some PIN codes may not be serviceable for live plants; if yours isn't, we will contact you before dispatch and refund in full if needed. {{OWNER:serviceableAreas}}"],
          mr: ["आम्ही भारतात डिलिव्हरी करतो, आणि सुरुवात महाराष्ट्रापासून होत आहे. काही पिन कोडवर जिवंत रोपे पोहोचवणे शक्य नसू शकते; तसे असल्यास किट रवाना करण्याआधी आम्ही तुमच्याशी संपर्क साधू आणि गरज पडल्यास पूर्ण पैसे परत करू. {{OWNER:serviceableAreas}}"],
        },
      },
      {
        heading: { en: "Dispatch and delivery times", mr: "रवाना करण्याचा आणि डिलिव्हरीचा कालावधी" },
        body: {
          en: ["Orders are prepared and dispatched within {{OWNER:dispatchTime}}. Courier delivery usually takes {{OWNER:deliveryTime}} depending on location. We share tracking details by email when your kit is dispatched. These are estimates, not guarantees."],
          mr: ["ऑर्डर {{OWNER:dispatchTime}} आत तयार करून रवाना केल्या जातात. ठिकाणानुसार कुरिअरने पोहोचायला साधारण {{OWNER:deliveryTime}} लागतात. किट रवाना होताच ट्रॅकिंगची माहिती ईमेलने पाठवली जाते. हा अंदाजे कालावधी आहे, हमी नाही."],
        },
      },
      {
        heading: { en: "Delivery charges", mr: "डिलिव्हरी शुल्क" },
        body: {
          en: ["Any delivery charge is shown at checkout before you pay. {{OWNER:deliveryCharges}}"],
          mr: ["डिलिव्हरी शुल्क असल्यास ते पेमेंट करण्याआधी चेकआउटमध्येच दाखवले जाते. {{OWNER:deliveryCharges}}"],
        },
      },
      {
        heading: { en: "Receiving a live plant", mr: "जिवंत रोप स्वीकारताना" },
        body: {
          en: ["Open the box soon after delivery, water the plant if the soil is dry and keep it in bright shade for a few days before moving it to its final spot. If anything looks wrong, see our Cancellation & Refund Policy."],
          mr: ["किट हातात आल्यावर लगेच बॉक्स उघडा, माती कोरडी असेल तर पाणी द्या, आणि रोप कायमच्या जागी हलवण्याआधी काही दिवस उजेड असलेल्या पण सावलीच्या जागी ठेवा. काही बिघडलेले वाटले, तर आमचे रद्दीकरण व परतावा धोरण पाहा."],
        },
      },
      contactSection,
    ],
  },
];

export function getPolicy(slug: string): Policy | undefined {
  return policies.find((p) => p.slug === slug);
}
