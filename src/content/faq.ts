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
      mr: "पारंपरिक भारतीय कालगणनेत चंद्राच्या आकाशातील मार्गाचे २७ समान भाग मानले जातात — अश्विनीपासून रेवतीपर्यंत. यांनाच नक्षत्रे म्हणतात. तुमचा जन्म झाला त्या क्षणी चंद्र ज्या नक्षत्रात होता, ते तुमचे जन्मनक्षत्र.",
    },
  },
  {
    id: "what-tree",
    topic: "trees",
    featured: true,
    q: { en: "What is a Nakshatra tree?", mr: "नक्षत्र वृक्ष म्हणजे काय?" },
    a: {
      en: "Traditional texts and Panchangs associate each Nakshatra with a tree, often called the ārādhya-vṛkṣa. Planting and caring for the tree of one's birth Nakshatra is a custom followed in many families. We present this as cultural tradition — not as a scientific or medical claim.",
      mr: "पारंपरिक ग्रंथांत आणि पंचांगांत प्रत्येक नक्षत्राचा एक वृक्ष सांगितला आहे — त्याला आराध्यवृक्ष म्हणतात. आपल्या जन्मनक्षत्राचा वृक्ष लावणे आणि तो जपणे, ही अनेक घरांत पाळली जाणारी प्रथा आहे. आम्ही ती सांस्कृतिक परंपरा म्हणून मांडतो — वैज्ञानिक किंवा वैद्यकीय दावा म्हणून नाही.",
    },
  },
  {
    id: "sources-differ",
    topic: "trees",
    q: { en: "Why do some sources list a different tree?", mr: "काही स्रोत वेगळा वृक्ष का सांगतात?" },
    a: {
      en: "Traditional lists vary between texts and regions. We compared an original book (“Vadhdivsache Zaad” by Eknath Kumbhar), the Date Panchang table and other references. For 24 Nakshatras they agree; for Vishakha, Anuradha and Shatabhisha they differ, and the tree pages show each source's view.",
      mr: "पारंपरिक याद्या ग्रंथागणिक आणि प्रदेशागणिक थोड्या बदलतात. आम्ही मूळ पुस्तक (“वाढदिवसाचे झाड” — एकनाथ कुंभार), दाते पंचांगातील सारणी आणि इतर संदर्भ यांची तुलना केली. २४ नक्षत्रांबाबत सगळ्यांचे एकमत आहे; विशाखा, अनुराधा आणि शततारका यांच्याबाबत मात्र मतभेद आहेत. त्या वृक्षांच्या पानांवर प्रत्येक स्रोताचे मत स्वतंत्रपणे दिले आहे.",
    },
  },
  {
    id: "birth-details",
    topic: "birth",
    featured: true,
    q: { en: "Do you store my birth details?", mr: "तुम्ही माझे जन्मतपशील साठवता का?" },
    a: {
      en: "No. The calculator runs in your browser. Your date, time and place of birth are not sent to our servers, stored, or shared with analytics. When you order, we keep only the Nakshatra and tree you chose and, if you add one, a name for the tree card.",
      mr: "नाही. नक्षत्राची गणना तुमच्या ब्राउझरमध्येच होते. तुमची जन्मतारीख, वेळ आणि ठिकाण आमच्या सर्व्हरवर पाठवले जात नाही, साठवले जात नाही आणि कोणत्याही विश्लेषणासाठी वापरले जात नाही. ऑर्डर करताना आम्ही फक्त तुम्ही निवडलेले नक्षत्र, वृक्ष आणि (तुम्ही दिले असेल तर) कार्डवर छापायचे नाव एवढेच ठेवतो.",
    },
  },
  {
    id: "no-birth-time",
    topic: "birth",
    q: { en: "What if I don't know my birth time?", mr: "जन्मवेळ माहीत नसेल तर?" },
    a: {
      en: "The Moon spends about a day in each Nakshatra. If it stayed in one Nakshatra for your whole birth date, we can still tell you your Nakshatra. If it changed during that day, we show both possibilities with their time ranges so you can choose — we never guess.",
      mr: "चंद्र प्रत्येक नक्षत्रात साधारण एक दिवस असतो. तुमच्या जन्मदिवशी दिवसभर तो एकाच नक्षत्रात असेल, तर जन्मवेळ नसतानाही आम्ही नक्षत्र सांगू शकतो. त्या दिवशी नक्षत्र बदलले असेल, तर दोन्ही शक्यता त्यांच्या वेळांसह दाखवतो आणि निवड तुमच्यावर सोडतो — आम्ही अंदाज बांधत नाही.",
    },
  },
  {
    id: "accuracy",
    topic: "birth",
    q: { en: "How accurate is the calculator?", mr: "ही गणना कितपत अचूक आहे?" },
    a: {
      en: "We calculate the Moon's sidereal position using the Lahiri ayanamsa, the standard followed by most Indian Panchangs, and checked results against an independent Panchang. If your birth time is within about 15 minutes of a Nakshatra change, we say so and suggest confirming with a Panchang.",
      mr: "बहुतेक भारतीय पंचांगांमध्ये वापरला जाणारा लाहिरी अयनांश वापरून आम्ही चंद्राचे निरयन स्थान काढतो, आणि आमचे निकाल स्वतंत्र पंचांगाशी पडताळून पाहिले आहेत. तुमची जन्मवेळ नक्षत्र बदलण्याच्या वेळेपासून साधारण १५ मिनिटांच्या आत असेल, तर आम्ही तसे स्पष्ट सांगतो आणि पंचांगात एकदा खात्री करून घ्यायला सुचवतो.",
    },
  },
  {
    id: "identification",
    topic: "identification",
    q: { en: "How do I know the plant is the right species?", mr: "मिळालेले रोप योग्य जातीचेच आहे, हे कसे ओळखायचे?" },
    a: {
      en: "Each tree page gives the botanical (scientific) name and identification features. Local names sometimes refer to different plants, so the kit's tree card carries the botanical name where it has been verified.",
      mr: "प्रत्येक वृक्षाच्या पानावर त्याचे शास्त्रीय नाव आणि ओळखण्याच्या खुणा दिल्या आहेत. एकच स्थानिक नाव कधी कधी वेगवेगळ्या झाडांसाठी वापरले जाते, म्हणून शास्त्रीय नाव पडताळलेले असेल तिथे ते किटमधील वृक्ष कार्डवरही छापलेले असते.",
    },
  },
  {
    id: "care",
    topic: "care",
    featured: true,
    q: { en: "Can I keep the tree in a pot?", mr: "वृक्ष कुंडीत ठेवता येईल का?" },
    a: {
      en: "Most Nakshatra trees grow into large trees and should eventually be planted in the ground — the kit's pot is for the early months. A few, such as Prajakta (Vishakha), Jasmine (Hasta) and Rui (Shravana), can live longer in a large pot. Each tree page explains what suits that tree.",
      mr: "बहुतेक नक्षत्र वृक्ष पुढे मोठे होतात, त्यामुळे काही काळाने ते जमिनीत लावावे लागतात — किटमधील कुंडी पहिल्या काही महिन्यांसाठी आहे. प्राजक्त (विशाखा), जाई (हस्त), रुई (श्रवण) यांसारखी काही झाडे मोठ्या कुंडीतही बराच काळ छान राहू शकतात. कोणत्या वृक्षासाठी काय योग्य, ते त्या-त्या वृक्षाच्या पानावर दिले आहे.",
    },
  },
  {
    id: "safety",
    topic: "care",
    q: { en: "Are any of the trees unsafe?", mr: "यातले काही वृक्ष धोकादायक आहेत का?" },
    a: {
      en: "Some are. Kuchla (Ashwini) has highly poisonous seeds, and Rui (Shravana) has an irritant latex. Their pages carry clear safety notes. Never use any part of a tree as medicine without qualified advice.",
      mr: "हो, काही आहेत. कुचल्याच्या (अश्विनी) बिया अत्यंत विषारी असतात, आणि रुईच्या (श्रवण) चिकामुळे त्वचेची आग होऊ शकते. त्यांच्या पानांवर सुरक्षिततेच्या स्पष्ट सूचना दिल्या आहेत. तज्ज्ञांच्या सल्ल्याशिवाय कोणत्याही झाडाचा कोणताही भाग औषध म्हणून वापरू नका.",
    },
  },
  {
    id: "kit",
    topic: "kit",
    featured: true,
    q: { en: "What is in the Complete Nakshatra Tree Kit?", mr: "संपूर्ण नक्षत्र वृक्ष किटमध्ये काय आहे?" },
    a: {
      en: "A young plant of your Nakshatra tree, planting mix, organic fertiliser, a trowel, a printed care guide, a Nakshatra tree card, a welcome card and a keychain. The kit's final composition is being confirmed; the product page always shows the current list.",
      mr: "तुमच्या नक्षत्र वृक्षाचे रोप, लागवडीसाठी तयार माती, सेंद्रिय खत, खुरपे, छापील संगोपन मार्गदर्शिका, नक्षत्र वृक्ष कार्ड, स्वागत कार्ड आणि कीचेन. किटमध्ये नेमके काय असेल हे अजून अंतिम होत आहे; किटच्या पानावर नेहमी सध्याची यादी दिलेली असते.",
    },
  },
  {
    id: "family",
    topic: "kit",
    q: { en: "Can I order for my whole family?", mr: "संपूर्ण कुटुंबासाठी मागवता येईल का?" },
    a: {
      en: "Yes. The family order builder lets you add each person, find their tree and order all the kits in one checkout. Each kit can carry that person's name on the tree card.",
      mr: "हो, नक्कीच. ‘कुटुंबासाठी ऑर्डर’ मध्ये घरातल्या प्रत्येकाला जोडा, त्यांचा वृक्ष शोधा आणि सगळी किट एकाच वेळी मागवा. प्रत्येक किटच्या वृक्ष कार्डवर त्या व्यक्तीचे नावही छापता येते.",
    },
  },
  {
    id: "shipping",
    topic: "shipping",
    q: { en: "Where do you deliver, and how long does it take?", mr: "तुम्ही कुठे डिलिव्हरी करता आणि किती वेळ लागतो?" },
    a: {
      en: "We plan to deliver within India, starting with Maharashtra. Delivery times and serviceable PIN codes are still being finalised, so we confirm them for each order rather than promising them in advance. Live plants are packed to travel safely.",
      mr: "आम्ही भारतात डिलिव्हरी करणार आहोत, आणि सुरुवात महाराष्ट्रापासून होईल. डिलिव्हरीला किती वेळ लागेल आणि कोणत्या पिन कोडवर सेवा मिळेल, हे अजून ठरत आहे. म्हणून आधीच आश्वासन देण्याऐवजी, प्रत्येक ऑर्डरसोबत ते तुम्हाला कळवले जाईल. जिवंत रोपे प्रवासात सुरक्षित राहतील अशा पद्धतीने पॅक केली जातात.",
    },
  },
  {
    id: "payment",
    topic: "payment",
    q: { en: "How can I pay?", mr: "पेमेंट कसे करायचे?" },
    a: {
      en: "Payments are handled by Razorpay — UPI, cards, net banking and wallets, as offered by Razorpay. We never see or store your card or UPI details. While the store is in demo mode, only test payments are possible and no real order is fulfilled.",
      mr: "पेमेंट Razorpay मार्फत होते — Razorpay वर उपलब्ध असलेले UPI, कार्ड, नेट बँकिंग किंवा वॉलेट यांपैकी कोणताही पर्याय वापरू शकता. तुमच्या कार्डचे किंवा UPI चे तपशील आम्हाला कधीच दिसत नाहीत आणि आम्ही ते साठवत नाही. स्टोअर डेमो मोडमध्ये असेपर्यंत फक्त चाचणी पेमेंट करता येते आणि कोणतीही खरी ऑर्डर पूर्ण केली जात नाही.",
    },
  },
  {
    id: "support",
    topic: "support",
    q: { en: "How do I get help with an order?", mr: "ऑर्डरबद्दल मदत हवी असेल तर?" },
    a: {
      en: "Use the contact form and include your order number. You can also reply to any order email.",
      mr: "संपर्क फॉर्म भरा आणि त्यात तुमचा ऑर्डर क्रमांक लिहा. आमच्याकडून आलेल्या कोणत्याही ऑर्डर ईमेलला उत्तर देऊनही तुम्ही आमच्याशी बोलू शकता.",
    },
  },
];
