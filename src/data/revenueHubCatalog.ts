export type RevenueHubCategoryKey =
  | 'deed'
  | 'wirasat'
  | 'patwar'
  | 'stamps'
  | 'civic'
  | 'courts'
  | 'calculators'
  | 'property'
  | 'bank_business'
  | 'overseas'
  | 'taxation'
  | 'local_govt'
  | 'employment_hr'
  | 'utilities'
  | 'police_fia'
  | 'family_uc'
  | 'education'
  | 'agriculture'
  | 'govt_complaints';

export type RevenueHubModuleMode =
  | 'iframe'
  | 'calculator'
  | 'survey_calc';

export type RevenueCalculatorTabKey =
  | 'tab-tax'
  | 'tab-area'
  | 'tab-share'
  | 'tab-sharia';

export interface RevenueHubCategoryMeta {
  key: RevenueHubCategoryKey;
  titleUr: string;
  titleEn: string;
  shortTitleUr: string;
  shortTitleEn: string;
  subtitleUr: string;
  subtitleEn: string;
  iconName:
    | 'FileSignature'
    | 'Scale'
    | 'MapPin'
    | 'Stamp'
    | 'Car'
    | 'IdCard'
    | 'Gavel'
    | 'Calculator'
    | 'Home'
    | 'Landmark'
    | 'Globe2'
    | 'Receipt'
    | 'Building2'
    | 'Briefcase'
    | 'FolderOpen';
  accentClass: string;
}

export interface RevenueHubFileItem {
  number: number;
  page: string;
  category: RevenueHubCategoryKey;
  titleUr: string;
  titleEn: string;
  badgeUr: string;
  badgeEn: string;
  descriptionUr: string;
  descriptionEn: string;
  keywords: string[];
  iconName: string;
  mode: RevenueHubModuleMode;
  calculatorTab?: RevenueCalculatorTabKey;
}

export const REVENUE_HUB_CATEGORIES: RevenueHubCategoryMeta[] = [
  {
    key: 'deed',
    titleUr: 'ڈیڈ حکم فائلیں (رجسٹری احکام)',
    titleEn: 'Deed Hukam Files (Registry Orders)',
    shortTitleUr: 'ڈیڈ حکم فائلیں',
    shortTitleEn: 'Deed Hukam Files',
    subtitleUr: 'رجسٹری احکام، بیع نامہ، ہبہ، تبادلہ و چالان 32-A',
    subtitleEn: 'Registry orders, sale, gift, exchange & e-Stamp Challan 32-A',
    iconName: 'FileSignature',
    accentClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'wirasat',
    titleUr: '2. وراثت کے فارمز',
    titleEn: '02. Inheritance & Succession',
    shortTitleUr: 'وراثت فارمز',
    shortTitleEn: 'Inheritance',
    subtitleUr: 'انتقال وراثت، جانشینی سرٹیفکیٹ، ویریفیکیشن و شجرہ نسب',
    subtitleEn: 'Inheritance mutation, succession certificate, verification & family tree',
    iconName: 'Scale',
    accentClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  {
    key: 'patwar',
    titleUr: '3. محکمہ مال و ریونیو امور',
    titleEn: '03. Revenue Department & Land Administration',
    shortTitleUr: 'محکمہ مال و ریونیو',
    shortTitleEn: 'Revenue & Land Admin',
    subtitleUr:
      'محکمہ مال، اراضی ریکارڈ، فرد، انتقال، جمعبندی، خسرہ گرداوری، پٹواری، گرداور، قانونگو، نائب تحصیلدار، تحصیلدار، اسسٹنٹ کمشنر، تقسیم اراضی، حدبراری اور ریونیو اپیلوں کی دستاویزات',
    subtitleEn:
      'Revenue Department, Fard, Mutation, Jamabandi, Khasra Girdawari, Patwari, Girdawar/Kanungo, Tehsildar, Assistant Commissioner (AC), Partition, Demarcation & Revenue Appeals',
    iconName: 'Landmark',
    accentClass: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  },
  {
    key: 'stamps',
    titleUr: '4. گاڑیاں اور معاہدے',
    titleEn: '04. Vehicles & Agreements',
    shortTitleUr: 'گاڑیاں و معاہدے',
    shortTitleEn: 'Vehicles & Agreements',
    subtitleUr: 'گاڑیوں کی خرید و فروخت، بیعانہ، اقساط، ملکیت منتقلی، کرایہ و لیز، کمرشل ٹرانسپورٹ، شراکت، مرمت اور بیاناتِ حلفی',
    subtitleEn: 'Vehicle sale, purchase, Bayana, installments, transfer, rent/lease, commercial hire, finance, repair & affidavits',
    iconName: 'Car',
    accentClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'civic',
    titleUr: '5. شناختی کارڈ و پاسپورٹ دستاویزات',
    titleEn: '05. Identity Card & Passport Documentation',
    shortTitleUr: 'شناختی کارڈ و پاسپورٹ',
    shortTitleEn: 'CNIC & Passport',
    subtitleUr: 'شناختی کارڈ، ب فارم، نادرا، شہریت، پاسپورٹ، شناختی ریکارڈ کی درستگی اور متعلقہ دستاویزات و درخواستیں',
    subtitleEn: 'CNIC, B-Form/CRC, NADRA, citizenship, passport, identity record corrections & related applications',
    iconName: 'IdCard',
    accentClass: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  },
  {
    key: 'courts',
    titleUr: '6. عدالتی و قانونی دستاویزات',
    titleEn: '06. Court & Legal Documentation',
    shortTitleUr: 'عدالتی و قانونی',
    shortTitleEn: 'Court & Legal',
    subtitleUr: 'دیوانی دعویٰ جات، عدالتی درخواستیں، بیاناتِ حلفی، قانونی نوٹسز، خاندانی و فوجداری درخواستیں',
    subtitleEn: 'Court applications & suits, affidavits & bonds, legal notices, family/civil deeds & police complaints',
    iconName: 'Gavel',
    accentClass: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  },
  {
    key: 'calculators',
    titleUr: '7. ٹیکس، فیس، رقبہ و قانونی کیلکولیٹرز',
    titleEn: '07. Tax, Fee, Area & Legal Calculators',
    shortTitleUr: 'قانونی کیلکولیٹرز',
    shortTitleEn: 'Legal Calculators',
    subtitleUr: 'رجسٹری ٹیکس و اسٹامپ فیس، رقبہ و کھاتہ تقسیم، شرعی وراثت، آٹوکیڈ سروے اور قانونی کیلکولیٹرز',
    subtitleEn: 'Registry tax & stamp fees, land area converter, Khata split, Sharia inheritance, CAD survey & legal calculators',
    iconName: 'Calculator',
    accentClass: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  },
  {
    key: 'property',
    titleUr: '1. املاک و جائیداد پورٹل',
    titleEn: '01. Property & Real Estate Hub',
    shortTitleUr: 'املاک و جائیداد',
    shortTitleEn: 'Property & Real Estate',
    subtitleUr:
      'جائیداد کی خرید و فروخت، بیع نامہ، کرایہ نامہ (Rent Agreement)، ٹوکن و بیعانہ معاہدہ اور قبضہ نامہ فائلیں',
    subtitleEn:
      'Property sale & purchase deeds, rent agreements, token & bayana contracts, possession & real estate files',
    iconName: 'Home',
    accentClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'bank_business',
    titleUr: '8. بینک و کاروباری دستاویزات',
    titleEn: '08. Bank & Business Deeds',
    shortTitleUr: 'بینک و کاروبار',
    shortTitleEn: 'Bank & Business',
    subtitleUr: 'بینک اکاؤنٹ، قرض NOC، چیک 489-F، پرونوٹ، کھاتہ، مرابحہ، شراکت داری، دکان و کاروباری معاہدے',
    subtitleEn: 'Bank accounts, loans & NOCs, 489-F cheque notices, pronotes, Khata, Murabaha, partnerships & business agreements',
    iconName: 'Landmark',
    accentClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'overseas',
    titleUr: '9. بیرونِ ملک و امیگریشن دستاویزات',
    titleEn: '09. Overseas & Immigration Documentation',
    shortTitleUr: 'اوورسیز و امیگریشن',
    shortTitleEn: 'Overseas & Immigration',
    subtitleUr: 'ویزا و امیگریشن درخواستیں، بیرونِ ملک ملازمت، اسپانسرشپ، سفر و پاسپورٹ، اوورسیز مختار نامے و خاندانی اسناد',
    subtitleEn: 'Visa & immigration letters, overseas employment, sponsorship, travel/passport declarations, overseas POA & personal records',
    iconName: 'Globe2',
    accentClass: 'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  },
  {
    key: 'taxation',
    titleUr: '10. ٹیکس، ایکسائز و ٹیکسیشن امور',
    titleEn: '10. Taxation, Excise & Income Tax Affairs',
    shortTitleUr: 'ٹیکس و ایکسائز',
    shortTitleEn: 'Taxation & Excise',
    subtitleUr: 'FBR انکم ٹیکس، NTN، سیلز ٹیکس، صوبائی ایکسائز و موٹر وہیکل، پراپرٹی ٹیکس اور ٹیکس اپیلیں (وفاقی و صوبائی)',
    subtitleEn: 'FBR Income Tax, NTN, Sales Tax, Provincial Excise & Motor Vehicle, Property Tax & Tax Appeals (Federal & Provincial)',
    iconName: 'Receipt',
    accentClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'local_govt',
    titleUr: '11. لوکل گورنمنٹ و میونسپل سروسز',
    titleEn: '11. Local Government & Municipal Services',
    shortTitleUr: 'لوکل گورنمنٹ و میونسپل',
    shortTitleEn: 'Local Govt & Municipal',
    subtitleUr: 'میونسپل کمیٹی، کارپوریشن، یونین کونسل، کنٹونمنٹ بورڈ و ڈویلپمنٹ اتھارٹی درخواستیں، بلڈنگ پلان، صفائی، تجاوزات، ٹریڈ لائسنس اور میونسپل اپیلیں',
    subtitleEn: 'Municipal Committee, Corporation, Union Council, Cantonment Board & Development Authority applications, building plans, sanitation, encroachment, trade licenses & appeals',
    iconName: 'Building2',
    accentClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'employment_hr',
    titleUr: '12. ملازمت، لیبر و HR دستاویزات',
    titleEn: '12. Employment, Labour & HR Documentation',
    shortTitleUr: 'ملازمت، لیبر و HR',
    shortTitleEn: 'Employment, Labour & HR',
    subtitleUr: 'ملازمت کے معاہدے، تقرری، استعفیٰ، برطرفی، تنخواہ، ملازمین کے حقوق، سروس ریکارڈ، لیبر قوانین اور اداروں کے HR معاملات سے متعلق تمام دستاویزات',
    subtitleEn: 'Employment contracts, appointment & service records, resignation & termination, salary & financial documents, labour rights & HR management',
    iconName: 'Briefcase',
    accentClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'utilities',
    titleUr: '13. بجلی، گیس و یوٹیلٹی سروسز (WAPDA / SNGPL)',
    titleEn: '13. Electricity, Gas & Utility Services',
    shortTitleUr: 'بجلی، گیس و یوٹیلٹی',
    shortTitleEn: 'Electricity & Gas',
    subtitleUr: 'نیا بجلی/گیس میٹر درخواست، نام تبدیلی، تھری فیز لوڈ بڑھوانا، خراب میٹر/زائد بل درستگی اور بل اقساط کی درخواستیں',
    subtitleEn: 'New electricity & gas meters (WAPDA/LESCO/SNGPL/SSGC), name transfer, load extension, faulty meter review & bill installments',
    iconName: 'Building2',
    accentClass: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  {
    key: 'police_fia',
    titleUr: '14. پولیس، گمشدگی رپٹ و سائبر کرائم (Police & FIA)',
    titleEn: '14. Police, Lost Reports & FIA Cybercrime',
    shortTitleUr: 'پولیس و FIA رپٹ',
    shortTitleEn: 'Police & FIA',
    subtitleUr: 'شناختی کارڈ، پاسپورٹ و موبائل گمشدگی رپٹ، کرایہ دار پولیس ویریفکیشن، FIR/تفتیش درخواست اور FIA سائبر کرائم شکایت',
    subtitleEn: 'Lost CNIC/passport/mobile IMEI police reports, tenant verification, FIR & inquiry applications, and FIA Cybercrime complaints',
    iconName: 'Gavel',
    accentClass: 'bg-slate-100 text-slate-900 border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700',
  },
  {
    key: 'family_uc',
    titleUr: '15. نکاح، طلاق، خلع و فیملی امور (Union Council)',
    titleEn: '15. Nikah, Talaq, Khula & Family Affairs',
    shortTitleUr: 'نکاح، طلاق و فیملی',
    shortTitleEn: 'Family & Union Council',
    subtitleUr: 'طلاق نامہ و نوٹس چیئرمین یونین کونسل، باہمی خلع/مبارات، بچوں کی کفالت و ملاقات معاہدہ، صلح نامہ اور حق مہر/جہیز تصفیہ',
    subtitleEn: 'Written Talaq Nama & UC Section 7 notice, mutual Khula/Mubaraat, child custody & maintenance, family reconciliation & divorce certificate',
    iconName: 'Scale',
    accentClass: 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  },
  {
    key: 'education',
    titleUr: '16. تعلیم، بورڈ اور یونیورسٹی دستاویزات',
    titleEn: '16. Education, Board & University Documents',
    shortTitleUr: 'تعلیم و یونیورسٹی',
    shortTitleEn: 'Education & Degrees',
    subtitleUr: 'نام/ولدیت/تاریخِ پیدائش تصحیح بیانِ حلفی، ڈوپلیکیٹ سند، مائگریشن/NOC، فیس معافی، ڈگری تصدیق اور اسٹڈی گیپ حلف نامہ',
    subtitleEn: 'BISE/University name & DOB correction affidavits, duplicate Sanad, migration NOC, fee concession, degree verification & study gap affidavit',
    iconName: 'Landmark',
    accentClass: 'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  },
  {
    key: 'agriculture',
    titleUr: '17. زراعت اور زرعی زمین ٹھیکہ',
    titleEn: '17. Agriculture & Farm Lease Deeds',
    shortTitleUr: 'زراعت و زمین ٹھیکہ',
    shortTitleEn: 'Agriculture & Farm Lease',
    subtitleUr: 'زرعی زمین ٹھیکہ نامہ، بٹائی معاہدہ، مشترکہ ٹیوب ویل شراکت نامہ، نہری پانی/وارہ بندی درخواست، باغ فروخت اور زرعی مشینری کرایہ',
    subtitleEn: 'Agricultural land lease (Theka Nama), sharecropping (Batai), tubewell partnership, canal Warabandi, orchard sale & tractor hire',
    iconName: 'MapPin',
    accentClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    key: 'govt_complaints',
    titleUr: '18. سرکاری محکمے، عوامی شکایات و شہری حقوق',
    titleEn: "18. Government Departments, Public Complaints & Citizens' Rights",
    shortTitleUr: 'سرکاری محکمے و شکایات',
    shortTitleEn: 'Govt & Complaints',
    subtitleUr: 'سرکاری محکموں کو عمومی درخواستیں، عوامی شکایات، معلومات تک رسائی (RTI)، وفاقی و صوبائی محتسب اور شہری حقوق کی 29 دو لسانی دستاویزات',
    subtitleEn: "General government applications (DC/AC/Commissioner/Chief Secretary/CM/PM Cells), public complaints, Right to Information (RTI), and Federal/Provincial Ombudsman petitions",
    iconName: 'Landmark',
    accentClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
];

export const REVENUE_HUB_FILES: RevenueHubFileItem[] = [
  {
    number: 1,
    page: 'deed.html',
    category: 'deed',
    titleUr: 'ڈیڈ حکم (Deed Hukam)',
    titleEn: 'Deed Hukam Orders',
    badgeUr: 'رجسٹری احکام',
    badgeEn: 'Registry Orders',
    descriptionUr: 'بیع نامہ بیرون حدود کمیٹی حضرو، بیع نامہ بذریعہ مختیار نامہ، ہبہ نامہ جائز وارثان، ہبہ نامہ مختیار نامہ اور فک الرہن کے قانونی احکام۔',
    descriptionEn: 'Legal registry endorsement orders for Sale Deed, POA Sale, Gift Deed to Heirs, and Redemption of Mortgage.',
    keywords: ['ڈیڈ حکم', 'رجسٹری احکام', 'بیع نامہ', 'ہبہ نامہ', 'مختار نامہ', 'فک الرہن', 'deed', 'hukam'],
    iconName: 'FileSignature',
    mode: 'iframe',
  },
  // --- UNPACKED FROM waseeqa.html (9 direct open files) ---
  {
    number: 2,
    page: 'waseeqa.html?cat=sale',
    category: 'property',
    titleUr: 'مکمل بیع نامہ (وثیقہ نویس)',
    titleEn: 'Complete Sale Deed (Waseeqa)',
    badgeUr: 'رجسٹری بیع نامہ',
    badgeEn: 'Sale Deed Registry',
    descriptionUr: 'مکمل بیع نامہ قطعی اراضی و مکان بمعہ فریقین، حدود اربعہ، قیمت و گواہان۔',
    descriptionEn: 'Complete Sale Deed (Bai Nama) draft with parties, boundaries, price and witnesses.',
    keywords: ['بیع نامہ', 'وثیقہ نویس', 'sale deed', 'waseeqa'],
    iconName: 'ScrollText',
    mode: 'iframe',
  },
  {
    number: 3,
    page: 'waseeqa.html?cat=gift',
    category: 'wirasat',
    titleUr: 'مکمل ہبہ نامہ (وثیقہ نویس)',
    titleEn: 'Complete Gift Deed (Hiba Nama)',
    badgeUr: 'رجسٹری ہبہ نامہ',
    badgeEn: 'Gift Deed Registry',
    descriptionUr: 'مکمل ہبہ نامہ بلا عوض بمعہ ایجاب و قبول اور حوالگی قبضہ۔',
    descriptionEn: 'Complete Gift Deed (Hiba Nama) with declaration, acceptance and possession handover.',
    keywords: ['ہبہ نامہ', 'وثیقہ نویس', 'gift deed', 'hiba'],
    iconName: 'ScrollText',
    mode: 'iframe',
  },
  {
    number: 4,
    page: 'waseeqa.html?cat=exchange',
    category: 'property',
    titleUr: 'تبادلہ نامہ (وثیقہ نویس)',
    titleEn: 'Exchange Deed (Tabadla Nama)',
    badgeUr: 'تبادلہ جائیداد',
    badgeEn: 'Property Exchange Deed',
    descriptionUr: 'باہمی تبادلہ نامہ اراضی و مکان بمعہ دونوں جائیدادوں کی مکمل تفصیل۔',
    descriptionEn: 'Mutual Exchange Deed (Tabadla Nama) for land and property swap.',
    keywords: ['تبادلہ نامہ', 'exchange deed', 'tabadla'],
    iconName: 'ScrollText',
    mode: 'iframe',
  },
  {
    number: 5,
    page: 'waseeqa.html?cat=poa',
    category: 'property',
    titleUr: 'مختار نامہ عام / خاص (وثیقہ نویس)',
    titleEn: 'Power of Attorney (General / Special)',
    badgeUr: 'مختار نامہ عام و خاص',
    badgeEn: 'General & Special POA',
    descriptionUr: 'مختار نامہ عام اور مختار نامہ خاص برائے جائیداد، عدالت و بینک امور۔',
    descriptionEn: 'General and Special Power of Attorney (Mukhtar Nama Aam/Khas).',
    keywords: ['مختار نامہ', 'مختار نامہ عام', 'مختار نامہ خاص', 'poa', 'mukhtar nama'],
    iconName: 'FileSignature',
    mode: 'iframe',
  },
  {
    number: 6,
    page: 'waseeqa.html?cat=court',
    category: 'courts',
    titleUr: 'ضمانت / سپرداری / راضی نامہ (وثیقہ)',
    titleEn: 'Bail / Superdari / Compromise Deed',
    badgeUr: 'عدالتی وثیقہ',
    badgeEn: 'Court Bond & Compromise',
    descriptionUr: 'عدالتی ضمانت نامہ، سپرداری اور باہمی راضی نامہ کا مکمل فارمیٹ۔',
    descriptionEn: 'Bail bond, superdari and mutual compromise deed draft.',
    keywords: ['ضمانت', 'سپردداری', 'راضی نامہ', 'compromise', 'court'],
    iconName: 'Gavel',
    mode: 'iframe',
  },
  {
    number: 7,
    page: 'waseeqa.html?cat=relinquish',
    category: 'wirasat',
    titleUr: 'دستبرداری / فیملی سیٹلمنٹ نامہ',
    titleEn: 'Relinquishment / Family Settlement Deed',
    badgeUr: 'دستبرداری و خاندانی تقسیم',
    badgeEn: 'Relinquishment & Settlement',
    descriptionUr: 'دستبرداری حقِ ملکیت و وراثت اور باہمی فیملی سیٹلمنٹ نامہ۔',
    descriptionEn: 'Relinquishment of inheritance/property share and family settlement deed.',
    keywords: ['دستبرداری', 'فیملی سیٹلمنٹ', 'relinquishment', 'dastbardari'],
    iconName: 'Handshake',
    mode: 'iframe',
  },
  {
    number: 8,
    page: 'waseeqa.html?cat=revoke',
    category: 'property',
    titleUr: 'ابطال / منسوخی نامہ (وثیقہ)',
    titleEn: 'Revocation / Cancellation Deed',
    badgeUr: 'ابطال مختار نامہ و معاہدہ',
    badgeEn: 'Revocation & Cancellation',
    descriptionUr: 'ابطال مختار نامہ اور منسوخی معاہدہ یا دستاویز کا قانونی فارمیٹ۔',
    descriptionEn: 'Legal revocation of Power of Attorney and cancellation of prior deeds.',
    keywords: ['ابطال', 'منسوخی', 'revocation', 'cancellation'],
    iconName: 'ScrollText',
    mode: 'iframe',
  },
  {
    number: 9,
    page: 'waseeqa.html?cat=mortgage',
    category: 'property',
    titleUr: 'رہن نامہ / فک الرہن (وثیقہ)',
    titleEn: 'Mortgage & Redemption Deed (Rahn / Fak-ul-Rahn)',
    badgeUr: 'رہن و فک الرہن',
    badgeEn: 'Mortgage & Redemption',
    descriptionUr: 'رہن نامہ جائیداد اور قرض ادائیگی کے بعد فک الرہن کی دستاویز۔',
    descriptionEn: 'Property mortgage deed and redemption of mortgage after repayment.',
    keywords: ['رہن نامہ', 'فک الرہن', 'mortgage', 'redemption'],
    iconName: 'Landmark',
    mode: 'iframe',
  },
  {
    number: 10,
    page: 'waseeqa.html?cat=estamp',
    category: 'property',
    titleUr: 'ای-اسٹامپ چالان 32-A سلپ',
    titleEn: 'e-Stamp Challan 32-A Slip',
    badgeUr: 'چالان 32-A فیس سلپ',
    badgeEn: 'Punjab e-Stamp Challan',
    descriptionUr: 'رجسٹری اور اسٹامپ ڈیوٹی کے لیے ای-اسٹامپ چالان 32-A کی تیار سلپ۔',
    descriptionEn: 'Printable Punjab e-Stamp Challan 32-A preparation slip.',
    keywords: ['چالان 32-A', 'ای-اسٹامپ', 'challan', 'estamp'],
    iconName: 'Stamp',
    mode: 'iframe',
  },
  // --- INHERITANCE & MAPS STANDALONE FILES ---
  {
    number: 11,
    page: 'wirasat.html',
    category: 'wirasat',
    titleUr: 'وراثت فائل (درخواست + بیان حلفی + پرفارماز)',
    titleEn: 'Inheritance Mutation File (6 Pages)',
    badgeUr: '۶ صفحات — درخواست، حلف و ویریفیکیشن',
    badgeEn: '6 Pages · Application, Oath & Verification',
    descriptionUr: 'درخواست انتقال وراثت، بیان حلفی اور ۴ وراثت ویریفیکیشن پرفارماز (ARC، پٹواری، نمبردار، تحصیلدار)۔',
    descriptionEn: 'Unified 6-page inheritance mutation packet: application, affidavit, Rule 37-CC ARC, Patwari, Lambardar, and Tehsildar orders.',
    keywords: ['وراثت', 'انتقال وراثت', 'بیان حلفی', 'Rule 37-CC', 'ARC', 'wirasat'],
    iconName: 'Scale',
    mode: 'iframe',
  },
  {
    number: 12,
    page: 'succession.html',
    category: 'wirasat',
    titleUr: 'جانشینی سرٹیفکیٹ فائل (بینک و پنشن وراثت)',
    titleEn: 'Succession Certificate File (4 Pages)',
    badgeUr: '۴ صفحات — عدالت و نادرا SFU',
    badgeEn: '4 Pages · Court & NADRA SFU',
    descriptionUr: 'بینک رقم، پنشن و منقولہ وراثت کے لیے درخواست جانشینی بمعہ جدولِ اثاثہ جات، بیان حلفی و NOC ورثاء۔',
    descriptionEn: 'Bank balance, pension & movable asset succession petition with heir schedule, affidavit, NOC & notice.',
    keywords: ['جانشینی', 'بینک', 'پنشن', 'نادرا SFU', 'succession'],
    iconName: 'Landmark',
    mode: 'iframe',
  },
  {
    number: 13,
    page: 'shajra.html',
    category: 'wirasat',
    titleUr: 'تصویری شجرہ نسب (Family Tree)',
    titleEn: 'Visual Family Tree (Shajra Nasab)',
    badgeUr: 'لکیروں والا چارٹ',
    badgeEn: 'Interactive SVG Pedigree Chart',
    descriptionUr: 'انتقالِ وراثت کے لیے باقاعدہ خاندانی شجرہ نسب چارٹ (A4 / Landscape پرنٹ)۔',
    descriptionEn: 'Generate lined Shajra Nasab family lineage trees with deceased branch nodes.',
    keywords: ['شجرہ نسب', 'کرسی نامہ', 'shajra', 'family tree'],
    iconName: 'GitFork',
    mode: 'iframe',
  },
  {
    number: 14,
    page: 'ilif.html',
    category: 'patwar',
    titleUr: 'نقشہ الف (خانہ ۱ تا ۲۰)',
    titleEn: 'Naqsha Alif (Columns 1–20 Form)',
    badgeUr: 'الگ انٹری فارم + ایکسل',
    badgeEn: 'Structured Form + Excel Export',
    descriptionUr: 'نقشہ الف کے تمام اصل خانوں (۱ تا ۲۰) کے مطابق ڈیٹا انٹری، خودکار حساب و ایکسل ایکسپورٹ۔',
    descriptionEn: 'Official 20-column Naqsha Alif data entry with automatic area shortfall calculations.',
    keywords: ['نقشہ الف', 'تقسیم اراضی', 'کھیوٹ', 'naqsha alif'],
    iconName: 'Table2',
    mode: 'iframe',
  },
  {
    number: 15,
    page: 'be.html',
    category: 'patwar',
    titleUr: 'نقشہ ب (خانہ ۱ تا ۱۱)',
    titleEn: 'Naqsha Bay (Columns 1–11 Form)',
    badgeUr: 'الگ انٹری فارم + میزان',
    badgeEn: 'Partition Allocation Sheet',
    descriptionUr: 'نقشہ ب کے تمام اصل خانوں (۱ تا ۱۱) کے مطابق ڈیٹا انٹری، خودکار میزان و ایکسل ایکسپورٹ۔',
    descriptionEn: 'Official 11-column Naqsha Bay co-sharer allocation form with automatic totals.',
    keywords: ['نقشہ ب', 'بابت تقسیم', 'naqsha bay'],
    iconName: 'TableProperties',
    mode: 'iframe',
  },
  {
    number: 16,
    page: 'taqseem.html',
    category: 'patwar',
    titleUr: 'تقسیم اراضی فائل و نقشہ جیم',
    titleEn: 'Land Partition File & Naqsha Jeem',
    badgeUr: 'دفعہ 135، حلف، نقشہ ج و سند',
    badgeEn: 'Sec 135, Oath, Naqsha J & Sanad',
    descriptionUr: 'مکمل تقسیم اراضی فائل: درخواست زیر دفعہ 135، بیان حلفی، نقشہ جیم اور سند تقسیم۔',
    descriptionEn: 'Complete Sec 135 Land Revenue partition application, affidavit, Naqsha Jeem & Sanad.',
    keywords: ['تقسیم اراضی', 'نقشہ جیم', 'دفعہ 135', 'taqseem', 'partition'],
    iconName: 'Map',
    mode: 'iframe',
  },
  // --- UNPACKED FROM patwar_files.html (4 direct open files) ---
  {
    number: 17,
    page: 'patwar_files.html?mode=fardbadar',
    category: 'patwar',
    titleUr: 'فرد بدر فائل (درستگی ریکارڈ اراضی)',
    titleEn: 'Fard Badar File (Land Record Correction)',
    badgeUr: '۳ صفحات — درخواست + حلف + رپورٹ پٹواری',
    badgeEn: '3-Page Patwar Packet',
    descriptionUr: 'درستگی اندراج ریکارڈ اراضی (فرد بدر) کی مکمل ۳ صفحاتی فائل مع بیان حلفی و رپورٹ پٹواری۔',
    descriptionEn: 'Complete 3-page Fard Badar land record correction application, affidavit and Patwari report.',
    keywords: ['فرد بدر', 'درستگی ریکارڈ', 'پٹواری', 'fard badar'],
    iconName: 'FolderOpen',
    mode: 'iframe',
  },
  {
    number: 18,
    page: 'patwar_files.html?mode=nishandehi',
    category: 'patwar',
    titleUr: 'نشان دہی و حد براری فائل (دفعہ 117)',
    titleEn: 'Demarcation / Nishandehi File (Sec 117)',
    badgeUr: '۳ صفحات — دفعہ 117 ریونیو ایکٹ',
    badgeEn: '3-Page Sec 117 Packet',
    descriptionUr: 'نشان دہی اراضی و حد براری زیر دفعہ 117 کی مکمل ۳ صفحاتی فائل۔',
    descriptionEn: '3-page Demarcation (Nishandehi) under Section 117 Land Revenue Act.',
    keywords: ['نشان دہی', 'حد براری', 'دفعہ 117', 'nishandehi', 'demarcation'],
    iconName: 'MapPin',
    mode: 'iframe',
  },
  {
    number: 19,
    page: 'patwar_files.html?mode=girdawari',
    category: 'patwar',
    titleUr: 'درستگی خسرہ گرداوری فائل',
    titleEn: 'Khasra Girdawari Correction File',
    badgeUr: '۳ صفحات — گرداوری و کاشت درستگی',
    badgeEn: '3-Page Girdawari Packet',
    descriptionUr: 'خسرہ گرداوری و اندراج کاشت کی درستگی کی مکمل ۳ صفحاتی پٹوار فائل۔',
    descriptionEn: '3-page Khasra Girdawari correction application, affidavit and field report.',
    keywords: ['گرداوری', 'خسرہ گرداوری', 'girdawari'],
    iconName: 'FolderOpen',
    mode: 'iframe',
  },
  {
    number: 20,
    page: 'patwar_files.html?mode=section175',
    category: 'patwar',
    titleUr: 'ازالہ ناجائز قبضہ / بے دخلی (دفعہ 175)',
    titleEn: 'Eviction / Illegal Possession File (Sec 175)',
    badgeUr: '۳ صفحات — دفعہ 175 ریونیو ایکٹ',
    badgeEn: '3-Page Sec 175 Packet',
    descriptionUr: 'ازالہ ناجائز قبضہ و بے دخلی زیر دفعہ 175 ریونیو ایکٹ کی مکمل ۳ صفحاتی فائل۔',
    descriptionEn: '3-page Eviction / Removal of Encroachment under Section 175 Land Revenue Act.',
    keywords: ['بے دخلی', 'ناجائز قبضہ', 'دفعہ 175', 'eviction', 'section 175'],
    iconName: 'ShieldAlert',
    mode: 'iframe',
  },
  // --- UNPACKED FROM intiqal_ztbl.html (4 direct open files) ---
  {
    number: 21,
    page: 'intiqal_ztbl.html?mode=intiqal',
    category: 'patwar',
    titleUr: 'فائل تصدیق انتقال (بیع / ہبہ / تبادلہ)',
    titleEn: 'Mutation Verification File (Intiqal)',
    badgeUr: '۳ صفحات — انتقال بیع، ہبہ و تبادلہ',
    badgeEn: '3-Page Intiqal Packet',
    descriptionUr: 'تصدیق انتقال بیع، ہبہ یا تبادلہ کی مکمل ۳ صفحاتی ریونیو فائل۔',
    descriptionEn: '3-page Mutation (Intiqal) attestation application, affidavit and Tehsildar proforma.',
    keywords: ['انتقال', 'تصدیق انتقال', 'intiqal', 'mutation'],
    iconName: 'Building2',
    mode: 'iframe',
  },
  {
    number: 22,
    page: 'intiqal_ztbl.html?mode=ztbl',
    category: 'patwar',
    titleUr: 'زرعی بینک (ZTBL) پاس بک و غیر مکفول سرٹیفکیٹ',
    titleEn: 'ZTBL Agricultural Passbook & Non-Encumbrance',
    badgeUr: '۳ صفحات — زرعی بینک قرضہ فائل',
    badgeEn: '3-Page ZTBL Packet',
    descriptionUr: 'زرعی ترقیاتی بینک (ZTBL) قرضہ کے لیے پاس بک و غیر مکفول سرٹیفکیٹ کی مکمل فائل۔',
    descriptionEn: '3-page ZTBL passbook issuance and non-encumbrance certificate file.',
    keywords: ['زرعی بینک', 'پاس بک', 'غیر مکفول', 'ZTBL'],
    iconName: 'Landmark',
    mode: 'iframe',
  },
  {
    number: 23,
    page: 'intiqal_ztbl.html?mode=fakr',
    category: 'patwar',
    titleUr: 'فک الرہن / بینک قرضہ کلیئرنس انتقال',
    titleEn: 'Mortgage Redemption / Bank Loan Clearance Intiqal',
    badgeUr: '۳ صفحات — فک الرہن بینک',
    badgeEn: '3-Page Bank Redemption Packet',
    descriptionUr: 'بینک قرضہ ادائیگی کے بعد اراضی فک الرہن و انتقال کلیئرنس کی ۳ صفحاتی فائل۔',
    descriptionEn: '3-page Bank loan clearance and redemption of mortgage mutation packet.',
    keywords: ['فک الرہن', 'بینک قرضہ', 'کلیئرنس', 'redemption'],
    iconName: 'Building2',
    mode: 'iframe',
  },
  {
    number: 24,
    page: 'intiqal_ztbl.html?mode=arccnic',
    category: 'patwar',
    titleUr: 'ARC ریکارڈ درستگی / CNIC لنکنگ و نقل فرد',
    titleEn: 'ARC Record Correction & CNIC Linking File',
    badgeUr: '۳ صفحات — اراضی ریکارڈ سینٹر',
    badgeEn: '3-Page ARC / ADLR Packet',
    descriptionUr: 'اراضی ریکارڈ سینٹر (ARC/ADLR) میں شناختی کارڈ لنکنگ و کمپیوٹرائزڈ ریکارڈ درستگی فائل۔',
    descriptionEn: '3-page Arazi Record Center CNIC linking and computerized land record correction packet.',
    keywords: ['ARC', 'ADLR', 'CNIC لنکنگ', 'نقل فرد'],
    iconName: 'IdCard',
    mode: 'iframe',
  },
  // --- UNPACKED FROM stamps.html (13 direct open files) ---
  {
    number: 25,
    page: 'stamps.html?cat=bayana',
    category: 'property',
    titleUr: 'اقرار نامہ بیعانہ (+ رسید بیعانہ)',
    titleEn: 'Bayana Agreement & Receipt (Stamp)',
    badgeUr: 'اسٹامپ پیپر بیعانہ',
    badgeEn: 'Stamp Paper Bayana',
    descriptionUr: 'جائیداد خرید و فروخت کا اقرار نامہ بیعانہ مع ادائیگی رسید و شرائط۔',
    descriptionEn: 'Property sale Bayana agreement with advance payment receipt on stamp paper.',
    keywords: ['بیعانہ', 'اقرار نامہ بیعانہ', 'رسید', 'bayana'],
    iconName: 'Stamp',
    mode: 'iframe',
  },
  {
    number: 26,
    page: 'stamps.html?cat=installment',
    category: 'property',
    titleUr: 'ایڈوانس و اقساط پلان اقرار نامہ',
    titleEn: 'Advance & Installment Plan Agreement',
    badgeUr: 'اسٹامپ اقساط معاہدہ',
    badgeEn: 'Installment Payment Agreement',
    descriptionUr: 'پلاٹ، مکان، گاڑی یا سولر کی اقساط پر خریداری کا اقرار نامہ و شیڈول۔',
    descriptionEn: 'Installment sale agreement with down payment and monthly schedule.',
    keywords: ['اقساط', 'ایڈوانس', 'installment'],
    iconName: 'Stamp',
    mode: 'iframe',
  },
  {
    number: 27,
    page: 'stamps.html?cat=rent',
    category: 'property',
    titleUr: 'کرایہ داری معاہدہ + پولیس اندراج فارم',
    titleEn: 'Rent Agreement + Police Verification Form',
    badgeUr: 'مکان / دکان کرایہ نامہ',
    badgeEn: 'House / Shop Tenancy + Police Form',
    descriptionUr: 'مکان یا دکان کا کرایہ نامہ بمعہ پنجاب کرایہ داری پولیس اندراج فارم۔',
    descriptionEn: 'Residential/commercial rent deed along with tenant police verification form.',
    keywords: ['کرایہ داری', 'کرایہ نامہ', 'پولیس فارم', 'rent'],
    iconName: 'Home',
    mode: 'iframe',
  },
  {
    number: 28,
    page: 'stamps.html?cat=vehicle',
    category: 'stamps',
    titleUr: 'گاڑی / موٹر سائیکل بیع نامہ (اسٹامپ)',
    titleEn: 'Vehicle / Bike Sale Agreement (Stamp)',
    badgeUr: 'گاڑی خرید و فروخت',
    badgeEn: 'Vehicle Sale Receipt & Stamp',
    descriptionUr: 'کار، موٹر سائیکل یا ٹریکٹر خرید و فروخت کا مکمل اسٹامپ بیع نامہ و رسید۔',
    descriptionEn: 'Vehicle/motorbike sale agreement with chassis, engine and transfer terms.',
    keywords: ['گاڑی', 'موٹر سائیکل', 'بیع نامہ گاڑی', 'vehicle'],
    iconName: 'Stamp',
    mode: 'iframe',
  },
  {
    number: 29,
    page: 'stamps.html?cat=affidavits',
    category: 'civic',
    titleUr: 'بیاناتِ حلفی (اسٹامپ سینٹر)',
    titleEn: 'General Stamp Paper Affidavits',
    badgeUr: 'اسٹامپ بیانِ حلفی',
    badgeEn: 'Stamp Paper Oath Drafts',
    descriptionUr: 'روزمرہ سرکاری و نجی کاموں کے لیے اسٹامپ پیپر پر بیاناتِ حلفی۔',
    descriptionEn: 'Everyday general stamp paper affidavits for civil and official matters.',
    keywords: ['بیان حلفی', 'اسٹامپ', 'affidavit'],
    iconName: 'ShieldCheck',
    mode: 'iframe',
  },
  {
    number: 30,
    page: 'stamps.html?cat=patwar',
    category: 'patwar',
    titleUr: 'پٹوار و ZTBL درخواستیں (اسٹامپ)',
    titleEn: 'Patwar & ZTBL Stamp Applications',
    badgeUr: 'ریونیو درخواستیں',
    badgeEn: 'Revenue & ZTBL Forms',
    descriptionUr: 'پٹوار خانہ، فرد، انتقال اور زرعی بینک سے متعلق اسٹامپ درخواستیں۔',
    descriptionEn: 'Stamp paper applications for Patwar, Fard, Mutation and ZTBL.',
    keywords: ['پٹوار', 'ZTBL', 'درخواست', 'patwar'],
    iconName: 'FolderOpen',
    mode: 'iframe',
  },
  {
    number: 31,
    page: 'stamps.html?cat=legal',
    category: 'courts',
    titleUr: 'لیگل نوٹس و عدالتی اسٹامپ',
    titleEn: 'Legal Notice & Court Stamp Drafts',
    badgeUr: 'قانونی نوٹس و عدالت',
    badgeEn: 'Legal Notice & Court',
    descriptionUr: 'قانونی نوٹس، چیک ڈس آنر نوٹس اور عدالتی درخواستوں کے اسٹامپ فارمیٹس۔',
    descriptionEn: 'Legal notices and court-related stamp drafts.',
    keywords: ['لیگل نوٹس', 'عدالت', 'legal notice'],
    iconName: 'Gavel',
    mode: 'iframe',
  },
  {
    number: 32,
    page: 'stamps.html?cat=contracts',
    category: 'bank_business',
    titleUr: 'ٹھیکہ، شراکت و تعمیراتی معاہدہ',
    titleEn: 'Construction, Partnership & Trade Contract',
    badgeUr: 'ٹھیکہ و شراکت داری',
    badgeEn: 'Construction & Partnership',
    descriptionUr: 'تعمیراتی ٹھیکہ، کاروباری شراکت داری اور زرعی ٹھیکہ کے اسٹامپ معاہدے۔',
    descriptionEn: 'Construction contract, business partnership and lease stamp agreements.',
    keywords: ['ٹھیکہ', 'شراکت', 'تعمیر', 'contract', 'partnership'],
    iconName: 'Handshake',
    mode: 'iframe',
  },
  {
    number: 33,
    page: 'stamps.html?cat=family',
    category: 'wirasat',
    titleUr: 'طلاق، خلع و فیملی اسٹامپ',
    titleEn: 'Talaq, Khula & Family Stamp Deeds',
    badgeUr: 'خاندانی دستاویزات',
    badgeEn: 'Matrimonial & Family Deeds',
    descriptionUr: 'طلاق نامہ، خلع، نان نفقہ و فیملی راضی نامہ کے اسٹامپ فارمیٹس۔',
    descriptionEn: 'Talaq, Khula, maintenance and family settlement stamp drafts.',
    keywords: ['طلاق', 'خلع', 'فیملی', 'talaq', 'khula'],
    iconName: 'Scale',
    mode: 'iframe',
  },
  {
    number: 34,
    page: 'stamps.html?cat=english',
    category: 'civic',
    titleUr: 'انگریزی اسٹامپ و NOC فارمیٹس',
    titleEn: 'English Stamp Paper & NOC Drafts',
    badgeUr: 'English Stamp & NOC',
    badgeEn: 'English Affidavits & NOCs',
    descriptionUr: 'انگریزی زبان میں بیاناتِ حلفی، NOC اور انڈرٹیکنگ کے اسٹامپ فارمیٹس۔',
    descriptionEn: 'English language stamp paper affidavits, NOCs and undertakings.',
    keywords: ['انگریزی اسٹامپ', 'NOC', 'english stamp'],
    iconName: 'Languages',
    mode: 'iframe',
  },
  {
    number: 35,
    page: 'stamps.html?cat=cover',
    category: 'civic',
    titleUr: 'کلائنٹ فائل کور (File Cover)',
    titleEn: 'Client Case / Registry File Cover',
    badgeUr: 'پرنٹ ایبل فائل کور',
    badgeEn: 'Printable File Cover Sheet',
    descriptionUr: 'رجسٹری، انتقال یا عدالتی کیس کے لیے خوبصورت پرنٹ ایبل فائل کور۔',
    descriptionEn: 'Printable front file cover for registry, mutation or court case files.',
    keywords: ['فائل کور', 'file cover'],
    iconName: 'FileBadge',
    mode: 'iframe',
  },
  {
    number: 36,
    page: 'stamps.html?cat=gov',
    category: 'local_govt',
    titleUr: 'TMA، میونسپل NOC، گمشدگی و سرکاری درخواستیں',
    titleEn: 'TMA Map/NOC, Lost Report & Municipal Applications',
    badgeUr: 'TMA، میونسپل و تھانہ رپٹ',
    badgeEn: 'TMA, Municipal & Official Apps',
    descriptionUr: 'TMA نقشہ/میٹر NOC، میونسپل درخواستیں، دستاویز گمشدگی رپٹ اور متعلقہ سرکاری درخواستیں۔',
    descriptionEn: 'TMA map/utility NOC, municipal applications, lost document report and government office applications.',
    keywords: ['TMA', 'میونسپل', 'گمشدگی', 'سرکاری درخواست', 'municipal'],
    iconName: 'Building2',
    mode: 'iframe',
  },
  {
    number: 37,
    page: 'stamps.html?cat=checklist',
    category: 'civic',
    titleUr: 'مطلوبہ کاغذات پرچی (Document Checklist)',
    titleEn: 'Required Documents Client Slip',
    badgeUr: 'کلائنٹ پرچی',
    badgeEn: 'Printable Client Slip',
    descriptionUr: 'رجسٹری، انتقال، وراثت یا ڈومیسائل کے لیے کلائنٹ کو دینے والی مطلوبہ کاغذات کی پرچی۔',
    descriptionEn: 'Printable required documents checklist slip for clients.',
    keywords: ['پرچی', 'مطلوبہ کاغذات', 'checklist'],
    iconName: 'Table2',
    mode: 'iframe',
  },
  // --- UNPACKED FROM pakistan_affidavits.html (10 direct open files) ---
  {
    number: 38,
    page: 'pakistan_affidavits.html?cat=nadra',
    category: 'civic',
    titleUr: 'بیاناتِ حلفی: نادرا و شناختی کارڈ (۵)',
    titleEn: 'Affidavits: NADRA & CNIC (5 Types)',
    badgeUr: 'نادرا حلف نامے',
    badgeEn: '5 NADRA Affidavits',
    descriptionUr: 'نادرا نام، ولدیت، تاریخ پیدائش، گمشدہ CNIC اور خاندانی اندراج کے ۵ بیاناتِ حلفی۔',
    descriptionEn: '5 NADRA affidavits for CNIC, name/DOB correction and family registration.',
    keywords: ['نادرا', 'شناختی کارڈ', 'بیان حلفی', 'nadra affidavit'],
    iconName: 'IdCard',
    mode: 'iframe',
  },
  {
    number: 39,
    page: 'pakistan_affidavits.html?cat=education',
    category: 'civic',
    titleUr: 'بیاناتِ حلفی: تعلیم، بورڈ و HEC (۱۱)',
    titleEn: 'Affidavits: Education, BISE & HEC (11 Types)',
    badgeUr: 'تعلیمی حلف نامے',
    badgeEn: '11 Education & HEC Affidavits',
    descriptionUr: 'بورڈ، یونیورسٹی، HEC، رزلٹ اویٹنگ، گمشدہ سند و داخلہ کے ۱۱ بیاناتِ حلفی۔',
    descriptionEn: '11 affidavits for BISE, HEC, result awaiting, lost degree and university admission.',
    keywords: ['تعلیم', 'بورڈ', 'HEC', 'BISE', 'education affidavit'],
    iconName: 'ShieldCheck',
    mode: 'iframe',
  },
  {
    number: 40,
    page: 'pakistan_affidavits.html?cat=property',
    category: 'property',
    titleUr: 'بیاناتِ حلفی: اراضی، میٹر و سوسائٹی (۷)',
    titleEn: 'Affidavits: Land, DHA & Housing Society (7 Types)',
    badgeUr: 'اراضی و سوسائٹی حلف نامے',
    badgeEn: '7 Property & Society Affidavits',
    descriptionUr: 'اراضی، پلاٹ، ہاؤسنگ سوسائٹی، DHA اور ملکیت کے ۷ بیاناتِ حلفی۔',
    descriptionEn: '7 affidavits for land ownership, DHA, housing societies and plot transfers.',
    keywords: ['اراضی', 'سوسائٹی', 'DHA', 'property affidavit'],
    iconName: 'Home',
    mode: 'iframe',
  },
  {
    number: 41,
    page: 'pakistan_affidavits.html?cat=overseas',
    category: 'overseas',
    titleUr: 'بیاناتِ حلفی: پاسپورٹ، امیگریشن و اوورسیز (۵)',
    titleEn: 'Affidavits: Passport, Immigration & Overseas (5 Types)',
    badgeUr: 'پاسپورٹ و ویزا حلف نامے',
    badgeEn: '5 Passport & Visa Affidavits',
    descriptionUr: 'پاسپورٹ، گمشدگی پاسپورٹ، ویزا، اسپانسرشپ اور امیگریشن کے ۵ بیاناتِ حلفی۔',
    descriptionEn: '5 affidavits for passport, visa, sponsorship and immigration.',
    keywords: ['پاسپورٹ', 'امیگریشن', 'اوورسیز', 'passport affidavit'],
    iconName: 'Globe2',
    mode: 'iframe',
  },
  {
    number: 42,
    page: 'pakistan_affidavits.html?cat=employment',
    category: 'civic',
    titleUr: 'بیاناتِ حلفی: ملازمت و پنشن (۴)',
    titleEn: 'Affidavits: Employment & Pension (4 Types)',
    badgeUr: 'ملازمت و پنشن حلف نامے',
    badgeEn: '4 Job & Pension Affidavits',
    descriptionUr: 'سرکاری/نجی ملازمت، عدمِ ملازمت، پنشن اور سروس سے متعلق ۴ بیاناتِ حلفی۔',
    descriptionEn: '4 affidavits for government/private jobs, unemployment and pension.',
    keywords: ['ملازمت', 'پنشن', 'employment affidavit'],
    iconName: 'ShieldCheck',
    mode: 'iframe',
  },
  {
    number: 43,
    page: 'pakistan_affidavits.html?cat=police',
    category: 'stamps',
    titleUr: 'بیاناتِ حلفی: گاڑی، ایکسائز و پولیس (۴)',
    titleEn: 'Affidavits: Vehicle, Excise & Police (4 Types)',
    badgeUr: 'گاڑی و ایکسائز حلف نامے',
    badgeEn: '4 Excise & Police Affidavits',
    descriptionUr: 'گاڑی ٹرانسفر، گمشدہ فائل/نمبر پلیٹ، ایکسائز اور پولیس کے ۴ بیاناتِ حلفی۔',
    descriptionEn: '4 affidavits for vehicle transfer, lost book, excise and police reports.',
    keywords: ['گاڑی', 'ایکسائز', 'پولیس', 'excise affidavit'],
    iconName: 'ShieldAlert',
    mode: 'iframe',
  },
  {
    number: 44,
    page: 'pakistan_affidavits.html?cat=bank',
    category: 'bank_business',
    titleUr: 'بیاناتِ حلفی: بینک و زکوٰۃ CZ-50 (۴)',
    titleEn: 'Affidavits: Bank & Zakat CZ-50 (4 Types)',
    badgeUr: 'بینک و CZ-50 حلف نامے',
    badgeEn: '4 Bank & Zakat Affidavits',
    descriptionUr: 'بینک اکاؤنٹ، زکوٰۃ استثنیٰ فارم CZ-50 اور مالی معاملات کے ۴ بیاناتِ حلفی۔',
    descriptionEn: '4 affidavits for bank accounts, Zakat exemption CZ-50 and banking matters.',
    keywords: ['بینک', 'زکوٰۃ', 'CZ-50', 'bank affidavit'],
    iconName: 'Landmark',
    mode: 'iframe',
  },
  {
    number: 45,
    page: 'pakistan_affidavits.html?cat=courts',
    category: 'courts',
    titleUr: 'بیاناتِ حلفی: عدالتی، ضمانت و فیملی (۴)',
    titleEn: 'Affidavits: Court, Surety & Family (4 Types)',
    badgeUr: 'عدالتی و فیملی حلف نامے',
    badgeEn: '4 Court & Family Affidavits',
    descriptionUr: 'عدالتی کارروائی، ضمانت، شادی/طلاق اور خاندانی معاملات کے ۴ بیاناتِ حلفی۔',
    descriptionEn: '4 affidavits for court cases, surety bonds and family proceedings.',
    keywords: ['عدالتی', 'ضمانت', 'فیملی', 'court affidavit'],
    iconName: 'Gavel',
    mode: 'iframe',
  },
  {
    number: 46,
    page: 'pakistan_affidavits.html?cat=departments',
    category: 'civic',
    titleUr: 'بیاناتِ حلفی: بجلی، گیس، PTA و FBR (۱۱)',
    titleEn: 'Affidavits: Electricity, Gas, PTA & FBR (11 Types)',
    badgeUr: 'محکمہ جاتی حلف نامے',
    badgeEn: '11 Utility, PTA & FBR Affidavits',
    descriptionUr: 'بجلی، سوئی گیس، FBR، PTA اور دیگر سرکاری محکمہ جات کے ۱۱ بیاناتِ حلفی۔',
    descriptionEn: '11 affidavits for WAPDA, SNGPL, FBR, PTA and utility departments.',
    keywords: ['بجلی', 'گیس', 'FBR', 'PTA', 'department affidavit'],
    iconName: 'Zap',
    mode: 'iframe',
  },
  {
    number: 47,
    page: 'pakistan_affidavits.html?cat=undertakings',
    category: 'civic',
    titleUr: 'ٹینڈر، میڈیکل و انڈرٹیکنگز (۸)',
    titleEn: 'Tender, Medical & Official Undertakings (8 Types)',
    badgeUr: '۸ انڈرٹیکنگ فارمیٹس',
    badgeEn: '8 Undertakings',
    descriptionUr: 'سرکاری ٹینڈر، میڈیکل، تعلیمی و کاروباری ۸ مکمل انڈرٹیکنگز۔',
    descriptionEn: '8 formal undertakings for tenders, medical surety and official compliance.',
    keywords: ['ٹینڈر', 'میڈیکل', 'انڈرٹیکنگ', 'undertaking'],
    iconName: 'ShieldCheck',
    mode: 'iframe',
  },
  // --- UNPACKED FROM agreements.html (6 direct open files) ---
  {
    number: 48,
    page: 'agreements.html?mode=loan',
    category: 'bank_business',
    titleUr: 'اقرار نامہ قرضہ / لین دین و پرو نوٹ',
    titleEn: 'Loan Agreement & Promissory Note',
    badgeUr: 'قرضہ حسنہ و پرو نوٹ',
    badgeEn: 'Loan & Pronote',
    descriptionUr: 'قرضہ حسنہ، مالی لین دین اور پرو نوٹ کا مکمل قانونی معاہدہ۔',
    descriptionEn: 'Personal/business loan agreement with promissory note and repayment schedule.',
    keywords: ['قرضہ', 'لین دین', 'پرو نوٹ', 'loan', 'pronote'],
    iconName: 'Handshake',
    mode: 'iframe',
  },
  {
    number: 49,
    page: 'agreements.html?mode=business',
    category: 'bank_business',
    titleUr: 'معاہدہ خرید و فروخت کاروبار / پگڑی',
    titleEn: 'Business / Shop Goodwill & Pagri Sale Agreement',
    badgeUr: 'کاروبار و دکان پگڑی',
    badgeEn: 'Business & Pagri Sale',
    descriptionUr: 'چلتے کاروبار یا دکان کی فروخت، سامان اور پگڑی کی منتقلی کا معاہدہ۔',
    descriptionEn: 'Running business/shop sale, inventory transfer and goodwill/pagri agreement.',
    keywords: ['کاروبار', 'دکان', 'پگڑی', 'business sale', 'pagri'],
    iconName: 'Building2',
    mode: 'iframe',
  },
  {
    number: 50,
    page: 'agreements.html?mode=employment',
    category: 'bank_business',
    titleUr: 'معاہدہ ملازمت و سروس بانڈ (NDA)',
    titleEn: 'Employment Contract & Service Bond (NDA)',
    badgeUr: 'ملازمت و رازداری معاہدہ',
    badgeEn: 'HR Contract & NDA',
    descriptionUr: 'ملازمت، تنخواہ، شرائطِ سروس اور رازداری (NDA) کا مکمل معاہدہ۔',
    descriptionEn: 'Employment contract, service bond and confidentiality agreement.',
    keywords: ['ملازمت', 'سروس بانڈ', 'NDA', 'employment'],
    iconName: 'Handshake',
    mode: 'iframe',
  },
  {
    number: 51,
    page: 'agreements.html?mode=committee',
    category: 'bank_business',
    titleUr: 'معاہدہ کمیٹی / بی سی ضمانت',
    titleEn: 'Committee / BC Guarantee Agreement',
    badgeUr: 'کمیٹی ضمانت نامہ',
    badgeEn: 'Committee Surety',
    descriptionUr: 'کمیٹی / بی سی رقم کی وصولی اور باقی اقساط کی ادائیگی کا ضمانتی معاہدہ۔',
    descriptionEn: 'Committee / BC payout receipt and remaining installment guarantee deed.',
    keywords: ['کمیٹی', 'بی سی', 'ضمانت', 'committee'],
    iconName: 'Handshake',
    mode: 'iframe',
  },
  {
    number: 52,
    page: 'agreements.html?mode=arbitration',
    category: 'courts',
    titleUr: 'معاہدہ ثالثی و صلح نامہ',
    titleEn: 'Arbitration & Compromise Settlement Agreement',
    badgeUr: 'ثالثی و باہمی صلح',
    badgeEn: 'Arbitration & Settlement',
    descriptionUr: 'تنازعات کے حل کے لیے تقرری ثالث اور باہمی صلح نامہ کا مکمل معاہدہ۔',
    descriptionEn: 'Arbitration appointment and mutual dispute compromise settlement deed.',
    keywords: ['ثالثی', 'صلح نامہ', 'arbitration', 'settlement'],
    iconName: 'Scale',
    mode: 'iframe',
  },
  {
    number: 53,
    page: 'agreements.html?mode=supply',
    category: 'bank_business',
    titleUr: 'معاہدہ سولر / مشینری و سروس ٹھیکہ',
    titleEn: 'Solar / Machinery Supply & Service Contract',
    badgeUr: 'سولر و مشینری ٹھیکہ',
    badgeEn: 'Solar & Machinery Contract',
    descriptionUr: 'سولر سسٹم، مشینری سپلائی، تنصیب اور وارنٹی کا مکمل ٹھیکہ معاہدہ۔',
    descriptionEn: 'Solar panel/machinery supply, installation and warranty contract.',
    keywords: ['سولر', 'مشینری', 'ٹھیکہ', 'solar', 'supply'],
    iconName: 'Zap',
    mode: 'iframe',
  },
  // --- UNPACKED FROM family_property_files.html (4 direct open files) ---
  {
    number: 54,
    page: 'family_property_files.html?mode=possession',
    category: 'property',
    titleUr: 'قبضہ نامہ و حوالگی جائیداد فائل',
    titleEn: 'Possession Handover File (Dakhal Nama)',
    badgeUr: '۳ صفحات — حوالگی قبضہ',
    badgeEn: '3-Page Possession Packet',
    descriptionUr: 'جائیداد کا باقاعدہ قبضہ نامہ (دخلی نامہ)، بیان حلفی و گواہان رپورٹ۔',
    descriptionEn: '3-page property possession handover memo (Dakhal Nama) with affidavit.',
    keywords: ['قبضہ نامہ', 'دخلی نامہ', 'possession', 'dakhal nama'],
    iconName: 'Home',
    mode: 'iframe',
  },
  {
    number: 55,
    page: 'family_property_files.html?mode=easement',
    category: 'property',
    titleUr: 'مشترکہ راستہ، دیوار و آبپاشی معاہدہ',
    titleEn: 'Shared Passage, Wall & Irrigation Agreement',
    badgeUr: '۳ صفحات — حقِ آسائش',
    badgeEn: '3-Page Easement Packet',
    descriptionUr: 'مشترکہ گلی/راستہ، مشترکہ دیوار اور زرعی آبپاشی (کھال) کا معاہدہ۔',
    descriptionEn: '3-page easement agreement for shared passage, boundary wall and water channel.',
    keywords: ['مشترکہ راستہ', 'دیوار', 'آبپاشی', 'easement'],
    iconName: 'Map',
    mode: 'iframe',
  },
  {
    number: 56,
    page: 'family_property_files.html?mode=nocconsent',
    category: 'wirasat',
    titleUr: 'رضامندی نامہ / NOC (پاسپورٹ، ویزا، پراپرٹی)',
    titleEn: 'Consent Deed / Family NOC (Passport, Visa, Property)',
    badgeUr: '۳ صفحات — رضامندی و NOC',
    badgeEn: '3-Page Family NOC Packet',
    descriptionUr: 'پاسپورٹ، بیرونِ ملک سفر، ویزا یا پراپرٹی کے لیے خاندانی رضامندی نامہ و NOC۔',
    descriptionEn: '3-page family consent and NOC packet for passport, travel or property.',
    keywords: ['رضامندی نامہ', 'NOC', 'پاسپورٹ', 'consent'],
    iconName: 'ShieldCheck',
    mode: 'iframe',
  },
  {
    number: 57,
    page: 'family_property_files.html?mode=sponsorship',
    category: 'bank_business',
    titleUr: 'کفالت نامہ و مالی ضمانت فائل',
    titleEn: 'Financial Sponsorship & Guarantee File',
    badgeUr: '۳ صفحات — کفالت و ضمانت',
    badgeEn: '3-Page Sponsorship Packet',
    descriptionUr: 'تعلیمی، ویزا یا خاندانی اخراجات کے لیے کفالت نامہ و مالی ضمانت فائل۔',
    descriptionEn: '3-page financial sponsorship and support guarantee file.',
    keywords: ['کفالت نامہ', 'مالی ضمانت', 'sponsorship'],
    iconName: 'Handshake',
    mode: 'iframe',
  },
  // --- STANDALONE PT-1 HOUSE SALE ---
  {
    number: 58,
    page: 'house_sale_pt1.html',
    category: 'property',
    titleUr: 'معاہدہ بیع مکان — PT-1 پراپرٹی',
    titleEn: 'House Sale Agreement – PT-1 Property',
    badgeUr: '۹ دفعات، حدود اربعہ و PT-1 منتقلی',
    badgeEn: 'PT-1 · Title Warranty & Mutation',
    descriptionUr: 'رہائشی مکان کی فروخت کا مکمل دو لسانی معاہدہ بیع بمعہ PT-1 نمبر، حدود اربعہ و ضمانتِ ملکیت۔',
    descriptionEn: 'Complete residential House Sale Agreement for PT-1 property with boundaries & title warranty.',
    keywords: ['معاہدہ بیع مکان', 'PT-1', 'بیع نامہ مکان', 'house sale'],
    iconName: 'Building2',
    mode: 'iframe',
  },
  // --- UNPACKED FROM civic_nadra_uc.html (4 direct open files) ---
  {
    number: 59,
    page: 'civic_nadra_uc.html?mode=nadra',
    category: 'civic',
    titleUr: 'نادرا کوائف درستگی (نام / ولدیت / پیدائش)',
    titleEn: 'NADRA Correction File (Name / Father / DOB)',
    badgeUr: '۳ صفحات + اخبار اشتہار',
    badgeEn: '3-Page NADRA Correction Packet',
    descriptionUr: 'نادرا ریکارڈ میں نام، ولدیت یا تاریخ پیدائش درستگی کی مکمل ۳ صفحاتی فائل و اخبار اشتہار۔',
    descriptionEn: '3-page NADRA name, parentage and DOB correction file with newspaper notice.',
    keywords: ['نادرا', 'درستگی نام', 'ولدیت', 'nadra correction'],
    iconName: 'IdCard',
    mode: 'iframe',
  },
  {
    number: 60,
    page: 'civic_nadra_uc.html?mode=talaq',
    category: 'wirasat',
    titleUr: 'مکمل طلاق نامہ و یونین کونسل نوٹس (دفعہ 7)',
    titleEn: 'Complete Talaq Nama & UC Notice (Sec 7)',
    badgeUr: '۳ صفحات — دفعہ 7 مسلم فیملی لاز',
    badgeEn: '3-Page Talaq & UC Sec 7 Packet',
    descriptionUr: 'طلاق نامہ، چیئرمین یونین کونسل نوٹس زیر دفعہ 7 اور بیان حلفی کی مکمل ۳ صفحاتی فائل۔',
    descriptionEn: '3-page Talaq Nama, Union Council Chairman notice u/s 7 MFLO and affidavit.',
    keywords: ['طلاق نامہ', 'یونین کونسل', 'دفعہ 7', 'talaq'],
    iconName: 'Scale',
    mode: 'iframe',
  },
  {
    number: 61,
    page: 'civic_nadra_uc.html?mode=second_marriage',
    category: 'wirasat',
    titleUr: 'دوسری شادی اجازت نامہ فائل (دفعہ 6)',
    titleEn: 'Second Marriage Permission File (Sec 6)',
    badgeUr: '۳ صفحات — دفعہ 6 اجازت نامہ',
    badgeEn: '3-Page Sec 6 Permission Packet',
    descriptionUr: 'دوسری شادی کے لیے ثالثی کونسل درخواست و پہلی بیوی کا اجازت نامہ زیر دفعہ 6۔',
    descriptionEn: '3-page Arbitration Council application and first wife consent u/s 6 MFLO.',
    keywords: ['دوسری شادی', 'اجازت نامہ', 'دفعہ 6', 'second marriage'],
    iconName: 'Scale',
    mode: 'iframe',
  },
  {
    number: 62,
    page: 'civic_nadra_uc.html?mode=income_unmarried',
    category: 'civic',
    titleUr: 'آمدن، بے روزگاری و غیر شادی شدہ سرٹیفکیٹ',
    titleEn: 'Income, Unemployment & Unmarried Certificate',
    badgeUr: '۳ صفحات — سرکاری سرٹیفکیٹس',
    badgeEn: '3-Page Civic Certificate Packet',
    descriptionUr: 'ماہانہ آمدن، بے روزگاری یا غیر شادی شدہ ہونے کا سرٹیفکیٹ و بیان حلفی فائل۔',
    descriptionEn: '3-page income, unemployment and unmarried status certificate packet.',
    keywords: ['آمدن سرٹیفکیٹ', 'بے روزگاری', 'غیر شادی شدہ', 'income certificate'],
    iconName: 'FileBadge',
    mode: 'iframe',
  },
  // --- UNPACKED FROM english_sothat_certificates.html (4 direct open files) ---
  {
    number: 63,
    page: 'english_sothat_certificates.html?mode=to_whom',
    category: 'civic',
    titleUr: 'To Whom It May Concern / "So That" سرٹیفکیٹ',
    titleEn: 'To Whom It May Concern / So That Certificate',
    badgeUr: 'انگریزی سرٹیفکیٹ',
    badgeEn: 'English Official Certificate',
    descriptionUr: 'سفارت خانوں، بینکوں اور سرکاری دفاتر کے لیے انگریزی To Whom It May Concern سرٹیفکیٹ۔',
    descriptionEn: 'Formal English To Whom It May Concern / So That verification certificate.',
    keywords: ['To Whom', 'So That', 'انگریزی سرٹیفکیٹ'],
    iconName: 'Languages',
    mode: 'iframe',
  },
  {
    number: 64,
    page: 'english_sothat_certificates.html?mode=same_person_en',
    category: 'civic',
    titleUr: 'انگریزی بیانِ حلفی (One & Same Person)',
    titleEn: 'English One & Same Person Affidavit',
    badgeUr: 'نام / ہجے / DOB درستگی',
    badgeEn: 'Name / Spelling Discrepancy Oath',
    descriptionUr: 'مختلف دستاویزات میں نام یا ہجے کے فرق کے لیے انگریزی One & Same Person بیان حلفی۔',
    descriptionEn: 'English One & Same Person affidavit for spelling or name discrepancies.',
    keywords: ['One & Same Person', 'انگریزی بیان حلفی', 'spelling'],
    iconName: 'Languages',
    mode: 'iframe',
  },
  {
    number: 65,
    page: 'english_sothat_certificates.html?mode=shahadat',
    category: 'civic',
    titleUr: 'اردو شہادت نامہ و تصدیق گواہان',
    titleEn: 'Urdu Witness Verification (Shahadat Nama)',
    badgeUr: 'شہادت نامہ معززین',
    badgeEn: 'Urdu Witness Declaration',
    descriptionUr: 'شناخت، رہائش یا نام کی تصدیق کے لیے اردو شہادت نامہ و تصدیق گواہان۔',
    descriptionEn: 'Urdu witness verification declaration (Shahadat Nama) signed by notables.',
    keywords: ['شہادت نامہ', 'گواہان', 'shahadat nama'],
    iconName: 'ShieldCheck',
    mode: 'iframe',
  },
  {
    number: 66,
    page: 'english_sothat_certificates.html?mode=undertaking_en',
    category: 'civic',
    titleUr: 'انگریزی Undertaking، ضمانت و اسپانسرشپ',
    titleEn: 'English Undertaking, Guarantee & Sponsorship',
    badgeUr: 'English Undertaking',
    badgeEn: 'Visa & Financial Undertaking',
    descriptionUr: 'بیرونِ ملک سفر، تعلیم اور مالی ذمہ داری کے لیے انگریزی Undertaking و Sponsorship۔',
    descriptionEn: 'Formal English undertaking, guarantee and visa sponsorship letter.',
    keywords: ['Undertaking', 'Sponsorship', 'انگریزی ضمانت'],
    iconName: 'Globe2',
    mode: 'iframe',
  },
  // --- STANDALONE DOMICILE & LATE ENTRY ---
  {
    number: 67,
    page: 'domicile.html',
    category: 'civic',
    titleUr: 'ڈومیسائل فائل (Domicile File 7+1 Pages)',
    titleEn: 'Complete Domicile File (7+1 Pages)',
    badgeUr: 'Form P، P-1، حلف نامہ و رسید',
    badgeEn: 'Form P, P-1, Oath, Report & Receipt',
    descriptionUr: 'ڈومیسائل کی مکمل 7+1 صفحاتی فائل (Form P، P-1، انگلش حلف نامہ، آفس رپورٹ، نقشہ و رسید)۔',
    descriptionEn: 'Single-form complete Domicile file generator including Form P, P-1, English oath & site map.',
    keywords: ['ڈومیسائل', 'Form P', 'Form P-1', 'domicile'],
    iconName: 'FileBadge',
    mode: 'iframe',
  },
  {
    number: 68,
    page: 'late_entry.html',
    category: 'local_govt',
    titleUr: 'پیدائش / وفات رجسٹریشن و لیٹ اندراج فائل (یونین کونسل)',
    titleEn: 'Birth & Death Late Registration File (5 Pages — UC)',
    badgeUr: 'یونین کونسل و CRMS انٹری فارم',
    badgeEn: '5 Pages · Union Council & CRMS Packet',
    descriptionUr: 'یونین کونسل میں پیدائش و وفات کی نارمل و لیٹ اندراج درخواست، انٹری فارم، بیان حلفی اور نمبردار رپورٹ۔',
    descriptionEn: 'Union Council & CRMS birth/death late registration application, entry form & affidavit.',
    keywords: ['پیدائش', 'وفات', 'لیٹ اندراج', 'یونین کونسل', 'CRMS', 'birth', 'death', 'union council'],
    iconName: 'Baby',
    mode: 'iframe',
  },
  // --- UNPACKED FROM utilities_bijli_gas.html (6 direct open files) ---
  {
    number: 69,
    page: 'utilities_bijli_gas.html?mode=new_elec',
    category: 'civic',
    titleUr: 'نیا بجلی میٹر فارم و بیانِ حلفی (WAPDA/DISCO)',
    titleEn: 'New Electricity Meter Application & Affidavit',
    badgeUr: 'IESCO / LESCO / MEPCO / WAPDA',
    badgeEn: 'New Electricity Connection',
    descriptionUr: 'نئے بجلی میٹر کنکشن کے لیے درخواست فارم، بیانِ حلفی اور ضروری کوائف۔',
    descriptionEn: 'New electricity meter connection application and stamp paper affidavit.',
    keywords: ['بجلی میٹر', 'نیا میٹر', 'WAPDA', 'IESCO', 'LESCO'],
    iconName: 'Zap',
    mode: 'iframe',
  },
  {
    number: 70,
    page: 'utilities_bijli_gas.html?mode=new_gas',
    category: 'civic',
    titleUr: 'نیا سوئی گیس میٹر فارم و انڈرٹیکنگ (SNGPL/SSGC)',
    titleEn: 'New Sui Gas Meter Application & Undertaking',
    badgeUr: 'SNGPL / SSGC نیا کنکشن',
    badgeEn: 'New Sui Gas Connection',
    descriptionUr: 'نئے سوئی گیس میٹر کنکشن کی درخواست اور لازمی انڈرٹیکنگ۔',
    descriptionEn: 'New Sui Gas meter connection application and undertaking.',
    keywords: ['سوئی گیس', 'گیس میٹر', 'SNGPL', 'SSGC'],
    iconName: 'Zap',
    mode: 'iframe',
  },
  {
    number: 71,
    page: 'utilities_bijli_gas.html?mode=meter_transfer',
    category: 'civic',
    titleUr: 'میٹر نام تبدیلی / وراثتی ٹرانسفر و NOC',
    titleEn: 'Utility Meter Name Change / Inheritance Transfer',
    badgeUr: 'بجلی / گیس میٹر ٹرانسفر',
    badgeEn: 'Meter Name Transfer & NOC',
    descriptionUr: 'بجلی یا گیس میٹر کی نام تبدیلی یا وراثتی ٹرانسفر کی درخواست و NOC۔',
    descriptionEn: 'Electricity/gas meter ownership transfer and inheritance name change file.',
    keywords: ['میٹر نام تبدیلی', 'وراثتی میٹر', 'meter transfer'],
    iconName: 'Zap',
    mode: 'iframe',
  },
  {
    number: 72,
    page: 'utilities_bijli_gas.html?mode=solar_load',
    category: 'civic',
    titleUr: 'سولر نیٹ میٹرنگ، تھری فیز و لوڈ توسیع',
    titleEn: 'Solar Net Metering, 3-Phase & Load Extension',
    badgeUr: 'گرین میٹر و لوڈ توسیع',
    badgeEn: 'Solar Green Meter & Load',
    descriptionUr: 'سولر گرین نیٹ میٹرنگ، تھری فیز کنکشن اور لوڈ توسیع کی درخواست و بیان حلفی۔',
    descriptionEn: 'Solar green net metering, 3-phase and load extension application packet.',
    keywords: ['سولر', 'نیٹ میٹرنگ', 'تھری فیز', 'لوڈ توسیع', 'solar'],
    iconName: 'Zap',
    mode: 'iframe',
  },
  {
    number: 73,
    page: 'utilities_bijli_gas.html?mode=bill_repair',
    category: 'civic',
    titleUr: 'بل درستگی، اقساط، جلا میٹر و ری کنکشن',
    titleEn: 'Bill Correction, Installments & Burnt Meter Replacement',
    badgeUr: 'بل درستگی و میٹر تبدیلی',
    badgeEn: 'Bill Relief & Reconnection',
    descriptionUr: 'زائد بل کی درستگی، اقساط، جلا/گمشدہ میٹر کی تبدیلی اور ری کنکشن درخواست۔',
    descriptionEn: 'Utility bill correction, installments, burnt/stolen meter and reconnection request.',
    keywords: ['بل درستگی', 'جلا میٹر', 'ری کنکشن', 'bill correction'],
    iconName: 'Zap',
    mode: 'iframe',
  },
  {
    number: 74,
    page: 'utilities_bijli_gas.html?mode=tenant_noc',
    category: 'civic',
    titleUr: 'مالکِ مکان NOC و کرایہ دار میٹر اقرار نامہ',
    titleEn: 'Landlord Utility NOC & Tenant Meter Undertaking',
    badgeUr: 'مالک / کرایہ دار میٹر NOC',
    badgeEn: 'Landlord & Tenant Utility NOC',
    descriptionUr: 'کرایہ دار یا مشترکہ کھاتہ دار کے لیے مالکِ مکان کا میٹر NOC اور اقرار نامہ۔',
    descriptionEn: 'Landlord/co-sharer NOC and tenant undertaking for utility meter.',
    keywords: ['مالک مکان NOC', 'کرایہ دار میٹر', 'tenant noc'],
    iconName: 'Home',
    mode: 'iframe',
  },
  // --- UNPACKED FROM revenue_appeals.html (4 direct open files) ---
  {
    number: 75,
    page: 'revenue_appeals.html?mode=appeal_stay',
    category: 'courts',
    titleUr: 'ریونیو اپیل، نگرانی و حکمِ امتناعی (Stay)',
    titleEn: 'Revenue Appeal, Revision & Stay Order File',
    badgeUr: '۳ صفحات — ریونیو اپیل و اسٹے',
    badgeEn: '3-Page Appeal & Stay Packet',
    descriptionUr: 'کلکٹر/کمشنر عدالت میں ریونیو اپیل، نگرانی اور عارضی حکمِ امتناعی (Stay) کی فائل۔',
    descriptionEn: '3-page Revenue appeal, revision and temporary stay order application.',
    keywords: ['ریونیو اپیل', 'حکم امتناعی', 'نگرانی', 'revenue appeal', 'stay'],
    iconName: 'Gavel',
    mode: 'iframe',
  },
  {
    number: 76,
    page: 'revenue_appeals.html?mode=preemption',
    category: 'courts',
    titleUr: 'حقِ شفعہ نوٹس (طلبِ مواثبت و اشہاد)',
    titleEn: 'Pre-emption Notice (Haq-e-Shufa / Talb-e-Ishhad)',
    badgeUr: '۳ صفحات — نوٹس حقِ شفعہ',
    badgeEn: '3-Page Haq-e-Shufa Packet',
    descriptionUr: 'قانونی نوٹس حقِ شفعہ (طلبِ مواثبت و طلبِ اشہاد) مع گواہان و رسید۔',
    descriptionEn: '3-page Pre-emption (Haq-e-Shufa) Talb-e-Muwathibat & Talb-e-Ishhad legal notice.',
    keywords: ['حق شفعہ', 'شفعہ', 'طلب اشہاد', 'preemption', 'shufa'],
    iconName: 'Gavel',
    mode: 'iframe',
  },
  {
    number: 77,
    page: 'revenue_appeals.html?mode=copy_ca',
    category: 'courts',
    titleUr: 'نقلِ ریکارڈ (CA فارم) و مصدقہ نقل',
    titleEn: 'Certified Copy Application (CA Form)',
    badgeUr: '۳ صفحات — کاپیئنگ ایجنسی CA',
    badgeEn: '3-Page CA Copy Packet',
    descriptionUr: 'عدالتی یا ریونیو ریکارڈ کی مصدقہ نقل کے حصول کے لیے CA فارم اور درخواست۔',
    descriptionEn: '3-page Copying Agency (CA Form) application for certified court/revenue copies.',
    keywords: ['نقل فارم', 'CA فارم', 'مصدقہ نقل', 'copying agency'],
    iconName: 'FileBadge',
    mode: 'iframe',
  },
  {
    number: 78,
    page: 'revenue_appeals.html?mode=stamp_refund',
    category: 'courts',
    titleUr: 'اسٹامپ پیپر ریفنڈ و خراب ای-اسٹامپ فائل',
    titleEn: 'e-Stamp / Spoiled Stamp Paper Refund File',
    badgeUr: '۳ صفحات — ریفنڈ ای-اسٹامپ',
    badgeEn: '3-Page Stamp Refund Packet',
    descriptionUr: 'خراب یا غیر مستعمل ای-اسٹامپ کی رقم واپسی (ریفنڈ) کی مکمل ۳ صفحاتی فائل۔',
    descriptionEn: '3-page spoiled or unused e-Stamp refund application and affidavit.',
    keywords: ['اسٹامپ ریفنڈ', 'خراب اسٹامپ', 'stamp refund'],
    iconName: 'Stamp',
    mode: 'iframe',
  },
  // --- UNPACKED FROM commission_overseas.html (3 direct open files) ---
  {
    number: 79,
    page: 'commission_overseas.html?mode=commission',
    category: 'courts',
    titleUr: 'بیمار / بزرگ گھر جا کر رجسٹری کمیشن درخواست',
    titleEn: 'Home Commission Registry Application (Elderly / Sick)',
    badgeUr: '۳ صفحات — کمیشن رجسٹری',
    badgeEn: '3-Page Commission Registry',
    descriptionUr: 'بیمار، معذور یا بزرگ شخص کی گھر جا کر رجسٹری کرانے کی کمیشن درخواست و بیان حلفی۔',
    descriptionEn: '3-page Sub-Registrar home commission registry application for elderly/ill executants.',
    keywords: ['کمیشن رجسٹری', 'بیمار رجسٹری', 'commission registry'],
    iconName: 'FileSignature',
    mode: 'iframe',
  },
  {
    number: 80,
    page: 'commission_overseas.html?mode=overseas',
    category: 'overseas',
    titleUr: 'اوورسیز پاکستانی (UK/خلیج) MOFA / سفارت خانہ فائل',
    titleEn: 'Overseas Pakistani MOFA & Embassy Attestation File',
    badgeUr: '۳ صفحات — MOFA و ایمبیسی',
    badgeEn: '3-Page Overseas MOFA Packet',
    descriptionUr: 'اوورسیز پاکستانیوں کے لیے MOFA، سفارت خانہ تصدیق اور بیرونِ ملک مختار نامہ معاون فائل۔',
    descriptionEn: '3-page MOFA/Embassy attestation and overseas POA facilitation file.',
    keywords: ['اوورسیز', 'MOFA', 'سفارت خانہ', 'overseas'],
    iconName: 'Globe2',
    mode: 'iframe',
  },
  {
    number: 81,
    page: 'commission_overseas.html?mode=tenancy',
    category: 'property',
    titleUr: 'مکمل کرایہ داری، انوینٹری و تھانہ اندراج فائل',
    titleEn: 'Complete Tenancy, Inventory & Police Registration File',
    badgeUr: '۳ صفحات — کرایہ و انوینٹری',
    badgeEn: '3-Page Tenancy Packet',
    descriptionUr: 'تفصیلی کرایہ نامہ، گھریلو سامان انوینٹری لسٹ اور تھانہ پولیس اندراج فارم۔',
    descriptionEn: '3-page full tenancy agreement, fixtures inventory and police station registration.',
    keywords: ['کرایہ داری', 'انوینٹری', 'تھانہ اندراج', 'tenancy'],
    iconName: 'Home',
    mode: 'iframe',
  },
  // --- UNPACKED FROM bail_civic.html (4 direct open files) ---
  {
    number: 82,
    page: 'bail_civic.html?mode=bail',
    category: 'courts',
    titleUr: 'ضمانت نامہ، مچلکہ و حلف نامہ ضامن',
    titleEn: 'Bail Bond, Muchalka & Surety Affidavit File',
    badgeUr: '۳ صفحات — عدالتی ضمانت',
    badgeEn: '3-Page Bail Bond Packet',
    descriptionUr: 'عدالتی ضمانت نامہ، مچلکہ اور ضامن کا مکمل بیان حلفی۔',
    descriptionEn: '3-page court bail bond, personal recognizance (Muchalka) and surety affidavit.',
    keywords: ['ضمانت نامہ', 'مچلکہ', 'ضامن', 'bail bond'],
    iconName: 'Gavel',
    mode: 'iframe',
  },
  {
    number: 83,
    page: 'bail_civic.html?mode=superdari',
    category: 'courts',
    titleUr: 'سپردداری گاڑی / موٹر سائیکل فائل',
    titleEn: 'Vehicle / Motorbike Superdari File',
    badgeUr: '۳ صفحات — سپردداری گاڑی',
    badgeEn: '3-Page Superdari Packet',
    descriptionUr: 'تھانہ میں بند گاڑی یا موٹر سائیکل کی عدالت سے سپردداری کی ۳ صفحاتی فائل۔',
    descriptionEn: '3-page court Superdari application, affidavit and surety bond for impounded vehicles.',
    keywords: ['سپردداری', 'گاڑی', 'موٹر سائیکل', 'superdari'],
    iconName: 'ShieldAlert',
    mode: 'iframe',
  },
  {
    number: 84,
    page: 'bail_civic.html?mode=tma',
    category: 'patwar',
    titleUr: 'TMA نقشہ، PT-1 و بجلی/گیس میٹر NOC',
    titleEn: 'TMA Map Approval, PT-1 & Utility NOC File',
    badgeUr: '۳ صفحات — TMA و PT-1',
    badgeEn: '3-Page TMA & PT-1 Packet',
    descriptionUr: 'TMA بلڈنگ نقشہ منظوری، پراپرٹی ٹیکس PT-1 اور میٹر NOC کی ۳ صفحاتی فائل۔',
    descriptionEn: '3-page TMA building plan, PT-1 assessment and utility NOC packet.',
    keywords: ['TMA', 'نقشہ', 'PT-1', 'NOC'],
    iconName: 'Building2',
    mode: 'iframe',
  },
  {
    number: 85,
    page: 'bail_civic.html?mode=civic',
    category: 'civic',
    titleUr: 'گمشدگی رپٹ، پولیس کریکٹر و اسلحہ لائسنس',
    titleEn: 'Lost Report, Police Character & Arms License File',
    badgeUr: '۳ صفحات — پولیس و شہری',
    badgeEn: '3-Page Police & Civic Packet',
    descriptionUr: 'گمشدگی رپٹ (روپٹ)، پولیس کریکٹر سرٹیفکیٹ اور اسلحہ لائسنس کی ۳ صفحاتی فائل۔',
    descriptionEn: '3-page lost document report, police character certificate and arms license file.',
    keywords: ['گمشدگی رپٹ', 'پولیس کریکٹر', 'اسلحہ لائسنس', 'police report'],
    iconName: 'ShieldAlert',
    mode: 'iframe',
  },
  // --- CALCULATORS (6 direct open tools) ---
  {
    number: 86,
    page: 'calculator.html',
    category: 'calculators',
    titleUr: 'فیس، ٹیکس و اسٹامپ ڈیوٹی کیلکولیٹر',
    titleEn: 'Registry Tax & Stamp Fee Calculator',
    badgeUr: 'اسٹامپ ڈیوٹی، TMA، FBR 236K/236C و PLRA',
    badgeEn: 'Stamp Duty, TMA, FBR 236K/236C & PLRA',
    descriptionUr: 'رجسٹری ٹیکس و سرکاری واجبات (اسٹامپ ڈیوٹی، ٹی ایم اے، ایف بی آر 236K/236C، PLRA) بمعہ پرنٹ ایبل فیس رسید۔',
    descriptionEn: 'Calculate Punjab Stamp Duty, TMA, FBR 236K/236C & PLRA fees with printable fee estimate receipt.',
    keywords: ['کیلکولیٹر', 'فیس', 'اسٹامپ ڈیوٹی', '236K', '236C', 'PLRA', 'calculator', 'tax'],
    iconName: 'Calculator',
    mode: 'calculator',
    calculatorTab: 'tab-tax',
  },
  {
    number: 87,
    page: 'calculator-area.html',
    category: 'calculators',
    titleUr: 'رقبہ و کنال مرلہ فٹ کنورٹر',
    titleEn: 'Land Area & Marla Converter',
    badgeUr: '225 / 250 / 272 / 272.25 مربع فٹ پیمانے',
    badgeEn: '225, 250, 272 & 272.25 Sq.Ft Standards',
    descriptionUr: 'کنال، مرلہ، سرسائی، کرم، ایکڑ اور مربع فٹ کے درمیان فوری رقبہ کنورٹر۔',
    descriptionEn: 'Instant land area conversion across Kanal, Marla, Sarsai, Karam, Acre & Sq.Ft.',
    keywords: ['رقبہ', 'کنال', 'مرلہ', 'سرسائی', 'کنورٹر', 'area converter'],
    iconName: 'MapPin',
    mode: 'calculator',
    calculatorTab: 'tab-area',
  },
  {
    number: 88,
    page: 'calculator-share.html',
    category: 'calculators',
    titleUr: 'کھاتہ حصص تقسیم کیلکولیٹر',
    titleEn: 'Khata & Share Split Calculator',
    badgeUr: 'جمع بندی حصہ، بٹہ اور رقبہ تقسیم',
    badgeEn: 'Jamabandi Fraction & Co-Sharer Split',
    descriptionUr: 'کھاتہ و کھیوٹ کے مجموعی رقبے میں سے کسی بھی حصہ دار کا عین رقبہ نکالیں۔',
    descriptionEn: 'Compute exact land area per co-sharer from Jamabandi Khata totals.',
    keywords: ['کھاتہ', 'حصص', 'تقسیم', 'جمع بندی', 'khata share'],
    iconName: 'Table2',
    mode: 'calculator',
    calculatorTab: 'tab-share',
  },
  {
    number: 89,
    page: 'calculator-sharia.html',
    category: 'calculators',
    titleUr: 'شرعی وراثت کیلکولیٹر (جدول و پرنٹ)',
    titleEn: 'Sharia Inheritance Schedule Calculator',
    badgeUr: 'نامِ وارثان، عول/رد و پرنٹ ایبل شیڈول',
    badgeEn: 'Named Heirs, Awl/Radd & Printable Chart',
    descriptionUr: 'فوت شدہ شخص کے ورثاء کے ناموں کے ساتھ شرعی حصص اور A4 پرنٹ ایبل وراثت جدول۔',
    descriptionEn: 'Calculate Islamic Sharia inheritance shares for named heirs with printable A4 schedule.',
    keywords: ['شرعی وراثت', 'وراثت کیلکولیٹر', 'ورثاء', 'sharia calculator'],
    iconName: 'Scale',
    mode: 'calculator',
    calculatorTab: 'tab-sharia',
  },
  {
    number: 90,
    page: 'wirasat_calculator.html',
    category: 'calculators',
    titleUr: 'وراثت حصہ کیلکولیٹر (تفصیلی گراف و MFLO دفعہ 4)',
    titleEn: 'Sharia Inheritance Calculator (Visual Graph & MFLO)',
    badgeUr: 'جدول + بصری گراف + MFLO دفعہ 4',
    badgeEn: 'Shares Table, Visual Graph & MFLO Sec 4',
    descriptionUr: 'مکمل وراثت حصہ کیلکولیٹر: تمام ورثاء کے ناموں کے ساتھ بٹہ، سہام اور عبارت انتقال۔',
    descriptionEn: 'Complete Hanafi inheritance share calculator with named heirs, Awl/Radd, MFLO Sec 4 & mutation text.',
    keywords: ['وراثت حصہ', 'شرعی تقسیم', 'سہام', 'MFLO', 'wirasat calculator'],
    iconName: 'PieChart',
    mode: 'iframe',
  },
  {
    number: 91,
    page: 'land_survey_calculator.html',
    category: 'calculators',
    titleUr: 'پروفیشنل لینڈ ایریا و آٹوکیڈ سروے کیلکولیٹر',
    titleEn: 'Land Area & AutoCAD Survey Calculator',
    badgeUr: 'اشکال + شولیس + GPS + DXF + PDF رپورٹ',
    badgeEn: 'Shapes, Heron Triangulation, Shoelace, GPS & DXF',
    descriptionUr: 'مستطیل، مثلث، غیر ہموار 4 تا 8 کونی پلاٹ، شولیس کوآرڈینیٹ، GPS اور DXF پیمائش رپورٹ۔',
    descriptionEn: 'Measure regular & irregular plots, Shoelace coordinates, WGS84 GPS, SVG sketch & DXF export.',
    keywords: ['آٹوکیڈ', 'سروے', 'پلاٹ پیمائش', 'شولیس', 'GPS', 'DXF', 'survey'],
    iconName: 'Compass',
    mode: 'survey_calc',
  },
];

export interface DeedHukamDirectFileItem {
  number: number;
  formId: 'form-1' | 'form-2' | 'form-3' | 'form-4' | 'form-5' | 'form-6';
  page: string;
  titleUr: string;
  titleEn: string;
  badgeUr: string;
  badgeEn: string;
  descriptionUr: string;
  descriptionEn: string;
  keywords: string[];
  iconName: 'FileSignature' | 'ScrollText' | 'Scale' | 'Home' | 'Handshake';
}

export const DEED_HUKAM_DIRECT_FILES: DeedHukamDirectFileItem[] = [
  {
    number: 1,
    formId: 'form-1',
    page: 'deed.html?form=form-1',
    titleUr: '1. بیع نامہ',
    titleEn: '1. Bai Nama (Sale Deed)',
    badgeUr: 'رجسٹری حکم · بیرون حدود کمیٹی',
    badgeEn: 'Registry Order · Sale Deed',
    descriptionUr: 'بیع نامہ قطعی برائے کنال، مرلہ، مربع فٹ، کھیوٹ و خسرہ نمبر اور فرد آئی ڈی کے ساتھ فوری رجسٹری حکم۔',
    descriptionEn: 'Direct Sale Deed registry order with Kanal/Marla/Sq.Ft, Khewat, Khasra & Fard ID.',
    keywords: ['بیع نامہ', 'رجسٹری', 'فروخت', 'bai nama', 'sale deed', 'deed'],
    iconName: 'FileSignature',
  },
  {
    number: 2,
    formId: 'form-2',
    page: 'deed.html?form=form-2',
    titleUr: '2. بیع نامہ مختیار نامہ',
    titleEn: '2. Bai Nama via Mukhtar Nama',
    badgeUr: 'رجسٹری حکم · بذریعہ مختیار نامہ',
    badgeEn: 'Registry Order · POA Sale Deed',
    descriptionUr: 'مختیار نامہ کے ذریعے فروخت ہونے والی جائیداد کا مکمل بیع نامہ رجسٹری حکم اور زرِ ثمن تفصیل۔',
    descriptionEn: 'Registry order for property sale executed through Power of Attorney (Mukhtar Nama).',
    keywords: ['بیع نامہ مختیار نامہ', 'مختار نامہ', 'poa sale', 'mukhtar nama', 'bai nama'],
    iconName: 'ScrollText',
  },
  {
    number: 3,
    formId: 'form-3',
    page: 'deed.html?form=form-3',
    titleUr: '3. ہبہ نامہ',
    titleEn: '3. Hiba Nama (Gift Deed)',
    badgeUr: 'رجسٹری حکم · جائز وارثان',
    badgeEn: 'Registry Order · Gift to Heirs',
    descriptionUr: 'واہب اور موہوب الیہ کے درمیان جائز وارثان کو جائیداد ہبہ کرنے کا مکمل رجسٹری حکم۔',
    descriptionEn: 'Gift Deed registry order (Hiba Nama Jaiz Warisan) between donor and donee.',
    keywords: ['ہبہ نامہ', 'تحفہ', 'واہب', 'موہوب الیہ', 'hiba nama', 'gift deed'],
    iconName: 'Handshake',
  },
  {
    number: 4,
    formId: 'form-4',
    page: 'deed.html?form=form-4',
    titleUr: '4. ہبہ مختیار نامہ',
    titleEn: '4. Hiba Nama via Mukhtar Nama',
    badgeUr: 'رجسٹری حکم · بذریعہ مختیار نامہ',
    badgeEn: 'Registry Order · POA Gift Deed',
    descriptionUr: 'بذریعہ مختیار نامہ ہبہ نامہ جائیداد کا مکمل رجسٹری حکم، رقبہ اور موضع کی تفصیل کے ساتھ۔',
    descriptionEn: 'Gift Deed registry order executed via authorized Power of Attorney.',
    keywords: ['ہبہ مختیار نامہ', 'ہبہ نامہ', 'مختار نامہ', 'hiba poa', 'gift poa'],
    iconName: 'ScrollText',
  },
  {
    number: 5,
    formId: 'form-5',
    page: 'deed.html?form=form-5',
    titleUr: '5. تبادلہ',
    titleEn: '5. Tabadala (Exchange Deed)',
    badgeUr: 'رجسٹری حکم · فریق اوّل و دوئم',
    badgeEn: 'Registry Order · Exchange Deed',
    descriptionUr: 'فریق اوّل و فریق دوئم کے درمیان پلاٹ یا اراضی کے باہمی تبادلہ کا مکمل رجسٹری حکم۔',
    descriptionEn: 'Mutual land/plot Exchange Deed (Tabadala) registry order between both parties.',
    keywords: ['تبادلہ', 'تبادلہ نامہ', 'tabadala', 'exchange deed'],
    iconName: 'Home',
  },
  {
    number: 6,
    formId: 'form-6',
    page: 'deed.html?form=form-6',
    titleUr: '6. مختار نامہ عام',
    titleEn: '6. Mukhtar Nama Aam (General POA)',
    badgeUr: 'رجسٹری حکم · اختیاراتِ جائیداد و عدالت',
    badgeEn: 'Registry Order · General POA',
    descriptionUr: 'مختار نامہ دہندہ اور مختار نامہ گرہندہ کے مکمل کوائف کے ساتھ جامع مختار نامہ عام۔',
    descriptionEn: 'Complete General Power of Attorney (Mukhtar Nama Aam) covering property and court authority.',
    keywords: ['مختار نامہ عام', 'مختار نامہ', 'mukhtar nama aam', 'general poa', 'power of attorney'],
    iconName: 'Scale',
  },
];

export const HUB_KEY_TO_MAIN_CATEGORY_ID: Record<RevenueHubCategoryKey, string> = {
  deed: 'cat-deed',
  wirasat: 'cat-wirasat',
  patwar: 'cat-patwar',
  stamps: 'cat-stamps',
  civic: 'cat-civic',
  courts: 'cat-courts',
  calculators: 'cat-calculators',
  property: 'cat-property',
  bank_business: 'cat-bank-business',
  overseas: 'cat-overseas',
  taxation: 'cat-taxation',
  local_govt: 'cat-local-govt',
  employment_hr: 'cat-employment-hr',
  utilities: 'cat-utilities',
  police_fia: 'cat-police-fia',
  family_uc: 'cat-family-uc',
  education: 'cat-education',
  agriculture: 'cat-agriculture',
  govt_complaints: 'cat-govt-complaints',
};

export const MAIN_9_CATEGORY_IDS = new Set<string>(Object.values(HUB_KEY_TO_MAIN_CATEGORY_ID));

export const LEGACY_CATEGORY_TO_MAIN_9_MAP: Record<string, string> = {
  'cat-poa': 'cat-property',
  'cat-property-sale': 'cat-property',
  'cat-tenancy': 'cat-property',
  'cat-family': 'cat-wirasat',
  'cat-land-construction': 'cat-patwar',
  'cat-vehicles-installments': 'cat-stamps',
  'cat-dept-applications': 'cat-civic',
  'cat-translations': 'cat-civic',
  'cat-overseas': 'cat-overseas',
  'cat-taxation': 'cat-taxation',
  'cat-local-govt': 'cat-local-govt',
  'cat-employment-hr': 'cat-employment-hr',
  'cat-utilities': 'cat-utilities',
  'cat-police-fia': 'cat-police-fia',
  'cat-family-uc': 'cat-family-uc',
  'cat-education': 'cat-education',
  'cat-agriculture': 'cat-agriculture',
  'cat-govt-complaints': 'cat-govt-complaints',
  'cat-notices': 'cat-courts',
  'cat-court-pleadings': 'cat-courts',
  'cat-court-applications': 'cat-courts',
  'cat-bank-business': 'cat-bank-business',
  // Canonical pass-through (Categories 1-17 + Deed)
  'cat-deed': 'cat-deed',
  'cat-wirasat': 'cat-wirasat',
  'cat-patwar': 'cat-patwar',
  'cat-stamps': 'cat-stamps',
  'cat-civic': 'cat-civic',
  'cat-courts': 'cat-courts',
  'cat-calculators': 'cat-calculators',
  'cat-property': 'cat-property',
};

const EXACT_DOC_CATEGORY_HUB_MAP: Record<string, RevenueHubCategoryKey> = {
  // Canonical IDs
  'cat-deed': 'deed',
  'cat-wirasat': 'wirasat',
  'cat-patwar': 'patwar',
  'cat-stamps': 'stamps',
  'cat-civic': 'civic',
  'cat-courts': 'courts',
  'cat-calculators': 'calculators',
  'cat-property': 'property',
  'cat-bank-business': 'bank_business',
  'cat-overseas': 'overseas',
  'cat-taxation': 'taxation',
  'cat-local-govt': 'local_govt',
  'cat-employment-hr': 'employment_hr',
  'cat-utilities': 'utilities',
  'cat-police-fia': 'police_fia',
  'cat-family-uc': 'family_uc',
  'cat-education': 'education',
  'cat-agriculture': 'agriculture',
  'cat-govt-complaints': 'govt_complaints',
  // Legacy IDs (for historical records / migrations)
  'cat-property-sale': 'property',
  'cat-poa': 'property',
  'cat-tenancy': 'property',
  'cat-family': 'wirasat',
  'cat-land-construction': 'patwar',
  'cat-vehicles-installments': 'stamps',
  'cat-notices': 'courts',
  'cat-court-pleadings': 'courts',
  'cat-court-applications': 'courts',
  'cat-dept-applications': 'civic',
  'cat-translations': 'civic',
};

export function mapDocumentCategoryToHubKey(category: {
  id: string;
  name?: string;
  name_ur?: string;
  description?: string;
  description_ur?: string;
}): RevenueHubCategoryKey {
  const exact = EXACT_DOC_CATEGORY_HUB_MAP[category.id];
  if (exact) return exact;

  const text = [
    category.id === 'cat-temp-holding' ? '' : category.id,
    category.name || '',
    category.name_ur || '',
    category.description || '',
    category.description_ur || '',
  ]
    .join(' ')
    .toLowerCase();

  if (/(calculator|کیلکولیٹر|survey|سروے|sharia calculator|tax calculator)/.test(text)) {
    return 'calculators';
  }
  if (
    /(income tax|sales tax|withholding tax|property tax|token tax|taxation|fbr|ntn|strn|wealth statement|atl |filer status|excise & taxation|excise department|tax refund|tax appeal|tax assessment|انکم ٹیکس|سیلز ٹیکس|ودہولڈنگ ٹیکس|پراپرٹی ٹیکس|ٹوکن ٹیکس|ایکسائز و ٹیکسیشن|ٹیکس اپیل|ویلتھ اسٹیٹمنٹ)/.test(
      text
    )
  ) {
    return 'taxation';
  }
  if (
    /(local government|local govt|municipal committee|municipal corporation|metropolitan corporation|town committee|tehsil council|district council|union council|cantonment board|building plan approval|building completion certificate|encroachment notice|trade license|sewerage blockage|street light installation|birth registration|death registration|marriage registration|divorce registration|birth certificate|nikah nama|لوکل گورنمنٹ|میونسپل سروسز|میونسپل کمیٹی|میونسپل کارپوریشن|میٹروپولیٹن کارپوریشن|یونین کونسل|کنٹونمنٹ بورڈ|بلڈنگ پلان|تجاوزات|ٹریڈ لائسنس|سیوریج|پیدائش سرٹیفکیٹ|وفات سرٹیفکیٹ)/.test(
      text
    )
  ) {
    return 'local_govt';
  }
  if (
    /(employment, labour|labour department|labour inspection|labour decision|workplace harassment|workplace accident|illegal termination|unpaid salary complaint|salary arrears|salary slip|relieving letter|joining report|resignation acceptance|probation period agreement|fixed-term employment|work from home agreement|hr policy document|performance evaluation|ملازمت، لیبر|لیبر حقوق|محکمہ لیبر|ہراسانی شکایت|سیلری سلپ|جوائننگ رپورٹ|ریلیونگ لیٹر|HR پالیسی)/.test(
      text
    )
  ) {
    return 'employment_hr';
  }
  if (/(wapda|lesco|iesco|mepco|fesco|gepco|pesco|sngpl|ssgc|electricity meter|sui gas|utility bill|بجلی میٹر|سوئی گیس|یوٹیلٹی|واپڈا)/.test(text)) {
    return 'utilities';
  }
  if (/(cybercrime|fia |peca 2016|imei|lost mobile|tenant police verification|گمشدگی رپٹ|سائبر کرائم|ایف آئی اے|پولیس ویریفکیشن)/.test(text)) {
    return 'police_fia';
  }
  if (/(mubaraat|talaq nama|divorce effectiveness|haq mehr|child custody|طلاق نامہ|خلع|مبارات|حق مہر|حضانت|خاندانی صلح نامہ)/.test(text)) {
    return 'family_uc';
  }
  if (/(bise|ibcc|hec attestation|study gap|duplicate sanad|migration certificate|fee concession|ڈوپلیکیٹ سند|تعلیمی وقفہ|مائگریشن|فیس معافی|ڈگری تصدیق)/.test(text)) {
    return 'education';
  }
  if (/(theka nama|batai nama|warabandi|tubewell partnership|fruit orchard|زرعی زمین ٹھیکہ|بٹائی نامہ|وارہ بندی|ٹیوب ویل شراکت|پھل دار باغ)/.test(text)) {
    return 'agriculture';
  }
  if (/(wafaqi mohtasib|provincial ombudsman|mohtasib|right to information|\brti\b|public information officer|maladministration|chief minister complaint|prime minister complaint|وفاقی محتسب|صوبائی محتسب|معلومات تک رسائی|پبلک انفارمیشن آفیسر|انتظامی ناانصافی|وزیراعلیٰ شکایات|وزیراعظم پاکستان شکایات)/.test(text)) {
    return 'govt_complaints';
  }
  if (
    /(vehicle|گاڑی|motor car|موٹر کار|motorcycle|موٹر سائیکل|بائیک|\bbike\b|\bcar\b|jeep|جیپ|tractor|ٹریکٹر|truck|ٹرک|rickshaw|رکشہ|coaster|کوسٹر|trailer|ٹریلر|open-letter|biometric transfer|challan liability|excise vehicle)/.test(
      text
    ) &&
    !/(superdari|سپردداری|legal notice|قانونی نوٹس|489-f)/.test(text)
  ) {
    return 'stamps';
  }
  if (
    /(overseas|اوورسیز|بیرونِ ملک|بیرون ملک|immigration|امیگریشن|visa|ویزا|embassy|سفارت|mofa|oep|foreign job|overseas employment|sponsorship|اسپانسرشپ|uk visit|schengen|travel consent|parental consent for minor travel|unmarried certificate|single status declaration)/.test(
      text
    )
  ) {
    return 'overseas';
  }
  if (
    /(court|عدالت|appeal|اپیل|legal notice|قانونی نوٹس|defamation|bail|ضمانت|superdari|سپردداری|shufa|شفعہ|plaint|دعویٰ|writ|رٹ|acquittal|22-a|249-a|265-k|426 crpc|vakalatnama|wakalatnama|legal brief|advocate enrollment|bar council|compromise|razi nama|sulah nama|arbitration|ثالثی|affidavit in evidence|guardian|order 37|order xxxvii|summary suit|eviction petition|rent controller)/.test(
      text
    ) &&
    !/(489-f|cheque dishonour notice|چیک ڈس آنر نوٹس)/.test(text)
  ) {
    return 'courts';
  }
  if (
    /(bank|بینک|business|کاروبار|loan|قرض|cheque|چیک|pronote|پرونوٹ|promissory|partnership|شراکت|franchise|فرنچائز|murabaha|مرابحہ|khata|کھاتہ|489-f|nda|non-disclosure|confidentiality|goodwill|pagri|پگڑی|committee|کمیٹی|solar system installment|machinery|employment, salary|non-compete|sponsorship|financial guarantee|investment|profit sharing|loss sharing|vendor agreement|supply agreement|distribution agreement|consultancy|zakat|cz-50)/.test(
      text
    )
  ) {
    return 'bank_business';
  }
  if (
    /(wirasat|وراثت|inheritance|succession|جانشینی|shajra|شجرہ|ostensible owner|legal heirs|وارثان|dastbardari|دستبرداری|family partition|خاندانی تقسیم|nikah|نکاح|talaq|طلاق|khula|خلع|second marriage|دوسری شادی|hiba|ہبہ|gift deed|wasiyat|وصیت|will & testament|family settlement|family noc|maintenance|نان نفقہ|dower|حق مہر)/.test(
      text
    )
  ) {
    return 'wirasat';
  }
  if (
    /(patwar|پٹوار|agricultural|زرعی|arazi|اراضی|land lease|patta nama|پٹہ|theka|ٹھیکہ|construction contractor|تعمیرات|mortgage|رہن|fakk-ul-rahn|فک الرہن|exchange deed|tabadla|تبادلہ|demarcation|نشان دہی|fard badar|فرد بدر|taqseem|تقسیم|naqsha|نقشہ|khasra|خسرہ|girdawari|گرداوری|intiqal|انتقال|ztbl|shared passage|easement|tube-well|tma map)/.test(
      text
    )
  ) {
    return 'patwar';
  }
  if (
    /(property|جائیداد|real estate|املاک|bai nama|بیع نامہ|sale deed|sale agreement|bayana|بیعانہ|possession|قبضہ|dakhal|دخلی|plot|پلاٹ|house|مکان|pt-1|tenancy|کرایہ|rent agreement|vacat|landlord|tenant|power of attorney|مختار نامہ|mukhtar|revocation|ibtal|ابطال|tatima|تتمہ|surrender deed|stamp refund|housing society|dha)/.test(
      text
    )
  ) {
    return 'property';
  }
  if (
    /(nadra|نادرا|cnic|snic|شناختی کارڈ|b-form|ب فارم|ب-فارم|\bcrc\b|\bfrc\b|biometric|بائیومیٹرک|citizenship|شہریت|nationality|passport|پاسپورٹ|domicile|ڈومیسائل|bijli|بجلی|gas|گیس|electricity|wapda|lesco|iesco|sngpl|ssgc|utility|میٹر|translation|ترجمہ|police|پولیس|fia|ایف آئی اے|anti-corruption|اینٹی کرپشن|civic|شہری|job application|experience|relieving|one and same person|name change|lost document|undertaking|affidavit|بیان حلفی|بیانِ حلفی|حلف نامہ|noc|consent|shahadat)/.test(
      text
    )
  ) {
    return 'civic';
  }
  if (/(deed hukam|ڈیڈ حکم|registry order)/.test(text)) {
    return 'deed';
  }
  return 'civic';
}

export function mapAnyCategoryIdToMain9(
  categoryId: string,
  meta?: { name?: string; name_ur?: string; description?: string; description_ur?: string }
): string {
  if (categoryId && categoryId !== 'cat-temp-holding' && MAIN_9_CATEGORY_IDS.has(categoryId)) {
    return categoryId;
  }
  if (categoryId && LEGACY_CATEGORY_TO_MAIN_9_MAP[categoryId]) {
    // Allow special-case solar installment originally tagged cat-vehicles-installments to route to bank_business
    if (
      categoryId === 'cat-vehicles-installments' &&
      meta &&
      /solar/i.test(`${meta.name || ''} ${meta.description || ''}`)
    ) {
      return 'cat-bank-business';
    }
    return LEGACY_CATEGORY_TO_MAIN_9_MAP[categoryId];
  }
  const hubKey = mapDocumentCategoryToHubKey({ id: categoryId || '', ...(meta || {}) });
  return HUB_KEY_TO_MAIN_CATEGORY_ID[hubKey] || 'cat-civic';
}

/**
 * Reserved future main-category expansion slots (NOT active or rendered in the portal).
 * Keeps the active portal strictly at 9 main categories while leaving a clean, typed
 * hook for future Category 10 ("Employment, Labour & HR Documentation") activation.
 */
export interface ReservedFutureCategorySlot {
  slotNumber: number;
  plannedHubKey: string;
  plannedCategoryId: string;
  plannedTitleEn: string;
  plannedTitleUr: string;
  plannedSerialPrefix: string;
  enabled: false;
}

export const RESERVED_FUTURE_CATEGORY_SLOTS: readonly ReservedFutureCategorySlot[] = [] as const;




