/**
 * FAQ content (en + mr). Answers avoid claims that are not yet confirmed by
 * the owner (delivery times, serviceable PIN codes, prices) — those are
 * marked as "to be confirmed" in plain language.
 */
export interface FaqItem {
  id: string;
  topic: "nakshatra" | "trees" | "birth" | "identification" | "care" | "kit" | "shipping" | "payment" | "support";
  q: { en: string; mr: string };
  a: { en: string; mr: string };
  featured?: boolean;
}

export const faq: FaqItem[] = [
  {
    id: "what-nakshatra",
    topic: "nakshatra",
    featured: true,
    q: { en: "What is a Nakshatra?", mr: "नक्षत्र म्हणजे काय?" },
    a: {
      en: "In the traditional Indian calendar the Moon's path through the sky is divided into 27 equal parts called Nakshatras, from Ashwini to Revati. Your birth (janma) Nakshatra is the one the Moon was in at the moment you were born.",
      mr: "भारतीय पारंपरिक कालगणनेत चंद्राच्या आकाशातील मार्गाचे २७ समान भाग केले जातात — त्यांना नक्षत्रे म्हणतात (अश्विनी ते रेवती). जन्माच्या क्षणी चंद्र ज्या नक्षत्रात होता, ते तुमचे जन्मनक्षत्र.",
    },
  },
  {
    id: "what-tree",
    topic: "trees",
    featured: true,
    q: { en: "What is a Nakshatra tree?", mr: "नक्षत्र वृक्ष म्हणजे काय?" },
    a: {
      en: "Traditional texts and Panchangs associate each Nakshatra with a tree, often called the ārādhya-vṛkṣa. Planting and caring for the tree of one's birth Nakshatra is a custom followed in many families. We present this as cultural tradition — not as a scientific or medical claim.",
      mr: "पारंपरिक ग्रंथ व पंचांगांत प्रत्येक नक्षत्राशी एक वृक्ष जोडलेला आहे — त्याला आराध्यवृक्ष म्हणतात. जन्मनक्षत्राचा वृक्ष लावणे व जपणे ही अनेक कुटुंबांत पाळली जाणारी परंपरा आहे. आम्ही हे सांस्कृतिक परंपरा म्हणून मांडतो — वैज्ञानिक किंवा वैद्यकीय दावा म्हणून नाही.",
    },
  },
  {
    id: "sources-differ",
    topic: "trees",
    q: { en: "Why do some sources list a different tree?", mr: "काही स्रोत वेगळा वृक्ष का सांगतात?" },
    a: {
      en: "Traditional lists vary between texts and regions. We compared an original book (“Vadhdivsache Zaad” by Eknath Kumbhar), the Date Panchang table and other references. For 24 Nakshatras they agree; for Vishakha, Anuradha and Shatabhisha they differ, and the tree pages show each source's view.",
      mr: "पारंपरिक याद्या ग्रंथ व प्रदेशानुसार बदलतात. आम्ही मूळ पुस्तक (“वाढदिवसाचे झाड” — एकनाथ कुंभार), दाते पंचांग सारणी व इतर संदर्भांची तुलना केली. २४ नक्षत्रांसाठी ते सहमत आहेत; विशाखा, अनुराधा व शततारका यांच्याबाबत मतभेद आहेत आणि वृक्ष पानांवर प्रत्येक स्रोताचे मत दिले आहे.",
    },
  },
  {
    id: "birth-details",
    topic: "birth",
    featured: true,
    q: { en: "Do you store my birth details?", mr: "तुम्ही माझे जन्मतपशील साठवता का?" },
    a: {
      en: "No. The calculator runs in your browser. Your date, time and place of birth are not sent to our servers, stored, or shared with analytics. When you order, we keep only the Nakshatra and tree you chose and, if you add one, a name for the tree card.",
      mr: "नाही. गणक तुमच्या ब्राउझरमध्ये चालते. तुमची जन्मतारीख, वेळ व स्थान आमच्या सर्व्हरवर पाठवले जात नाहीत, साठवले जात नाहीत किंवा विश्लेषणासाठी वापरले जात नाहीत. ऑर्डर करताना आम्ही फक्त निवडलेले नक्षत्र व वृक्ष आणि (दिल्यास) कार्डवरील नाव ठेवतो.",
    },
  },
  {
    id: "no-birth-time",
    topic: "birth",
    q: { en: "What if I don't know my birth time?", mr: "जन्मवेळ माहीत नसेल तर?" },
    a: {
      en: "The Moon spends about a day in each Nakshatra. If it stayed in one Nakshatra for your whole birth date, we can still tell you your Nakshatra. If it changed during that day, we show both possibilities with their time ranges so you can choose — we never guess.",
      mr: "चंद्र साधारण एक दिवस प्रत्येक नक्षत्रात असतो. तुमच्या जन्मदिवशी संपूर्ण दिवस तो एकाच नक्षत्रात असेल, तर आम्ही नक्षत्र सांगू शकतो. त्या दिवशी नक्षत्र बदलले असेल, तर दोन्ही शक्यता त्यांच्या वेळांसह दाखवतो — आम्ही अंदाज लावत नाही.",
    },
  },
  {
    id: "accuracy",
    topic: "birth",
    q: { en: "How accurate is the calculator?", mr: "गणक किती अचूक आहे?" },
    a: {
      en: "We calculate the Moon's sidereal position using the Lahiri ayanamsa, the standard followed by most Indian Panchangs, and checked results against an independent Panchang. If your birth time is within about 15 minutes of a Nakshatra change, we say so and suggest confirming with a Panchang.",
      mr: "बहुतेक भारतीय पंचांगांत वापरले जाणारे लाहिरी अयनांश वापरून आम्ही चंद्राची निरयन स्थिती काढतो, आणि निकाल स्वतंत्र पंचांगाशी तपासले आहेत. तुमची जन्मवेळ नक्षत्र बदलाच्या सुमारे १५ मिनिटांच्या आत असल्यास आम्ही तसे सांगतो व पंचांगाशी खात्री करण्यास सुचवतो.",
    },
  },
  {
    id: "identification",
    topic: "identification",
    q: { en: "How do I know the plant is the right species?", mr: "रोप योग्य प्रजातीचे आहे हे कसे कळेल?" },
    a: {
      en: "Each tree page gives the botanical (scientific) name and identification features. Local names sometimes refer to different plants, so the kit's tree card carries the botanical name where it has been verified.",
      mr: "प्रत्येक वृक्ष पानावर शास्त्रीय नाव व ओळखीची लक्षणे दिली आहेत. स्थानिक नावे कधी कधी वेगवेगळ्या वनस्पतींसाठी वापरली जातात, म्हणून किटच्या वृक्ष कार्डवर (पडताळले असल्यास) शास्त्रीय नाव असते.",
    },
  },
  {
    id: "care",
    topic: "care",
    featured: true,
    q: { en: "Can I keep the tree in a pot?", mr: "वृक्ष कुंडीत ठेवता येईल का?" },
    a: {
      en: "Most Nakshatra trees grow into large trees and should eventually be planted in the ground — the kit's pot is for the early months. A few, such as Prajakta (Vishakha), Jasmine (Hasta) and Rui (Shravana), can live longer in a large pot. Each tree page explains what suits that tree.",
      mr: "बहुतेक नक्षत्र वृक्ष मोठे होतात आणि कालांतराने जमिनीत लावणे आवश्यक असते — किटमधील कुंडी सुरुवातीच्या महिन्यांसाठी आहे. प्राजक्त (विशाखा), जाई (हस्त), रुई (श्रवण) असे काही मोठ्या कुंडीत जास्त काळ राहू शकतात. प्रत्येक वृक्ष पानावर त्या वृक्षासाठी काय योग्य आहे ते दिले आहे.",
    },
  },
  {
    id: "safety",
    topic: "care",
    q: { en: "Are any of the trees unsafe?", mr: "काही वृक्ष धोकादायक आहेत का?" },
    a: {
      en: "Some are. Kuchla (Ashwini) has highly poisonous seeds, and Rui (Shravana) has an irritant latex. Their pages carry clear safety notes. Never use any part of a tree as medicine without qualified advice.",
      mr: "काही आहेत. कुचल्याच्या (अश्विनी) बिया अत्यंत विषारी आहेत, आणि रुईचा (श्रवण) चीक त्रासदायक आहे. त्यांच्या पानांवर स्पष्ट सुरक्षितता सूचना आहेत. तज्ञांच्या सल्ल्याशिवाय कोणत्याही वृक्षाचा भाग औषध म्हणून वापरू नका.",
    },
  },
  {
    id: "kit",
    topic: "kit",
    featured: true,
    q: { en: "What is in the Complete Nakshatra Tree Kit?", mr: "संपूर्ण नक्षत्र वृक्ष किटमध्ये काय आहे?" },
    a: {
      en: "A young plant of your Nakshatra tree, planting mix, organic fertiliser, a trowel, a printed care guide, a Nakshatra tree card, a welcome card and a keychain. The kit's final composition is being confirmed; the product page always shows the current list.",
      mr: "तुमच्या नक्षत्र वृक्षाचे रोप, लागवड मिश्रण, सेंद्रिय खत, खुरपे, छापील मार्गदर्शिका, नक्षत्र वृक्ष कार्ड, स्वागत कार्ड आणि कीचेन. किटची अंतिम रचना निश्चित होत आहे; उत्पादन पानावर नेहमी सध्याची यादी असते.",
    },
  },
  {
    id: "family",
    topic: "kit",
    q: { en: "Can I order for my whole family?", mr: "संपूर्ण कुटुंबासाठी मागवता येईल का?" },
    a: {
      en: "Yes. The family order builder lets you add each person, find their tree and order all the kits in one checkout. Each kit can carry that person's name on the tree card.",
      mr: "हो. कुटुंब ऑर्डरमध्ये प्रत्येक व्यक्ती जोडून त्यांचा वृक्ष शोधा आणि सर्व किट एकाच चेकआउटमध्ये मागवा. प्रत्येक किटच्या वृक्ष कार्डवर त्या व्यक्तीचे नाव छापता येते.",
    },
  },
  {
    id: "shipping",
    topic: "shipping",
    q: { en: "Where do you deliver, and how long does it take?", mr: "तुम्ही कुठे डिलिव्हरी करता आणि किती वेळ लागतो?" },
    a: {
      en: "We plan to deliver within India, starting with Maharashtra. Delivery times and serviceable PIN codes are still being finalised, so we confirm them for each order rather than promising them in advance. Live plants are packed to travel safely.",
      mr: "भारतात — सुरुवातीला महाराष्ट्रात — डिलिव्हरीचे नियोजन आहे. डिलिव्हरीचा कालावधी व पिन कोड सेवा अजून निश्चित होत आहे, म्हणून आधी वचन देण्याऐवजी प्रत्येक ऑर्डरसाठी ते कळवले जाते. जिवंत रोपे सुरक्षित प्रवासासाठी बांधली जातात.",
    },
  },
  {
    id: "payment",
    topic: "payment",
    q: { en: "How can I pay?", mr: "पेमेंट कसे करता येते?" },
    a: {
      en: "Payments are handled by Razorpay — UPI, cards, net banking and wallets, as offered by Razorpay. We never see or store your card or UPI details. While the store is in demo mode, only test payments are possible and no real order is fulfilled.",
      mr: "पेमेंट Razorpay द्वारे होते — Razorpay देत असलेले UPI, कार्ड, नेट बँकिंग व वॉलेट. तुमचे कार्ड किंवा UPI तपशील आम्ही पाहत नाही व साठवत नाही. स्टोअर डेमो मोडमध्ये असताना फक्त चाचणी पेमेंट शक्य आहे आणि कोणतीही प्रत्यक्ष ऑर्डर पूर्ण केली जात नाही.",
    },
  },
  {
    id: "support",
    topic: "support",
    q: { en: "How do I get help with an order?", mr: "ऑर्डरबद्दल मदत कशी मिळेल?" },
    a: {
      en: "Use the contact form and include your order number. You can also reply to any order email.",
      mr: "संपर्क फॉर्म वापरा आणि ऑर्डर क्रमांक नमूद करा. कोणत्याही ऑर्डर ईमेलला उत्तर देऊनही संपर्क करू शकता.",
    },
  },
];
