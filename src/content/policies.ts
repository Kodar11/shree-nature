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
      "ग्राहक सहाय्य: {{OWNER:supportEmail}} · {{OWNER:supportPhone}}.",
      "तक्रार निवारण अधिकारी: {{OWNER:grievanceOfficer}} ({{OWNER:grievanceEmail}}). तक्रारींची पोच ४८ तासांत दिली जाते आणि एका महिन्याच्या आत निवारणाचा प्रयत्न केला जातो.",
    ],
  },
};

export const policies: Policy[] = [
  {
    slug: "terms",
    title: { en: "Terms & Conditions", mr: "अटी व शर्ती" },
    description: { en: "The terms that apply when you use the Shree Nature website and order from us.", mr: "श्री नेचर वेबसाइट वापरताना व ऑर्डर करताना लागू होणाऱ्या अटी." },
    sections: [
      {
        heading: { en: "About these terms", mr: "या अटींविषयी" },
        body: {
          en: ["By using this website or placing an order you agree to these terms. Please also read our Privacy Policy, Cancellation & Refund Policy and Shipping & Delivery Policy, which form part of these terms."],
          mr: ["ही वेबसाइट वापरून किंवा ऑर्डर देऊन तुम्ही या अटी मान्य करता. कृपया आमचे गोपनीयता धोरण, रद्दीकरण व परतावा धोरण आणि शिपिंग व डिलिव्हरी धोरणही वाचा — ते या अटींचा भाग आहेत."],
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
            "नक्षत्र–वृक्ष जोडणी सांस्कृतिक परंपरा म्हणून दिली आहे. कोणताही वृक्ष आरोग्य, संपत्ती, भाग्य किंवा विशिष्ट फल देतो असा दावा आम्ही करत नाही.",
            "वनस्पतींचे पारंपरिक उपयोग केवळ सांस्कृतिक माहितीसाठी नोंदवले आहेत; हा वैद्यकीय सल्ला नाही. काही वनस्पती विषारी आहेत; प्रत्येक वृक्ष पानावरील सुरक्षितता सूचना पाळा.",
            "नक्षत्र गणक तुम्ही भरलेल्या माहितीवर व नोंदवलेल्या खगोलशास्त्रीय पद्धतीवर आधारित निकाल देते. नक्षत्र बदलाच्या वेळेजवळ पंचांगांनुसार निकाल वेगळा असू शकतो; महत्त्वाच्या निर्णयांसाठी पंचांगाशी खात्री करा.",
          ],
        },
      },
      {
        heading: { en: "Orders and prices", mr: "ऑर्डर व किंमती" },
        body: {
          en: [
            "Prices are in Indian Rupees and include applicable taxes unless stated otherwise. {{OWNER:taxStatement}}",
            "An order is confirmed only after your payment is verified. We may cancel an order and refund in full if a tree is unavailable, an address cannot be served, or a pricing error occurred.",
            "While the website shows the “Demo store” notice, prices are samples and payments are test transactions — no real order is fulfilled.",
          ],
          mr: [
            "किंमती भारतीय रुपयांत आहेत आणि अन्यथा नमूद केल्याशिवाय लागू कर समाविष्ट आहेत. {{OWNER:taxStatement}}",
            "पेमेंट पडताळल्यानंतरच ऑर्डर निश्चित होते. वृक्ष उपलब्ध नसल्यास, पत्त्यावर सेवा देता येत नसल्यास किंवा किंमतीत चूक झाल्यास आम्ही ऑर्डर रद्द करून पूर्ण परतावा देऊ शकतो.",
            "वेबसाइटवर “डेमो स्टोअर” सूचना दिसत असताना किंमती नमुना असतात व पेमेंट चाचणी स्वरूपाचे असते — कोणतीही प्रत्यक्ष ऑर्डर पूर्ण केली जात नाही.",
          ],
        },
      },
      {
        heading: { en: "Live plants", mr: "जिवंत रोपे" },
        body: {
          en: ["Plants are living things: size, shape and leaf count vary from the photographs, and a plant may shed some leaves after travel. Follow the care guide in the kit for the first weeks."],
          mr: ["रोपे जिवंत असतात: आकार, ठेवण व पानांची संख्या छायाचित्रांपेक्षा वेगळी असू शकते, आणि प्रवासानंतर काही पाने गळू शकतात. सुरुवातीच्या आठवड्यांत किटमधील मार्गदर्शिका पाळा."],
        },
      },
      {
        heading: { en: "Payments", mr: "पेमेंट" },
        body: {
          en: ["Payments are processed by Razorpay. We do not receive or store your card, UPI or bank credentials."],
          mr: ["पेमेंट Razorpay द्वारे होते. तुमचे कार्ड, UPI किंवा बँक तपशील आम्हाला मिळत नाहीत व आम्ही ते साठवत नाही."],
        },
      },
      {
        heading: { en: "Governing law", mr: "लागू कायदा" },
        body: {
          en: ["These terms are governed by the laws of India. Courts at {{OWNER:jurisdiction}} have jurisdiction."],
          mr: ["या अटींना भारतीय कायदे लागू आहेत. {{OWNER:jurisdiction}} येथील न्यायालयांना अधिकारक्षेत्र आहे."],
        },
      },
      contactSection,
    ],
  },
  {
    slug: "privacy",
    title: { en: "Privacy Policy", mr: "गोपनीयता धोरण" },
    description: { en: "What personal information Shree Nature collects, why, and how long we keep it.", mr: "श्री नेचर कोणती वैयक्तिक माहिती घेते, का, आणि किती काळ ठेवते." },
    sections: [
      {
        heading: { en: "Birth details stay with you", mr: "जन्मतपशील तुमच्याकडेच राहतात" },
        body: {
          en: ["The Nakshatra calculator runs entirely in your browser. Your date, time and place of birth are not sent to our servers, not stored, not logged and not shared with analytics or advertisers."],
          mr: ["नक्षत्र गणक पूर्णपणे तुमच्या ब्राउझरमध्ये चालते. तुमची जन्मतारीख, वेळ व स्थान आमच्या सर्व्हरवर पाठवले जात नाहीत, साठवले जात नाहीत, नोंदवले जात नाहीत आणि विश्लेषण किंवा जाहिरातदारांना दिले जात नाहीत."],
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
            "ऑर्डर करताना: तुमचे नाव, ईमेल, मोबाइल क्रमांक व डिलिव्हरी पत्ता; निवडलेली किट, प्रत्येक किटचे नक्षत्र व वृक्ष, आणि वृक्ष कार्डसाठी ऐच्छिक नाव.",
            "Razorpay कडून पेमेंट नोंदी: ऑर्डर व पेमेंट आयडी, रक्कम, स्थिती आणि पेमेंट पद्धतीचा प्रकार. कार्ड क्रमांक किंवा UPI PIN आम्हाला कधीच मिळत नाही.",
            "संपर्क करताना: तुमचे नाव, ईमेल, ऐच्छिक फोन व ऑर्डर क्रमांक, आणि तुमचा संदेश.",
            "तांत्रिक माहिती: सुरक्षितता व मर्यादा-नियंत्रणासाठी आमचा होस्टिंग प्रदाता सामान्य विनंती माहिती (उदा. IP पत्ता) हाताळतो. मर्यादा-नियंत्रण नोंदीत तुमचा IP नव्हे, तर त्याचा एकतर्फी hash साठवला जातो.",
            "पान रिफ्रेश केल्यावरही राहावे म्हणून तुमचे कार्ट तुमच्याच ब्राउझरच्या local storage मध्ये जतन होते. त्यात जन्मतपशील नसतात.",
          ],
        },
      },
      {
        heading: { en: "How we use it", mr: "माहितीचा वापर" },
        body: {
          en: ["Only to process, deliver and support your order, to reply to your messages, to meet legal and tax obligations, and to keep the website secure. We do not sell your data."],
          mr: ["फक्त तुमची ऑर्डर प्रक्रिया करणे, पोहोचवणे व सहाय्य करणे, तुमच्या संदेशांना उत्तर देणे, कायदेशीर व कर बंधने पाळणे, आणि वेबसाइट सुरक्षित ठेवणे यासाठी. आम्ही तुमची माहिती विकत नाही."],
        },
      },
      {
        heading: { en: "Who processes it for us", mr: "आमच्यासाठी माहिती हाताळणारे" },
        body: {
          en: ["Razorpay (payments), Supabase (database hosting in Mumbai, India), Vercel (website hosting) and Resend (transactional email). They process data only to provide their service to us."],
          mr: ["Razorpay (पेमेंट), Supabase (मुंबई, भारत येथे डेटाबेस होस्टिंग), Vercel (वेबसाइट होस्टिंग) आणि Resend (व्यवहार ईमेल). ते फक्त आम्हाला सेवा देण्यासाठी माहिती हाताळतात."],
        },
      },
      {
        heading: { en: "How long we keep it", mr: "माहिती किती काळ ठेवतो" },
        body: {
          en: ["Order and payment records are kept for as long as tax and accounting law requires {{OWNER:retentionPeriod}}. Contact messages are kept for up to {{OWNER:inquiryRetention}} after they are resolved. Test (demo) data can be deleted at any time."],
          mr: ["ऑर्डर व पेमेंट नोंदी कर व लेखा कायद्यानुसार आवश्यक तितका काळ ठेवल्या जातात {{OWNER:retentionPeriod}}. संपर्क संदेश निवारणानंतर {{OWNER:inquiryRetention}} पर्यंत ठेवले जातात. चाचणी (डेमो) माहिती केव्हाही हटवली जाऊ शकते."],
        },
      },
      {
        heading: { en: "Your choices", mr: "तुमचे अधिकार" },
        body: {
          en: ["You can ask us to access, correct or delete your personal data, or withdraw consent, by contacting us. Some records must be kept for legal reasons; we will tell you if so."],
          mr: ["तुमची वैयक्तिक माहिती पाहणे, दुरुस्त करणे किंवा हटवणे, किंवा संमती मागे घेणे यासाठी आमच्याशी संपर्क साधा. काही नोंदी कायदेशीर कारणांसाठी ठेवाव्या लागतात; तसे असल्यास आम्ही कळवू."],
        },
      },
      contactSection,
    ],
  },
  {
    slug: "cancellation-refund",
    title: { en: "Cancellation & Refund Policy", mr: "रद्दीकरण व परतावा धोरण" },
    description: { en: "How to cancel an order and how refunds work for our planting kits.", mr: "ऑर्डर कशी रद्द करावी आणि आमच्या लागवड किटसाठी परतावा कसा मिळतो." },
    sections: [
      {
        heading: { en: "Cancelling an order", mr: "ऑर्डर रद्द करणे" },
        body: {
          en: ["You can cancel free of charge until your order is dispatched — contact us with your order number. Once a live plant has been dispatched, the order cannot be cancelled. {{OWNER:cancellationWindow}}"],
          mr: ["ऑर्डर रवाना होईपर्यंत तुम्ही ती विनामूल्य रद्द करू शकता — ऑर्डर क्रमांकासह संपर्क साधा. जिवंत रोप रवाना झाल्यानंतर ऑर्डर रद्द करता येत नाही. {{OWNER:cancellationWindow}}"],
        },
      },
      {
        heading: { en: "Damaged or unhealthy plants", mr: "खराब किंवा अस्वस्थ रोपे" },
        body: {
          en: ["If your plant arrives damaged, dead or clearly unhealthy, tell us within {{OWNER:damageReportWindow}} of delivery with photos of the plant and packaging. We will send a replacement or refund the affected kit."],
          mr: ["रोप खराब, मृत किंवा स्पष्टपणे अस्वस्थ स्थितीत पोहोचल्यास, डिलिव्हरीनंतर {{OWNER:damageReportWindow}} आत रोप व पॅकेजिंगच्या छायाचित्रांसह कळवा. आम्ही बदली किट पाठवू किंवा संबंधित किटचा परतावा देऊ."],
        },
      },
      {
        heading: { en: "How refunds are paid", mr: "परतावा कसा मिळतो" },
        body: {
          en: ["Approved refunds are made to the original payment method through Razorpay. Banks usually take 5–7 working days to show the credit after we initiate it. {{OWNER:refundTimeline}}"],
          mr: ["मंजूर परतावा Razorpay मार्फत मूळ पेमेंट पद्धतीवर दिला जातो. आम्ही परतावा सुरू केल्यानंतर बँकांना ती रक्कम दिसायला साधारण ५–७ कामकाजाचे दिवस लागतात. {{OWNER:refundTimeline}}"],
        },
      },
      {
        heading: { en: "What we can't refund", mr: "कशाचा परतावा देता येत नाही" },
        body: {
          en: ["Plants that were healthy on delivery but later declined due to care or growing conditions, and orders refused at delivery without a valid reason."],
          mr: ["डिलिव्हरीच्या वेळी निरोगी असलेली पण नंतर संगोपन किंवा वाढीच्या परिस्थितीमुळे खालावलेली रोपे, आणि योग्य कारणाशिवाय डिलिव्हरीच्या वेळी नाकारलेल्या ऑर्डर."],
        },
      },
      contactSection,
    ],
  },
  {
    slug: "shipping-delivery",
    title: { en: "Shipping & Delivery Policy", mr: "शिपिंग व डिलिव्हरी धोरण" },
    description: { en: "Where we deliver, delivery charges and how live plants are shipped.", mr: "आम्ही कुठे डिलिव्हरी करतो, डिलिव्हरी शुल्क आणि जिवंत रोपे कशी पाठवली जातात." },
    sections: [
      {
        heading: { en: "Where we deliver", mr: "आम्ही कुठे डिलिव्हरी करतो" },
        body: {
          en: ["We deliver within India, starting with Maharashtra. Some PIN codes may not be serviceable for live plants; if yours isn't, we will contact you before dispatch and refund in full if needed. {{OWNER:serviceableAreas}}"],
          mr: ["आम्ही भारतात — सुरुवातीला महाराष्ट्रात — डिलिव्हरी करतो. काही पिन कोडवर जिवंत रोपांची सेवा उपलब्ध नसू शकते; तसे असल्यास रवाना करण्यापूर्वी आम्ही संपर्क करू आणि गरज पडल्यास पूर्ण परतावा देऊ. {{OWNER:serviceableAreas}}"],
        },
      },
      {
        heading: { en: "Dispatch and delivery times", mr: "रवानगी व डिलिव्हरी कालावधी" },
        body: {
          en: ["Orders are prepared and dispatched within {{OWNER:dispatchTime}}. Courier delivery usually takes {{OWNER:deliveryTime}} depending on location. We share tracking details by email when your kit is dispatched. These are estimates, not guarantees."],
          mr: ["ऑर्डर {{OWNER:dispatchTime}} आत तयार करून रवाना केल्या जातात. स्थानानुसार कुरिअर डिलिव्हरीला साधारण {{OWNER:deliveryTime}} लागतात. किट रवाना झाल्यावर ट्रॅकिंग तपशील ईमेलने कळवले जातात. हे अंदाज आहेत, हमी नाही."],
        },
      },
      {
        heading: { en: "Delivery charges", mr: "डिलिव्हरी शुल्क" },
        body: {
          en: ["Any delivery charge is shown at checkout before you pay. {{OWNER:deliveryCharges}}"],
          mr: ["कोणतेही डिलिव्हरी शुल्क पेमेंटपूर्वी चेकआउटमध्ये दाखवले जाते. {{OWNER:deliveryCharges}}"],
        },
      },
      {
        heading: { en: "Receiving a live plant", mr: "जिवंत रोप स्वीकारताना" },
        body: {
          en: ["Open the box soon after delivery, water the plant if the soil is dry and keep it in bright shade for a few days before moving it to its final spot. If anything looks wrong, see our Cancellation & Refund Policy."],
          mr: ["डिलिव्हरीनंतर लवकर बॉक्स उघडा, माती कोरडी असल्यास पाणी द्या आणि अंतिम जागी हलवण्यापूर्वी काही दिवस उजेडाच्या सावलीत ठेवा. काही चुकीचे वाटल्यास आमचे रद्दीकरण व परतावा धोरण पाहा."],
        },
      },
      contactSection,
    ],
  },
];

export function getPolicy(slug: string): Policy | undefined {
  return policies.find((p) => p.slug === slug);
}
