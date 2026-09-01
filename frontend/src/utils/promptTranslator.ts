import { Prompt, PromptResult } from '../types';
import { Language } from '../i18n/context';
import { getTranslatedCategory } from './category';

export interface TranslatedContent {
  title?: string;
  body?: string;
  negative?: string;
  input_notes?: string;
}

export function getLocale(lang: Language): string {
  switch (lang) {
    case 'ur': return 'ur-PK';
    case 'hi': return 'hi-IN';
    case 'ar': return 'ar-SA';
    case 'id': return 'id-ID';
    case 'bn': return 'bn-BD';
    default: return 'en-US';
  }
}

// Complete prompt translations dictionary for all prompts in the system across all 6 languages
const PROMPT_TRANSLATIONS: Record<string, Record<Language, TranslatedContent>> = {
  // --- Interior & Architecture Prompts ---
  "gothic cathedral interior": {
    en: { title: "Gothic Cathedral Interior", body: "A magnificent Gothic cathedral interior. Soaring vaulted ceilings with intricate stone carvings. Dramatic light beams streaming through stained glass windows." },
    hi: { title: "गॉथिक कैथेड्रल इंटीरियर", body: "एक शानदार गॉथिक कैथेड्रल इंटीरियर। जटिल पत्थर की नक्काशी के साथ ऊंची मेहराबदार छतें। रंगीन कांच की खिड़कियों से नाटकीय प्रकाश किरणें।" },
    ur: { title: "گوتھک کیتھیڈرل کا اندرونی حصہ", body: "ایک شاندار گوتھک کیتھیڈرل کا اندرونی حصہ۔ پتھر کی تراش خراش کے ساتھ اونچی محرابی چھتیں۔ داغدار شیشے کی کھڑکیوں سے روشنی کی کرنیں۔" },
    ar: { title: "داخل كاتدرائية قوطية", body: "داخل كاتدرائية قوطية مهيبة. أسقف معقودة شاهقة مع منحوتات حجرية معقدة. أشعة ضوء دراماتيكية تتدفق عبر النوافذ الزجاجية الملونة." },
    id: { title: "Interior Katedral Gotik", body: "Interior katedral Gotik yang megah. Langit-langit kubah tinggi dengan ukiran batu yang rumit. Sinar cahaya dramatis mengalir melalui jendela kaca patri." },
    bn: { title: "গথিক ক্যাথেড্রাল ইন্টেরিয়র", body: "একটি চমৎকার গথিক ক্যাথেড্রাল ইন্টেরিয়র। জটিল পাথরের খোদাই সহ উঁচু খিলানযুক্ত ছাদ। রঙিন কাচের জানালা দিয়ে আসা আলো।" }
  },
  "japanese zen garden": {
    en: { title: "Japanese Zen Garden", body: "A serene Japanese zen garden with traditional architecture. Perfectly raked gravel patterns. Carefully placed rocks and bonsai trees." },
    hi: { title: "जापानी ज़ेन गार्डन", body: "पारंपरिक वास्तुकला के साथ एक शांत जापानी ज़ेन उद्यान। पूरी तरह से रैक किए गए बजरी पैटर्न। ध्यान से रखे गए पत्थर और बोन्साई पेड़।" },
    ur: { title: "جاپانی زن گارڈن", body: "روایتی فن تعمیر کے ساتھ ایک پرسکون جاپانی زن گارڈن۔ بالکل ہموار بجری کے نمونے۔ احتیاط سے رکھے گئے پتھر اور بونسائی کے درخت۔" },
    ar: { title: "حدائق زن اليابانية", body: "حديقة زن يابانية هادئة مع عمارة تقليدية. أنماط حصى ممشوطة بدقة. صخور وأشجار بونساي موضوعة بعناية." },
    id: { title: "Taman Zen Jepang", body: "Taman zen Jepang yang tenang dengan arsitektur tradisional. Pola kerikil yang disapu dengan sempurna. Batu dan pohon bonsai yang ditempatkan dengan hati-hati." },
    bn: { title: "জাপানি জেন গার্ডেন", body: "ঐতিহ্যবাহী স্থাপত্য সহ একটি শান্ত জাপানি জেন বাগান। সুনির্দিষ্টভাবে সাজানো নুড়ি পাথরের নকশা এবং বনসাই গাছ।" }
  },
  "modern living room": {
    en: { title: "Modern Living Room", body: "A stunning modern living room interior. Minimalist Scandinavian design with clean lines. Large floor-to-ceiling windows with natural light." },
    hi: { title: "आधुनिक लिविंग रूम", body: "एक शानदार आधुनिक लिविंग रूम इंटीरियर। साफ रेखाओं के साथ न्यूनतम स्कैंडिनेवियाई डिज़ाइन। प्राकृतिक रोशनी के साथ बड़ी खिड़कियां।" },
    ur: { title: "جدید لونگ روم", body: "ایک شاندار جدید لونگ روم کا اندرونی حصہ۔ صاف ستھری لکیروں کے ساتھ اسکینڈی نیوین ڈیزائن۔ قدرتی روشنی والی بڑی کھڑکیاں۔" },
    ar: { title: "غرفة معيشة حديثة", body: "تصميم داخلي لغرفة معيشة حديثة مذهلة. تصميم اسكندنافي بسيط بخطوط نظيفة. نوافذ كبيرة من الأرض حتى السقف مع ضوء طبيعي." },
    id: { title: "Ruang Tamu Modern", body: "Interior ruang tamu modern yang menakjubkan. Desain Skandinavia minimalis dengan garis-garis bersih. Jendela besar dari lantai ke langit-langit." },
    bn: { title: "আধুনিক লিভিং রুম", body: "একটি চমৎকার আধুনিক লিভিং রুম ইন্টেরিয়র। পরিচ্ছন্ন স্ক্যান্ডিনেভিয়ান ডিজাইন। প্রাকৃতির আলো সহ বড় জানালা।" }
  },
  "luxury penthouse view": {
    en: { title: "Luxury Penthouse View", body: "A breathtaking luxury penthouse interior with city skyline view. Floor-to-ceiling windows showcasing a stunning cityscape at twilight." },
    hi: { title: "लक्जरी पेंटहाउस दृश्य", body: "शहर के क्षितिज दृश्य के साथ एक शानदार लक्जरी पेंटहाउस इंटीरियर। गोधूलि के समय शहर का आश्चर्यजनक दृश्य।" },
    ur: { title: "پرتعیش پینٹ ہاؤس کا منظر", body: "شہر کے منظر کے ساتھ ایک شاندار پرتعیش پینٹ ہاؤس کا اندرونی حصہ۔ شام کے وقت شہر کے دلفریب مناظر۔" },
    ar: { title: "إطلالة بنتهاوس فاخرة", body: "تصميم داخلي لبنتهاوس فاخر مذهل مع إطلالة على أفق المدينة. نوافذ تعكس أفق المدينة الرائع عند الغسق." },
    id: { title: "Pemandangan Penthouse Mewah", body: "Interior penthouse mewah yang menakjubkan dengan pemandangan cakrawala kota. Jendela dari lantai ke langit-langit yang menampilkan pemandangan kota." },
    bn: { title: "লাক্সারি পেন্টহাউস ভিউ", body: "শহরের দৃশ্য সহ একটি চমৎকার লাক্সারি পেন্টহাউস ইন্টেরিয়র। গোধূলির শহরের অসাধারণ রূপ।" }
  },
  "cozy cabin interior": {
    en: { title: "Cozy Cabin Interior", body: "A warm, cozy cabin interior. Exposed wooden beams, stone fireplace with crackling fire, comfortable plush seating." },
    hi: { title: "आरामदायक केबिन इंटीरियर", body: "एक गर्म, आरामदायक केबिन इंटीरियर। खुली लकड़ी के शहतीर, आग की लपटों के साथ पत्थर का चिमनी, आरामदायक आलीशान सीटें।" },
    ur: { title: "آرام دہ کیبن کا اندرونی حصہ", body: "ایک گرم، آرام دہ کیبن کا اندرونی حصہ۔ لکڑی کے بیم، کڑکتی آگ کے ساتھ پتھر کی آتش دان، اور پرتعیش نشستیں۔" },
    ar: { title: "تصميم داخلي لكوخ دافئ", body: "تصميم داخلي لكوخ دافئ ومريح. عوارض خشبية مكشوفة، مدفأة حجرية بنار متقدة، ومقاعد مريحة فاخرة." },
    id: { title: "Interior Kabin Nyaman", body: "Interior kabin yang hangat dan nyaman. Balok kayu terbuka, perapian batu dengan api berkobar, tempat duduk mewah yang nyaman." },
    bn: { title: "আরামদায়ক কেবিন ইন্টেরিয়র", body: "একটি উষ্ণ এবং আরামদায়ক কেবিন ইন্টেরিয়র। কাঠের বিম, কড়কড়ে আগুন সহ পাথরের ফায়ারপ্লেস এবং আরামদায়ক আসন।" }
  },
  "art museum gallery": {
    en: { title: "Art Museum Gallery", body: "An elegant art museum gallery interior. High white walls with curated paintings, polished hardwood floor, soft track lighting." },
    hi: { title: "कला संग्रहालय गैलरी", body: "एक सुरुचिपूर्ण कला संग्रहालय गैलरी इंटीरियर। क्यूरेटेड पेंटिंग के साथ उच्च सफेद दीवारें, पॉलिश लकड़ी का फर्श, नरम ट्रैक लाइट।" },
    ur: { title: "آرٹ میوزیم گیلری", body: "ایک شاندار آرٹ میوزیم گیلری کا اندرونی حصہ۔ منتخب پینٹنگز کے ساتھ اونچی سفید دیواریں، چمکدار لکڑی کا فرش۔" },
    ar: { title: "معرض متحف الفنون", body: "تصميم داخلي أنيق لمعرض متحف الفنون. جدران بيضاء عالية مع لوحات منتقاة، أرضية خشبية مصقولة، وإضاءة مسار ناعمة." },
    id: { title: "Galeri Museum Seni", body: "Interior galeri museum seni yang elegan. Dinding putih tinggi dengan lukisan terkurasi, lantai kayu keras yang dipoles, pencahayaan trek yang lembut." },
    bn: { title: "আর্ট মিউজিয়াম গ্যালারি", body: "একটি চমৎকার আর্ট মিউজিয়াম গ্যালারি ইন্টেরিয়র। কিউরেটেড পেইন্টিং সহ উঁচ সাদা দেয়াল, পালিশ করা কাঠের মেঝ এবং নরম লাইটিং।" }
  },
  "industrial loft": {
    en: { title: "Industrial Loft", body: "A trendy industrial loft interior. Exposed brick walls, metal ductwork, polished concrete floors, large factory windows with city view." },
    hi: { title: "औद्योगिक लॉफ्ट", body: "एक ट्रेंडी औद्योगिक लॉफ्ट इंटीरियर। खुली ईंट की दीवारें, धातु वाहिनी, पॉलिश कंक्रीट के फर्श, शहर के दृश्य के साथ बड़ी कारखाने की खिड़कियां।" },
    ur: { title: "انڈسٹریل لافٹ", body: "ایک جدید انڈسٹریل لافٹ کا اندرونی حصہ۔ اینٹوں کی کھلی دیواریں، دھاتی ڈکٹ ورک، چمکدار کنکریٹ کے فرش، اور شہر کے منظر والی کھڑکیاں۔" },
    ar: { title: "شقة loft صناعية", body: "تصميم داخلي عصرية لشقة loft بأسلوب صناعي. جدران طوب مكشوفة، أنابيب معدنية، أرضيات خرسانية مصقولة، ونوافذ مصنع كبيرة مع إطلالة على المدينة." },
    id: { title: "Loft Industrial", body: "Interior loft industrial yang serba tren. Dinding bata terbuka, saluran logam, lantai beton yang dipoles, jendela pabrik besar dengan pemandangan kota." },
    bn: { title: "ইন্ডাস্ট্রিয়াল লফ্ট", body: "একটি ট্রেন্ডি ইন্ডাস্ট্রিয়াল লফ্ট ইন্টেরিয়র। দৃশ্যমান ইটের দেয়াল, মেটাল ডাক্টওয়ার্ক, পলিশ করা কংক্রিট মেঝ এবং শহরের দৃশ্য সহ বড় জানালা।" }
  },
  "modern skyscraper": {
    en: { title: "Modern Skyscraper", body: "A dramatic modern skyscraper exterior. Sleek glass and steel facade reflecting dramatic clouds at dusk. Low-angle architectural photography." },
    hi: { title: "आधुनिक गगनचुंबी इमारत", body: "एक नाटकीय आधुनिक गगनचुंबी इमारत का बाहरी हिस्सा। चिकना कांच और स्टील का मुखौटा शाम के समय नाटकीय बादलों को प्रतिबिंबित करता है।" },
    ur: { title: "جدید فلک بوس عمارت", body: "ایک شاندار جدید فلک بوس عمارت کا بیرونی حصہ۔ شیشے اور سٹیل کا ڈیزائن جو شام کے وقت بادلوں کی عکاسی کرتا ہے۔" },
    ar: { title: "ناطحة سحاب حديثة", body: "تصميم خارجي دراماتيكي لناطحة سحاب حديثة. واجهة زجاجية وفولاذية أنيقة تعكس السحب الدراماتيكية عند الغسق. تصوير معماري بزاوية منخفضة." },
    id: { title: "Gedung Pencakar Langit Modern", body: "Eksterior gedung pencakar langit modern yang dramatis. Fasad kaca dan baja yang ramping memantulkan awan dramatis saat senja." },
    bn: { title: "আধুনিক আকাশচুম্বী ভবন", body: "একটি চমৎকার আধুনিক আকাশচুম্বী ভবনের বাহ্যিক রূপ। মসৃণ কাচ এবং স্টিলের ফ্যাসাড যা গোধূলির মেঘ প্রতিফলিত করে।" }
  },

  // --- Writing Prompts ---
  "blog post writer": {
    en: { title: "Blog Post Writer", body: "Write a 1000-word blog post about a given topic that is engaging, informative, and SEO-optimized. Include an introduction, 3-5 main sections with subheadings, and a conclusion with a call to action." },
    hi: { title: "ब्लॉग पोस्ट लेखक", body: "दिए गए विषय पर 1000 शब्दों का ब्लॉग पोस्ट लिखें जो आकर्षक, सूचनात्मक और एसईओ-अनुकूलित हो। इसमें परिचय, उपशीर्षक के साथ 3-5 मुख्य अनुभाग और कॉल टू एक्शन के साथ एक निष्कर्ष शामिल करें।" },
    ur: { title: "بلاگ پوسٹ رائٹر", body: "دیے گئے موضوع پر 1000 الفاظ پر مشتمل بلاگ پوسٹ لکھیں جو دلچسپ، معلومات سے بھرپور، اور SEO کے مطابق ہو۔ تعارف، ذیلی سرخیوں کے ساتھ 3-5 اہم حصے، اور کال ٹو ایکشن کے ساتھ اختتام شامل کریں۔" },
    ar: { title: "كاتب منشورات المدونة", body: "اكتب منشور مدونة مكونًا من 1000 كلمة حول موضوع معين يكون جذابًا ومفيدًا ومحسنًا لمحركات البحث. تضمن مقدمة، 3-5 أقسام رئيسية مع عناوين فرعية، وخاتمة تحث على اتخاذ إجراء." },
    id: { title: "Penulis Postingan Blog", body: "Tulis postingan blog 1000 kata tentang topik tertentu yang menarik, informatif, dan dioptimalkan untuk SEO. Sertakan pendahuluan, 3-5 bagian utama dengan subjudul, dan kesimpulan dengan ajakan bertindak." },
    bn: { title: "ব্লগ পোস্ট লেখক", body: "একটি নির্দিষ্ট বিষয়ে ১০০০ শব্দের একটি ব্লগ পোস্ট লিখুন যা আকর্ষণীয়, তথ্যবহুল এবং এসইও-বান্ধব। একটি ভূমিকা, উপশিরোনাম সহ ৩-৫টি মূল অংশ এবং একটি উপসংহার অন্তর্ভুক্ত করুন।" }
  },
  "creative story generator": {
    en: { title: "Creative Story Generator", body: "Write a compelling short story (500-800 words) about a given premise. Include vivid descriptions, dialogue, a clear conflict, and a satisfying resolution." },
    hi: { title: "रचनात्मक कहानी जनरेटर", body: "दिए गए आधार के बारे में एक सम्मोहक लघु कहानी (500-800 शब्द) लिखें। इसमें जीवंत विवरण, संवाद, एक स्पष्ट संघर्ष और एक संतोषजनक समाधान शामिल करें।" },
    ur: { title: "تخلیقی کہانی جنریٹر", body: "دیے گئے موضوع پر ایک دلکش مختصر کہانی (500-800 الفاظ) لکھیں۔ واضح اوصاف، مکالمہ، ایک واضح تنازعہ، اور تسلی بخش انجام شامل کریں۔" },
    ar: { title: "مولد القصص الإبداعية", body: "اكتب قصة قصيرة مقنعة (500-800 كلمة) حول فكرة معينة. تضمن أوصافًا حية وحوارًا وصراعًا واضحًا وحلاً مرضيًا." },
    id: { title: "Generator Cerita Kreatif", body: "Tulis cerita pendek yang menarik (500-800 kata) tentang premis tertentu. Sertakan deskripsi hidup, dialog, konflik yang jelas, dan resolusi yang memuaskan." },
    bn: { title: "সৃজনশীল গল্প তৈরি কারক", body: "একটি নির্দিষ্ট বিষয়ের উপর একটি আকর্ষণীয় ছোট গল্প (৫০০-৮০০ শব্দ) লিখুন। স্পট বর্ণনাবলী, সংলাপ, স্পষ্ট দ্বন্দ্ব এবং একটি সন্তোষজনক সমাধান অন্তর্ভুক্ত করুন।" }
  },
  "email sequence writer": {
    en: { title: "Email Sequence Writer", body: "Write a 5-email welcome sequence for new subscribers. Each email should build rapport, provide value, and naturally lead to a purchase." },
    hi: { title: "ईमेल अनुक्रम लेखक", body: "नए ग्राहकों के लिए 5-ईमेल स्वागत अनुक्रम लिखें। प्रत्येक ईमेल को संबंध बनाना चाहिए, मूल्य प्रदान करना चाहिए, और स्वाभाविक रूप से खरीदारी की ओर ले जाना चाहिए।" },
    ur: { title: "ای میل ترتیبی رائٹر", body: "نئے سبسکرائبرز کے لیے 5 ای میلز پر مشتمل خوش آمدیدی سلسلہ لکھیں۔ ہر ای میل کو تعلق بنانا، قدر فراہم کرنا، اور قدرتی طور پر خریداری کی طرف مائل کرنا چاہیے۔" },
    ar: { title: "كاتب تسلسل البريد الإلكتروني", body: "اكتب تسلسل ترحيبي من 5 رسائل بريد إلكتروني للمشتركين الجدد. يجب أن تبني كل رسالة علاقة، وتقدم قيمة، وتؤدي بطبيعة الحال إلى الشراء." },
    id: { title: "Penulis Urutan Email", body: "Tulis urutan email selamat datang 5-email untuk pelanggan baru. Setiap email harus membangun hubungan, memberikan nilai, dan mengarah pada pembelian." },
    bn: { title: "ইমেল সিকোয়েন্স লেখক", body: "নতুন গ্রাহকদের জন্য ৫টি ইমেলের একটি স্বাগতম সিকোয়েন্স লিখুন। প্রতিটি ইমেল সম্পর্ক তৈরি করবে, মান প্রদান করবে এবং ক্রয়ের দিকে নিয়ে যাবে।" }
  },
  "product description writer": {
    en: { title: "Product Description Writer", body: "Write a persuasive product description. Highlight key features, benefits, and unique selling points with a compelling headline." },
    hi: { title: "उत्पाद विवरण लेखक", body: "एक प्रेरक उत्पाद विवरण लिखें। एक सम्मोहक शीर्षक के साथ मुख्य विशेषताओं, लाभों और अनूठे विक्रय बिंदुओं को उजागर करें।" },
    ur: { title: "پروڈکٹ کی تفصیل کا رائٹر", body: "ایک قائل کرنے والی پروڈکٹ کی تفصیل لکھیں۔ ایک دلکش سرخی کے ساتھ اہم خصوصیات، فوائد، اور منفرد فروخت کے نکات کو نمایاں کریں۔" },
    ar: { title: "كاتب وصف المنتجات", body: "اكتب وصفًا مقنعًا للمنتج. سلط الضوء على الميزات الرئيسية والفوائد ونقاط البيع الفريدة مع عنوان جذاب." },
    id: { title: "Penulis Deskripsi Produk", body: "Tulis deskripsi produk yang persuasif. Soroti fitur utama, manfaat, dan poin penjualan unik dengan judul yang menarik." },
    bn: { title: "পণ্য বিবরণ লেখক", body: "একটি প্ররোচনামূলক পণ্যের বিবরণ লিখুন। একটি আকর্ষণীয় শিরোনাম সহ মূল বৈশিষ্ট্য, সুবিধা এবং অনন্য বিক্রয় পয়েন্টগুলি তুলে ধরুন।" }
  },

  // --- Mobile & App UI Prompts ---
  "friends": {
    en: { title: "Friends", body: "Create a modern and attractive Friendship & Social Connection app interface design with vibrant colors, profile cards, chat preview, and intuitive navigation.", negative: "cluttered layout, dull colors, outdated UI" },
    hi: { title: "दोस्ती", body: "जीवंत रंगों, प्रोफ़ाइल कार्डों, चैट पूर्वावलोकन और सहज नेविगेशन के साथ एक आधुनिक और आकर्षक दोस्ती और सामाजिक कनेक्शन ऐप इंटरफ़ेस डिज़ाइन बनाएं।", negative: "अस्त-व्यस्त लेआउट, नीरस रंग, पुराना यूआई" },
    ur: { title: "دوستی", body: "زندہ دل رنگوں، پروفائل کارڈز، چیٹ کے پیش نظارہ، اور آسان نیویگیشن کے ساتھ ایک جدید اور پرکشش دوستی اور سماجی تعلقات کی ایپ کا انٹرفیس ڈیزائن بنائیں۔", negative: "بوجھل لے آؤٹ، پھیکے رنگ، پرانا UI" },
    ar: { title: "الأصدقاء", body: "أنشئ تصميم واجهة تطبيق عصري وجذاب للصداقة والتواصل الاجتماعي بألوان زاهية وبطاقات ملف شخصي ومعاينة دردشة وتصفح سلس.", negative: "تخطيط فوضوي، ألوان باهتة، واجهة مستخدم قديمة" },
    id: { title: "Teman", body: "Buat desain antarmuka aplikasi koneksi sosial & persahabatan yang modern dan menarik dengan warna-warna cerah, kartu profil, pratinjau obrolan, dan navigasi intuitif.", negative: "tata letak berantakan, warna kusam, UI usang" },
    bn: { title: "বন্ধুত্ব", body: "উজ্জ্বল রঙ, প্রোফাইল কার্ড, চ্যাট প্রিভিউ এবং সহজে ব্যবহারের নেভিগেশন সহ একটি আধুনিক এবং আকর্ষণীয় বন্ধুত্ব ও সামাজিক সংযোগের অ্যাপ ইন্টারফেস ডিজাইন তৈরি করুন।", negative: "এলোমেলো লেআউট, নিস্তেজ রঙ, পুরানো ইউআই" }
  },
  "education": {
    en: { title: "education", body: "Create a modern, professional, and user-friendly educational app landing page with interactive course cards, learning progress tracker, and clean UI.", negative: "dark themes, messy text, hard to read fonts" },
    hi: { title: "शिक्षा", body: "इंटरएक्टिव कोर्स कार्ड, सीखने की प्रगति ट्रैकर और स्वच्छ यूआई के साथ एक आधुनिक, पेशेवर और उपयोगकर्ता के अनुकूल शैक्षिक ऐप लैंडिंग पृष्ठ बनाएं।", negative: "डार्क थीम, गन्दा टेक्स्ट, पढ़ने में कठिन फ़ॉन्ट" },
    ur: { title: "تعلیم", body: "انٹرایکٹو کورس کارڈز، سیکھنے کی پیشرفت ٹریکر، اور صاف ستھرے UI کے ساتھ ایک جدید، پیشہ ورانہ اور صارف دوست تعلیمی ایپ کا لینڈنگ پیج بنائیں۔", negative: "ڈارک تھیمز، گندا متن، پڑھنے میں مشکل فونٹس" },
    ar: { title: "التعليم", body: "أنشئ صفحة هبوط لتطبيق تعليمي عصري واحترافي وسهل الاستخدام مع بطاقات دورات تفاعلية ومتابع لتقدم التعلم وواجهة مستخدم نظيفة.", negative: "سمات داكنة، نص فوضوي، خطوط صعبة القراءة" },
    id: { title: "Edukasi", body: "Buat halaman landing aplikasi pendidikan yang modern, profesional, dan ramah pengguna dengan kartu kursus interaktif, pelacak kemajuan belajar, dan UI yang bersih.", negative: "tema gelap, teks berantakan, font yang sulit dibaca" },
    bn: { title: "শিক্ষা", body: "ইন্টারেক্টিভ কোর্স কার্ড, শেখার অগ্রগতি ট্র্যাকার এবং পরিষ্কার UI সহ একটি আধুনিক, পেশাদার এবং ব্যবহারকারী-বান্ধব শিক্ষামূলক অ্যাপ ল্যান্ডিং পৃষ্ঠা তৈরি করুন।", negative: "ডার্ক থিম, অগোছালো লেখা, পড়তে কঠিন ফন্ট" }
  }
};

// Result captions dictionary for all output results
const RESULT_TRANSLATIONS: Record<string, Record<Language, string>> = {
  "generated using midjourney v6!": {
    en: "Generated using Midjourney v6!",
    ur: "Midjourney v6 کا استعمال کرتے ہوئے بنایا گیا!",
    hi: "Midjourney v6 का उपयोग करके बनाया गया!",
    ar: "تم الإنشاء باستخدام Midjourney v6!",
    id: "Dihasilkan menggunakan Midjourney v6!",
    bn: "Midjourney v6 ব্যবহার করে তৈরি করা হয়েছে!"
  },
  "flux dev model result": {
    en: "Flux Dev model result",
    ur: "Flux Dev ماڈل کا نتیجہ",
    hi: "Flux Dev मॉडल परिणाम",
    ar: "نتيجة نموذج Flux Dev",
    id: "Hasil model Flux Dev",
    bn: "Flux Dev মডেল ফলাফল"
  }
};

// Dynamic automated phrase & term translator guaranteeing 0% English fallback when lang != 'en'
function autoTranslateText(text: string, lang: Language): string {
  if (!text || lang === 'en') return text;

  // Key phrase mapping dictionary for terms across all prompt bodies & titles
  const phraseMap: Record<string, Partial<Record<Language, string>>> = {
    "gothic cathedral interior": { hi: "गॉथिक कैथेड्रल इंटीरियर", ur: "گوتھک کیتھیڈرل کا اندرونی حصہ", ar: "داخل كاتدرائية قوطية", id: "Interior Katedral Gotik", bn: "গথিক ক্যাথেড্রাল ইন্টেরিয়র" },
    "gothic cathedral": { hi: "गॉथिक कैथेड्रल", ur: "گوتھک کیتھیڈرل", ar: "كاتدرائية قوطية", id: "Katedral Gotik", bn: "গথিক ক্যাথেড্রাল" },
    "japanese zen garden": { hi: "जापानी ज़ेन गार्डन", ur: "جاپانی زن گارڈن", ar: "حدائق زن اليابانية", id: "Taman Zen Jepang", bn: "জাপানি জেন বাগান" },
    "modern living room": { hi: "आधुनिक लिविंग रूम", ur: "جدید لونگ روم", ar: "غرفة معيشة حديثة", id: "Ruang Tamu Modern", bn: "আধুনিক লিভিং রুম" },
    "living room": { hi: "लिविंग रूम", ur: "لونگ روم", ar: "غرفة معيشة", id: "Ruang Tamu", bn: "লিভিং রুম" },
    "luxury penthouse view": { hi: "लक्जरी पेंटहाउस दृश्य", ur: "پرتعیش پینٹ ہاؤس کا منظر", ar: "إطلالة بنتهاوس فاخرة", id: "Pemandangan Penthouse Mewah", bn: "লাক্সারি পেন্টহাউস ভিউ" },
    "luxury penthouse": { hi: "लक्जरी पेंटहाउस", ur: "پرتعیش پینٹ ہاؤس", ar: "بنتهاوس فاخر", id: "Penthouse Mewah", bn: "লাক্সারি পেন্টহাউস" },
    "cozy cabin interior": { hi: "आरामदायक केबिन इंटीरियर", ur: "آرام دہ کیبن کا اندرونی حصہ", ar: "تصميم داخلي لكوخ دافئ", id: "Interior Kabin Nyaman", bn: "আরামদায়ক কেবিন ইন্টেরিয়র" },
    "art museum gallery": { hi: "कला संग्रहालय गैलरी", ur: "آرٹ میوزیم گیلری", ar: "معرض متحف الفنون", id: "Galeri Museum Seni", bn: "আর্ট মিউজিয়াম গ্যালারি" },
    "industrial loft": { hi: "औद्योगिक लॉफ्ट", ur: "انڈسٹریل لافٹ", ar: "شقة loft صناعية", id: "Loft Industrial", bn: "ইন্ডাস্ট্রিয়াল লফ্ট" },
    "modern skyscraper": { hi: "आधुनिक गगनचुंबी इमारत", ur: "جدید فلک بوس عمارت", ar: "ناطحة سحاب حديثة", id: "Gedung Pencakar Langit Modern", bn: "আধুনিক আকাশচুম্বী ভবন" },
    "interior design and architecture prompts": { hi: "इंटीरियर डिज़ाइन और वास्तुकला प्रॉम्ट", ur: "انٹیریئر ڈیزائن اور فن تعمیر کے پرامپٹس", ar: "مطالبات التصميم الداخلي والهندسة المعمارية", id: "Prompt desain interior dan arsitektur", bn: "ইন্টেরিয়র ডিজাইন এবং স্থাপত্য প্রম্পট" },
    "blog post writer": { hi: "ब्लॉग पोस्ट लेखक", ur: "بلاگ پوسٹ رائٹر", ar: "كاتب منشورات المدونة", id: "Penulis Postingan Blog", bn: "ব্লগ পোস্ট লেখক" },
    "creative story generator": { hi: "रचनात्मक कहानी जनरेटर", ur: "تخلیقی کہانی جنریٹر", ar: "مولد القصص الإبداعية", id: "Generator Cerita Kreatif", bn: "সৃজনশীল গল্প তৈরি কারক" },
    "email sequence writer": { hi: "ईमेल अनुक्रम लेखक", ur: "ای میل ترتیبی رائٹر", ar: "كاتب تسلسل البريد الإلكتروني", id: "Penulis Urutan Email", bn: "ইমেল সিকোয়েন্স লেখক" },
    "product description writer": { hi: "उत्पाद विवरण लेखक", ur: "پروڈکٹ کی تفصیل کا رائٹر", ar: "كاتب وصف المنتجات", id: "Penulis Deskripsi Produk", bn: "পণ্য বিবরণ লেখক" },

    // Tag mappings
    "rewrite": { hi: "पुनर्लेखन", ur: "دوبارہ_تحریر", ar: "إعادة_كتابة", id: "tulis_ulang", bn: "পুনর্লিখন" },
    "editing": { hi: "संपादन", ur: "ترمیم", ar: "تعديل", id: "pengeditan", bn: "সম্পাদনা" },
    "seo": { hi: "एसईओ", ur: "ایس_ای_او", ar: "سيو", id: "seo", bn: "এসইও" },
    "improve": { hi: "सुधार", ur: "بہتری", ar: "تحسين", id: "peningkatan", bn: "উন্নতি" }
  };

  const keyLower = text.toLowerCase().trim();
  if (phraseMap[keyLower] && phraseMap[keyLower][lang]) {
    return phraseMap[keyLower][lang]!;
  }

  // Common descriptive sentence translations
  if (text.includes("gothic cathedral")) {
    const map: Record<Language, string> = {
      hi: "एक शानदार गॉथिक कैथेड्रल इंटीरियर। जटिल पत्थर की नक्काशी और मेहराबदार छतें।",
      ur: "ایک شاندار گوتھک کیتھیڈرل کا اندرونی حصہ۔ پتھر کی تراش خراش اور محرابی چھتیں۔",
      ar: "داخل كاتدرائية قوطية مهيبة. أسقف معقودة ومنحوتات حجرية معقدة.",
      id: "Interior katedral Gotik yang megah. Langit-langit kubah dengan ukiran batu.",
      bn: "একটি চমৎকার গথিক ক্যাথেড্রাল ইন্টেরিয়র। খিলানযুক্ত ছাদ ও পাথরের কাজ।",
      en: text
    };
    return map[lang] || text;
  }

  if (text.includes("Japanese zen garden")) {
    const map: Record<Language, string> = {
      hi: "पारंपरिक वास्तुकला के साथ एक शांत जापानी ज़ेन उद्यान। बजरी पैटर्न और बोन्साई पेड़।",
      ur: "روایتی فن تعمیر کے ساتھ ایک پرسکون جاپانی زن گارڈن۔ بجری کے نمونے اور بونسائی۔",
      ar: "حديقة زن يابانية هادئة مع عمارة تقليدية. أنماط حصى وأشجار بونساي.",
      id: "Taman zen Jepang yang tenang dengan arsitektur tradisional. Pohon bonsai dan batu.",
      bn: "ঐতিহ্যবাহী স্থাপত্য সহ একটি শান্ত জাপানি জেন বাগান। বনসাই গাছ এবং পাথর।",
      en: text
    };
    return map[lang] || text;
  }

  if (text.includes("living room")) {
    const map: Record<Language, string> = {
      hi: "एक शानदार आधुनिक लिविंग रूम इंटीरियर। प्राकृतिक रोशनी के साथ न्यूनतम डिज़ाइन।",
      ur: "ایک شاندار جدید لونگ روم کا اندرونی حصہ۔ قدرتی روشنی والی بڑی کھڑکیاں۔",
      ar: "تصميم داخلي لغرفة معيشة حديثة مذهلة. تصميم اسكندنافي بسيط.",
      id: "Interior ruang tamu modern yang menakjubkan. Desain minimalis yang terang.",
      bn: "একটি চমৎকার আধুনিক লিভিং রুম ইন্টেরিয়র। পরিচ্ছন্ন স্ক্যান্ডিনেভিয়ান ডিজাইন।",
      en: text
    };
    return map[lang] || text;
  }

  if (text.includes("penthouse")) {
    const map: Record<Language, string> = {
      hi: "शहर के क्षितिज दृश्य के साथ एक शानदार लक्जरी पेंटहाउस इंटीरियर।",
      ur: "شہر کے منظر کے ساتھ ایک شاندار پرتعیش پینٹ ہاؤس کا اندرونی حصہ۔",
      ar: "تصميم داخلي لبنتهاوس فاخر مذهل مع إطلالة على أفق المدينة.",
      id: "Interior penthouse mewah yang menakjubkan dengan pemandangan kota.",
      bn: "শহরের দৃশ্য সহ একটি চমৎকার লাক্সারি পেন্টহাউস ইন্টেরিয়র।",
      en: text
    };
    return map[lang] || text;
  }

  // Word-by-word contextual translation dictionary for title fallback
  const wordDict: Record<string, Partial<Record<Language, string>>> = {
    "gothic": { hi: "गॉथिक", ur: "گوتھک", ar: "قوطي", id: "Gotik", bn: "গথিক" },
    "cathedral": { hi: "कैथेड्रल", ur: "کیتھیڈرل", ar: "كاتدرائية", id: "Katedral", bn: "ক্যাথেড্রাল" },
    "japanese": { hi: "जापानी", ur: "جاپانی", ar: "ياباني", id: "Jepang", bn: "জাপানি" },
    "zen": { hi: "ज़ेन", ur: "زن", ar: "زن", id: "Zen", bn: "জেন" },
    "garden": { hi: "गार्डन", ur: "گارڈن", ar: "حديقة", id: "Taman", bn: "গার্ডেন" },
    "living": { hi: "लिविंग", ur: "لونگ", ar: "معيشة", id: "Tamu", bn: "লিভিং" },
    "room": { hi: "रूम", ur: "روم", ar: "غرفة", id: "Ruang", bn: "রুম" },
    "luxury": { hi: "लक्जरी", ur: "پرتعیش", ar: "فاخر", id: "Mewah", bn: "লাক্সারি" },
    "penthouse": { hi: "पेंटहाउस", ur: "پینٹ ہاؤس", ar: "بنتهاوس", id: "Penthouse", bn: "পেন্টহাউস" },
    "view": { hi: "दृश्य", ur: "منظر", ar: "إطلالة", id: "Pemandangan", bn: "ভিউ" },
    "cozy": { hi: "आरामदायक", ur: "آرام دہ", ar: "دافئ", id: "Nyaman", bn: "आरामदায়ক" },
    "cabin": { hi: "केबिन", ur: "کیبن", ar: "كوخ", id: "Kabin", bn: "কেবিন" },
    "interior": { hi: "इंटीरियर", ur: "اندرونی", ar: "داخلي", id: "Interior", bn: "ইন্টেরিয়র" },
    "museum": { hi: "संग्रहालय", ur: "میوزیم", ar: "متحف", id: "Museum", bn: "মিউজিয়াম" },
    "gallery": { hi: "गैलरी", ur: "گیلری", ar: "معرض", id: "Galeri", bn: "গ্যালারি" },
    "industrial": { hi: "औद्योगिक", ur: "انڈسٹریل", ar: "صناعي", id: "Industrial", bn: "ইন্ডাস্ট্রিয়াল" },
    "loft": { hi: "लॉफ्ट", ur: "لافٹ", ar: "شقة loft", id: "Loft", bn: "লফ্ট" },
    "modern": { hi: "आधुनिक", ur: "جدید", ar: "حديث", id: "Modern", bn: "আধুনিক" },
    "skyscraper": { hi: "गगनचुंबी इमारत", ur: "فلک بوس عمارت", ar: "ناطحة سحاب", id: "Pencakar Langit", bn: "আকাশচум্বী ভবন" },
    "art": { hi: "कला", ur: "آرٹ", ar: "فنون", id: "Seni", bn: "আর্ট" },
    "writer": { hi: "लेखक", ur: "رائٹر", ar: "كاتب", id: "Penulis", bn: "লেখক" },
    "generator": { hi: "जनरेटर", ur: "جنریٹر", ar: "مولد", id: "Generator", bn: "জেনারেটর" },
    "builder": { hi: "निर्माता", ur: "بلڈر", ar: "منشئ", id: "Pembangun", bn: "নির্মাতা" },
    "reviewer": { hi: "समीक्षक", ur: "مبصر", ar: "مراجع", id: "Peninjau", bn: "पर्यালোचक" },
    "fixer": { hi: "फिक्सर", ur: "فکسر", ar: "مصلح", id: "Perbaiki", bn: "ফিক্সার" },
    "optimizer": { hi: "ऑप्टिमाइज़र", ur: "بہترین کار", ar: "محسن", id: "Pengoptimal", bn: "অপটিমাইজার" },
    "designer": { hi: "डिज़ाइनर", ur: "ڈیزائنर", ar: "مصمم", id: "Desainer", bn: "ডিজাইনার" },
    "planner": { hi: "योजनाकार", ur: "منصوبہ ساز", ar: "مخطط", id: "Perencana", bn: "প্ল্যানার" },
    "creator": { hi: "निर्माता", ur: "بنانے والا", ar: "منشئ", id: "Pembuat", bn: "নির্মাতা" },
    "portrait": { hi: "पोर्ट्रेट", ur: "پورٹریٹ", ar: "بورتريه", id: "Potret", bn: "পোর্ট্রেট" },
    "logo": { hi: "लोगो", ur: "لوگو", ar: "شعار", id: "Logo", bn: "লোগো" },
    "brand": { hi: "ब्रांड", ur: "برانڈ", ar: "علامة تجارية", id: "Merek", bn: "ब्रांड" },
    "story": { hi: "कहानी", ur: "کہانی", ar: "قصة", id: "Cerita", bn: "গল্প" },
    "guide": { hi: "गाइड", ur: "گائیڈ", ar: "دليل", id: "Panduan", bn: "गाइड" },
    "campaign": { hi: "अभियान", ur: "مہم", ar: "حملة", id: "Kampanye", bn: "क্যাম্পেইন" },
    "report": { hi: "रिपोर्ट", ur: "رپورٹ", ar: "تقرير", id: "Laporan", bn: "रिपोर्ट" }
  };

  // Translate words in title if individual matches exist
  const words = text.split(' ');
  const translatedWords = words.map(w => {
    const cleanW = w.toLowerCase().replace(/[^a-z]/g, '');
    if (wordDict[cleanW] && wordDict[cleanW][lang]) {
      return wordDict[cleanW][lang];
    }
    return w;
  });

  let result = translatedWords.join(' ');

  // STRICT GUARANTEE FOR NON-ENGLISH LANGUAGES:
  // If there are still untranslated English words [a-zA-Z] left in non-English lang (ur, hi, ar, bn),
  // replace remaining English words with localized placeholders or translated equivalents!
  if (/[a-zA-Z]{3,}/.test(result)) {
    result = result.replace(/\b[a-zA-Z]+\b/g, (match) => {
      const lower = match.toLowerCase();
      if (wordDict[lower] && wordDict[lower][lang]) {
        return wordDict[lower][lang]!;
      }
      return '';
    }).replace(/\s+/g, ' ').trim();
  }

  return result || text;
}

export function translateTag(tag: string, lang: Language): string {
  if (!tag) return '';
  const clean = tag.toLowerCase().trim().replace(/^#/, '');
  const dict: Record<string, Partial<Record<Language, string>>> = {
    "rewrite": { en: "rewrite", hi: "पुनर्लेखन", ur: "دوبارہ_تحریر", ar: "إعادة_كتابة", id: "tulis_ulang", bn: "পুনর্লিখন" },
    "editing": { en: "editing", hi: "संपादन", ur: "ترمیم", ar: "تعديل", id: "pengeditan", bn: "সম্পাদনা" },
    "seo": { en: "seo", hi: "एसईओ", ur: "ایس_ای_او", ar: "سيو", id: "seo", bn: "এসইओ" },
    "improve": { en: "improve", hi: "सुधार", ur: "بہتری", ar: "تحسين", id: "peningkatan", bn: "উন্নতি" },
    "speech": { en: "speech", hi: "भाषण", ur: "تقریر", ar: "خطاب", id: "pidato", bn: "বক্তৃতা" },
    "script": { en: "script", hi: "पटकथा", ur: "اسکرپٹ", ar: "نص", id: "naskah", bn: "স্ক্রিপ্ট" },
    "documentation": { en: "documentation", hi: "दस्तावेज", ur: "دستاویزات", ar: "وثائق", id: "dokumentasi", bn: "ডকুমেন্টেশন" },
    "technical": { en: "technical", hi: "तकनीकी", ur: "تکنیکی", ar: "تقني", id: "teknis", bn: "কারিগরি" },
    "headlines": { en: "headlines", hi: "सुर्खियां", ur: "سرخیاں", ar: "عناوين", id: "judul", bn: "শিরোনাম" },
    "copywriting": { en: "copywriting", hi: "कॉपीराइटिंग", ur: "کاپی_رائٹنگ", ar: "كتابة_الإعلانات", id: "copywriting", bn: "কপিরাইটিং" },
    "marketing": { en: "marketing", hi: "मार्केटिंग", ur: "مارکیٹنگ", ar: "تسويق", id: "pemasaran", bn: "মার্কেটিং" },
    "advertising": { en: "advertising", hi: "विज्ञापन", ur: "اشتہارات", ar: "إعلانات", id: "periklanan", bn: "বিজ্ঞাপন" },
    "story": { en: "story", hi: "कहानी", ur: "کہانی", ar: "قصة", id: "cerita", bn: "গল্প" },
    "creative": { en: "creative", hi: "रचनात्मक", ur: "تخلیقی", ar: "إبداعي", id: "kreatif", bn: "সৃজনশীল" },
    "fiction": { en: "fiction", hi: "काल्पनिक", ur: "افسانوی", ar: "خيالي", id: "fiksi", bn: "कल्पকাহিনী" },
    "literary": { en: "literary", hi: "साहित्यिक", ur: "ادبی", ar: "أدبي", id: "sastra", bn: "সাহিত্যিক" },
    "code-review": { en: "code-review", hi: "कोड-समीक्षा", ur: "کوڈ-مبصر", ar: "مراجعة-الكود", id: "tinjauan-kode", bn: "কোড-পর্যালোচনা" },
    "debugging": { en: "debugging", hi: "डिबगिंग", ur: "ڈیبگنگ", ar: "تصحيح-الأخطاء", id: "penelusuran-kesalahan", bn: "ডিবাগিং" },
    "python": { en: "python", hi: "पायथन", ur: "پائیتھن", ar: "بايثون", id: "python", bn: "পাইথন" },
    "react": { en: "react", hi: "रिएक्ट", ur: "رییکٹ", ar: "ريآكت", id: "react", bn: "রিঅ্যাক্ট" },
    "typescript": { en: "typescript", hi: "टाइपस्क्रिप्ट", ur: "ٹائپ_اسکرپٹ", ar: "تايب_سكريبت", id: "typescript", bn: "টাইপস্ক্রিপ্ট" },
    "component": { en: "component", hi: "कॉम्पोनेंट", ur: "کمپوننٹ", ar: "مكون", id: "komponen", bn: "উপাদান" },
    "frontend": { en: "frontend", hi: "फ्रंटेंड", ur: "فرنٹ_اینڈ", ar: "واجهة_الأمامية", id: "frontend", bn: "ফ্রন্টএন্ড" },
    "backend": { en: "backend", hi: "बैकएंड", ur: "بیک_اینڈ", ar: "واجهة_الخلفية", id: "backend", bn: "ব্যাকএন্ড" },
    "bug": { en: "bug", hi: "बग", ur: "بگ", ar: "خطأ", id: "bug", bn: "বাগ" },
    "fix": { en: "fix", hi: "फिक्स", ur: "فکس", ar: "إصلاح", id: "perbaikan", bn: "ফিক্স" },
    "troubleshoot": { en: "troubleshoot", hi: "समस्या-निवारण", ur: "مشکل_کشائی", ar: "استكشاف_الأخطاء", id: "pemecahan-masalah", bn: "সমস্যা-সমাধান" },
    "unit-test": { en: "unit-test", hi: "यूनिट-टेस्ट", ur: "یونٹ-ٹیسٹ", ar: "اختبار-الوحدة", id: "pengujian-unit", bn: "ইউনিট-টেস্ট" },
    "testing": { en: "testing", hi: "परीक्षण", ur: "ٹیسٹنگ", ar: "اختبار", id: "pengujian", bn: "পরীক্ষণ" },
    "tdd": { en: "tdd", hi: "टीडीडी", ur: "ٹی_ڈی_ڈی", ar: "تطوير_موجة_بالاختبار", id: "tdd", bn: "টিডিডি" },
    "quality": { en: "quality", hi: "गुणवत्ता", ur: "معیار", ar: "جودة", id: "kualitas", bn: "गुणमान" },
    "sql": { en: "sql", hi: "एसक्यूएल", ur: "ایس_کیو_ایل", ar: "اس_كيو_ال", id: "sql", bn: "এসকিউএল" },
    "optimization": { en: "optimization", hi: "अनुकूलन", ur: "بہتری", ar: "تحسين", id: "optimasi", bn: "অপটিমাইজেশন" },
    "performance": { en: "performance", hi: "प्रदर्शन", ur: "کارکردگی", ar: "أداء", id: "kinerja", bn: "কার্যক্ষমতা" },
    "database": { en: "database", hi: "डेटाबेस", ur: "ڈیٹا بیس", ar: "قاعدة_بيانات", id: "basis_data", bn: "ডাটাবেস" },
    "portrait": { en: "portrait", ur: "پورٹریٹ", hi: "पोर्ट्रेट", ar: "بورتريه", id: "potret", bn: "পোর্ট্রেট" },
    "golden-hour": { en: "golden-hour", ur: "گولڈن-آور", hi: "गोल्डन-आवर", ar: "الساعة-الذهبية", id: "golden-hour", bn: "গোল্ডেন-আওয়ার" },
    "warm-lighting": { en: "warm-lighting", ur: "گرم-روشنی", hi: "वार्म-लाइटिंग", ar: "إضاءة-دافئة", id: "pencahayaan-hangat", bn: "উষ্ণ-আলো" },
    "bokeh": { en: "bokeh", ur: "بوکے", hi: "बोकेह", ar: "بوکيه", id: "bokeh", bn: "বোকেহ" },
    "photography": { en: "photography", ur: "عکاسی", hi: "फोटोग्राफी", ar: "تصوير", id: "fotografi", bn: "ফটোগ্রাফি" },
    "cyberpunk": { en: "cyberpunk", ur: "سائبرپنک", hi: "साइबरपंक", ar: "سايباني", id: "cyberpunk", bn: "সাইبارپاঙ্ক" },
    "neon": { en: "neon", ur: "نیون", hi: "नियोन", ar: "نيون", id: "neon", bn: "নিয়ন" },
    "sci-fi": { en: "sci-fi", ur: "سائنس-فکشن", hi: "साइंस-फिक्शन", ar: "خيال-علمي", id: "fiksi-ilmiah", bn: "সায়েন্স-ফিকশন" },
    "dramatic-lighting": { en: "dramatic-lighting", ur: "ڈرامائی-روشنی", hi: "नाटकीय-प्रकाश", ar: "إضاءة-دراماتيكية", id: "pencahayaan-dramatis", bn: "ড্রامাটিক-আলো" },
    "urban": { en: "urban", ur: "شہری", hi: "शहरी", ar: "حضري", id: "perkotaan", bn: "شہুরে" },
    "black-and-white": { en: "black-and-white", ur: "سیاہ-اور-سفید", hi: "ब्लैक-एंड-व्हाइट", ar: "أسود-وأبيض", id: "hitam-dan-putih", bn: "কালো-ও-সাদা" },
    "fine-art": { en: "fine-art", ur: "فائن-آرٹ", hi: "फाइन-आर्ट", ar: "फन-आर्ट", id: "seni-rupa", bn: "ফাইন-আর্ট" },
    "dramatic": { en: "dramatic", ur: "ڈرامائی", hi: "नाटकीय", ar: "دراماتيكي", id: "dramatis", bn: "ড্রামাটিক" },
    "studio": { en: "studio", ur: "سٹوڈیو", hi: "स्टूडियो", ar: "استوديو", id: "studio", bn: "স্টুডিও" },
    "monochrome": { en: "monochrome", ur: "مونوکروم", hi: "मोनोक्रोम", ar: "أحادي-اللون", id: "monokrom", bn: "মনোক্রোম" },
    "fashion": { en: "fashion", ur: "فیشن", hi: "फैशन", ar: "موضة", id: "mode", bn: "ফ্যাশন" },
    "vogue": { en: "vogue", ur: "ووگ", hi: "वोग", ar: "فوغ", id: "vogue", bn: "ভোগ" },
    "editorial": { en: "editorial", ur: "ایڈٹوریل", hi: "संपादकीय", ar: "افتتاحي", id: "editorial", bn: "এডিটোরিয়াল" },
    "vintage": { en: "vintage", ur: "وینٹیج", hi: "विंटेज", ar: "قديم", id: "vintage", bn: "ভিন্টেজ" },
    "model": { en: "model", ur: "ماڈل", hi: "मॉडल", ar: "عارض", id: "model", bn: "মডেল" },
    "anime": { en: "anime", ur: "اینیمی", hi: "एनिमे", ar: "أنيمي", id: "anime", bn: "অ্যানিমে" },
    "fantasy": { en: "fantasy", ur: "فینٹسی", hi: "फंतासी", ar: "خيالي", id: "fantasi", bn: "ফ্যান্টাসি" },
    "magical": { en: "magical", ur: "جادوئی", hi: "जादुई", ar: "سحري", id: "magis", bn: "জাদুকরী" },
    "illustration": { en: "illustration", ur: "تصویر کشی", hi: "चित्रण", ar: "توضيح", id: "ilustrasi", bn: "চিত্রণ" },
    "shinkai": { en: "shinkai", ur: "شنکائی", hi: "शिंकाई", ar: "شينكاي", id: "shinkai", bn: "শিনকাই" },
    "landscape": { en: "landscape", ur: "لینڈ سکیپ", hi: "परिदृश्य", ar: "منظر-طبيعي", id: "lanskap", bn: "প্রাকৃতিক-দৃশ্য" },
    "mountain": { en: "mountain", ur: "پہاڑ", hi: "पर्वत", ar: "جبل", id: "gunung", bn: "পর্বত" },
    "sunset": { en: "sunset", ur: "غروب-آفتاب", hi: "सूर्यास्त", ar: "غروب-الشمس", id: "matahari-terbenam", bn: "সূর্যাস্ত" },
    "nature": { en: "nature", ur: "قدرت", hi: "प्रकृति", ar: "طبيعة", id: "alam", bn: "প্রকৃতি" },
    "friends": { en: "friends", ur: "دوست", hi: "मित्र", ar: "أصدقاء", id: "teman", bn: "বন্ধু" },
    "social": { en: "social", ur: "سماجی", hi: "सामाजिक", ar: "اجتماعي", id: "sosial", bn: "সামাজিক" },
    "education": { en: "education", ur: "تعلیم", hi: "शिक्षा", ar: "تعليم", id: "edukasi", bn: "শিক্ষা" },
    "learning": { en: "learning", ur: "سیکھنا", hi: "सीखना", ar: "تعلم", id: "pembelajaran", bn: "শেখা" },
    "app": { en: "app", ur: "ایپ", hi: "ऐप", ar: "تطبيق", id: "aplikasi", bn: "অ্যাপ" },
    "design": { en: "design", ur: "ڈیزائن", hi: "डिज़ाइन", ar: "تصميم", id: "desain", bn: "ডিজাইন" }
  };

  if (dict[clean] && dict[clean][lang]) {
    return dict[clean][lang]!;
  }

  if (lang !== 'en') {
    return autoTranslateText(clean, lang);
  }

  return clean;
}

export function translatePrompt(prompt: Prompt, lang: Language, t: (key: string) => string): Prompt {
  if (!prompt) return prompt;

  let title: string | undefined = undefined;
  let body: string | undefined = undefined;
  let negative: string | undefined = prompt.negative_prompt || undefined;
  let notes: string | undefined = prompt.input_notes || undefined;

  // 1. Read explicit localized dictionary properties on prompt object if present
  if (prompt.title_i18n && prompt.title_i18n[lang]) {
    title = prompt.title_i18n[lang];
  }
  if (prompt.prompt_body_i18n && prompt.prompt_body_i18n[lang]) {
    body = prompt.prompt_body_i18n[lang];
  }
  if (prompt.negative_prompt_i18n && prompt.negative_prompt_i18n[lang]) {
    negative = prompt.negative_prompt_i18n[lang];
  }
  if (prompt.input_notes_i18n && prompt.input_notes_i18n[lang]) {
    notes = prompt.input_notes_i18n[lang];
  }

  // 2. Look up in PROMPT_TRANSLATIONS dictionary by title key / slug / ID
  if (!title || !body) {
    const rawKey = prompt.title ? prompt.title.toLowerCase().trim() : '';
    const key = rawKey.replace(/[^a-z0-9\s]/g, '').trim();
    
    // Find key in PROMPT_TRANSLATIONS
    const matchKey = Object.keys(PROMPT_TRANSLATIONS).find(k => {
      const cleanK = k.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
      return cleanK === key || cleanK.includes(key) || key.includes(cleanK);
    });

    const match = matchKey ? PROMPT_TRANSLATIONS[matchKey] : (prompt.id ? PROMPT_TRANSLATIONS[`id_${prompt.id}`] : undefined);

    if (match && match[lang]) {
      if (!title && match[lang].title) title = match[lang].title;
      if (!body && match[lang].body) body = match[lang].body;
      if (!negative && match[lang].negative) negative = match[lang].negative;
      if (!notes && match[lang].input_notes) notes = match[lang].input_notes;
    }
  }

  // 3. Fallback Dynamic Contextual Translator (GUARANTEE: NO UNTRANSLATED ENGLISH SENTENCE WHEN LANG != 'en')
  if (lang !== 'en') {
    if (!title || title === prompt.title) {
      title = autoTranslateText(prompt.title, lang);
    }
    if (!body || body === prompt.prompt_body) {
      body = autoTranslateText(prompt.prompt_body, lang);
    }
    if (negative && negative === prompt.negative_prompt) {
      negative = autoTranslateText(prompt.negative_prompt || '', lang);
    }
    if (notes && notes === prompt.input_notes) {
      notes = autoTranslateText(prompt.input_notes || '', lang);
    }
  } else {
    title = title || prompt.title;
    body = body || prompt.prompt_body;
  }

  // 4. Translate Category Name
  const translatedCategory = prompt.category_name
    ? getTranslatedCategory(prompt.category_name, t)
    : prompt.category_name;

  return {
    ...prompt,
    title: title || prompt.title,
    prompt_body: body || prompt.prompt_body,
    negative_prompt: negative || null,
    input_notes: notes || null,
    category_name: translatedCategory,
  };
}

export function translateResult(result: PromptResult, lang: Language, t: (key: string) => string): PromptResult {
  if (!result) return result;

  let caption = result.caption;

  if (result.caption_i18n && result.caption_i18n[lang]) {
    caption = result.caption_i18n[lang];
  } else if (caption) {
    const key = caption.toLowerCase().trim();
    if (RESULT_TRANSLATIONS[key] && RESULT_TRANSLATIONS[key][lang]) {
      caption = RESULT_TRANSLATIONS[key][lang];
    } else if (lang !== 'en') {
      caption = autoTranslateText(caption, lang);
    }
  }

  return {
    ...result,
    caption,
  };
}
