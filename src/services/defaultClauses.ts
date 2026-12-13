import { LegalClause } from '../types';

export const DEFAULT_LEGAL_CLAUSES: LegalClause[] = [
  {
    id: 'cl-indemnity-1',
    category: 'Indemnity',
    category_ur: 'ضمانت و عدم بار',
    title: 'Indemnity of Clear & Marketable Title',
    title_ur: 'ضمانت برائے ملکیت کاملہ و بے عیب ٹائٹل',
    text_en:
      'The Executant/First Party hereby solemnly warrants, guarantees, and covenants that the subject property is free from all encumbrances, liens, mortgages, charges, court stays, decrees, revenue disputes, government attachments, or bank liabilities of any kind whatsoever. If any adverse claim or defect in title is discovered at any time, the Executant shall hold the Second Party harmless and fully indemnified against all losses, damages, legal costs, and expenses incurred thereby.',
    text_ur:
      'مقر/فریق اول مکمل حلفیہ و قانونی ضمانت دیتا ہے کہ مبیعہ/مذکورہ جائیداد ہر قسم کے بار، تنازع، عدالتی حکم امتناعی، قرقی، رہن، بینک واجبات، سرکاری واجبات یا کسی بھی قسم کے خفیہ و ظاہری عیوب سے بالکل پاک و صاف ہے۔ اگر آئندہ کبھی بھی کوئی شخص یا ادارہ اس جائیداد کے متعلق کوئی دعویٰ یا تنازع پیدا کرے تو اس کی جملہ قانونی، مالی و ہرجانہ جاتی ذمہ داری فریق اول پر عائد ہوگی اور وہ فریق دوم کو ہر قسم کے نقصان سے محفوظ و معوض رکھنے کا پابند ہوگا۔',
    tags: ['title', 'indemnity', 'warranty', 'guarantee', 'ملکیت', 'ضمانت'],
  },
  {
    id: 'cl-payment-1',
    category: 'Payment',
    category_ur: 'وصولی زر ثمن',
    title: 'Full & Final Consideration Acknowledgment',
    title_ur: 'وصولی کل زرِ ثمن و اختتام جملہ مطالبات',
    text_en:
      'The First Party hereby acknowledges receipt of the total agreed consideration amount in full and final settlement from the Second Party through verified banking instrument/cash, and confirms that nothing whatsoever remains outstanding or due on this account. The First Party has relinquished and discharged all rights, claims, and demands against the Second Party regarding the sale consideration.',
    text_ur:
      'فریق اول اعتراف کرتا ہے کہ اس نے متفقہ کل زرِ ثمن کی پوری رقم بمطابق شرائطِ معاہدہ، فریق دوم سے نقد/بینک پے آرڈر کے ذریعے روبرو گواہانِ حاشیہ مکمل و بے باق وصول پا لی ہے۔ اب بابت زرِ ثمن فریق اول کا کوئی مطالبہ، دعویٰ یا بقایا فریق دوم کے ذمہ قطعی باقی نہ رہا ہے اور فریق اول تمام حقوق و دعویٰ جات سے دستبردار ہو چکا ہے۔',
    tags: ['consideration', 'payment', 'receipt', 'settlement', 'زر ثمن', 'رسید'],
  },
  {
    id: 'cl-possession-1',
    category: 'Possession',
    category_ur: 'حوالگی قبضہ',
    title: 'Peaceful & Vacant Physical Possession Delivery',
    title_ur: 'حوالگی قبضہ خالی و پُر امن موقع پر',
    text_en:
      'The First Party has simultaneously with the execution of this document handed over peaceful, vacant, and physical proprietary possession of the subject property/premises to the Second Party on the spot, along with all original title deeds, sanctioned maps, and utility clearance receipts.',
    text_ur:
      'فریق اول نے اس دستاویز کی تکمیل و تحریر کے ساتھ ہی موقع پر مذکورہ جائیداد کا پرامن، خالی اور مادی مالکانہ قبضہ تمام تر حقوق و مرافق کے ہمراہ فریق دوم کو بلا حیل و حجت حوالہ کر دیا ہے اور جملہ اصل اسناد ملکیت، منظور شدہ نقشہ جات و این او سی فریق دوم کے حوالے کر دیے ہیں۔',
    tags: ['possession', 'handover', 'vacant', 'قبضہ', 'حوالگی'],
  },
  {
    id: 'cl-arbitration-1',
    category: 'Arbitration',
    category_ur: 'ثالثی و تصفیہ',
    title: 'Arbitration Clause under Arbitration Act 1940',
    title_ur: 'شق برائے ثالثی زیر دفعات ایکٹ ثالثی 1940',
    text_en:
      'In the event of any dispute, doubt, or difference arising out of or in connection with the interpretation, breach, or performance of this Agreement, the same shall be referred to arbitration of a mutually appointed sole arbitrator under the provisions of the Arbitration Act, 1940 (or any statutory modification thereof). The venue of arbitration shall be Pakistan, and the arbitral award shall be final and binding on both parties.',
    text_ur:
      'اگر اس دستاویز کے مندرجات کی تشریح، شرائط کی پابندی یا عملدرآمد کے سلسلے میں فریقین کے مابین کوئی تنازع یا اختلاف پیدا ہوا تو فریقین اسے عدالت میں لے جانے سے قبل باہمی رضامندی سے مقرر کردہ واحد ثالث کے سپرد کریں گے جس کا فیصلہ ایکٹ ثالثی 1940 (Arbitration Act 1940) کے تحت قطعی اور دونوں فریقین پر لازم و واجب العمل ہوگا۔',
    tags: ['arbitration', 'dispute', 'act 1940', 'ثالثی', 'تنازع'],
  },
  {
    id: 'cl-stamp-1',
    category: 'General',
    category_ur: 'عمومی و دستاویزی',
    title: 'Private Documentation & Mutual Execution Clause',
    title_ur: 'باہمی نجی دستاویز و شرائطِ تکمیل',
    text_en:
      'This Agreement is executed privately by mutual free consent on plain/bond paper as an unregistered bilateral record under the Contract Act, 1872. Both Parties agree that this signed writing accompanied by two marginal witnesses shall remain fully binding upon them for all mutual rights, payments, and commitments stated herein.',
    text_ur:
      'یہ نجی دستاویز فریقین کی باہمی اور آزاد رضامندی سے غیر رجسٹرڈ باہمی اقرار نامے کے طور پر مرتب کی گئی ہے، جو قانونِ معاہدہ 1872 کے تحت دو گواہانِ حاشیہ کی موجودگی میں فریقین کے مابین تمام مالی و معاہداتی حقوق و فرائض کے لیے مکمل طور پر واجب العمل اور معتبر سند ہوگی۔',
    tags: ['private', 'unregistered', 'agreement', 'mutual', 'نجی', 'معاہدہ'],
  },
  {
    id: 'cl-binding-1',
    category: 'General',
    category_ur: 'عمومی و ورثاء',
    title: 'Binding upon Legal Heirs & Successors',
    title_ur: 'پابندی جملہ ورثاء، جانشینان و قائم مقامان',
    text_en:
      'This agreement and all covenants, warranties, and stipulations herein contained shall be permanently binding upon the parties hereto, their legal heirs, executors, administrators, assigns, legal representatives, and successors-in-interest for all times to come.',
    text_ur:
      'یہ اقرار نامہ اور اس کی جملہ شرائط و شقیں فریقین کے ساتھ ساتھ ان کے تمام قانونی ورثاء، جانشینان، اوصیاء، نمائندگان اور قائم مقامان پر ہمیشہ کے لیے یکساں طور پر واجب العمل اور پابند ہوں گی۔',
    tags: ['heirs', 'successors', 'binding', 'ورثاء', 'جانشینان'],
  },
  {
    id: 'cl-affidavit-1',
    category: 'Affidavit',
    category_ur: 'اقرار نامہ و تصدیق',
    title: 'Solemn Personal Affirmation & Free-Will Verification',
    title_ur: 'حلفیہ اقرار نامہ و تصدیقِ سچائی بر رضا و رغبت',
    text_en:
      'I, the executant above named, do hereby solemnly affirm and declare of my own free will, sound mind, and without any coercion or undue influence that the contents of paragraphs 1 to the end of this private declaration/agreement are true and correct to the best of my knowledge and belief, and that nothing material has been concealed or misrepresented herein.',
    text_ur:
      'میں مقر بقائمی ہوش و حواسِ خمسہ، بغیر کسی جبر، اکراہ یا دباؤ کے اپنی آزاد مرضی سے اقرار و تصدیق کرتا ہوں کہ اس نجی دستاویز کا ایک ایک لفظ میرے علم و یقین کے مطابق بالکل سچ اور درست ہے اور اس میں کوئی امر واقعہ مخفی نہیں رکھا گیا۔',
    tags: ['declaration', 'affirmation', 'verification', 'اقرار نامہ', 'تصدیق'],
  },
  {
    id: 'cl-witnesses-1',
    category: 'General',
    category_ur: 'گواہانِ حاشیہ',
    title: 'Two Witnesses Attestation & Counterpart Record',
    title_ur: 'تصدیقِ دو گواہانِ حاشیہ و نقلِ دستاویز',
    text_en:
      'IN WITNESS WHEREOF, both Parties have read, understood, and signed this private Agreement in the presence of two adult witnesses whose signatures and CNIC details appear below. Two identical counterparts have been signed, with one original copy retained by each Party.',
    text_ur:
      'شہادت کے طور پر فریقین نے اس نجی معاہدے کے تمام مندرجات کو پڑھ، سن اور سمجھ کر دو بالغ گواہانِ حاشیہ کی موجودگی میں اپنے دستخط اور نشانِ انگوٹھا ثبت کر دیے ہیں۔ اس دستاویز کی دو مساوی نقول تیار کی گئی ہیں جن میں سے ایک ایک نقل ہر فریق کے پاس بطور سند محفوظ رہے گی۔',
    tags: ['witness', 'attestation', 'private deed', 'گواہ', 'تصدیق'],
  },
  {
    id: 'cl-termination-1',
    category: 'Termination',
    category_ur: 'تنسیخ معاہدہ',
    title: 'Termination by Written Notice & Breach Cure Period',
    title_ur: 'تحریری نوٹس پر تنسیخ معاہدہ و مہلت اصلاح خلاف ورزی',
    text_en:
      'Either Party may terminate this Agreement prior to its expiry by serving thirty (30) days prior written notice to the other Party at their stated address. In the event of any material breach or default of the covenants herein, the aggrieved Party shall issue a written cure notice granting fifteen (15) days to rectify such breach, failing which this Agreement shall stand terminated without prejudice to accrued rights, refunds, or claims for damages under the Contract Act, 1872.',
    text_ur:
      'دونوں فریقین میں سے کوئی بھی فریق معیادِ معاہدہ کی تکمیل سے قبل دوسرے فریق کو اس کے درج شدہ پتے پر تیس (30) یوم کا پیشگی تحریری نوٹس دے کر یہ معاہدہ منسوخ کر سکتا ہے۔ کسی بھی بنیادی شرط کی خلاف ورزی کی صورت میں متاثرہ فریق پندرہ (15) یوم کی تحریری مہلت (Cure Notice) جاری کرے گا؛ مقررہ مدت میں خلاف ورزی کا ازالہ نہ ہونے پر معاہدہ منسوخ تصور ہوگا اور متاثرہ فریق کو قانونِ معاہدہ 1872 کے تحت واجب الادا رقوم کی واپسی یا ہرجانے کا قانونی حق محفوظ رہے گا۔',
    tags: ['termination', 'notice', 'breach', 'cancellation', 'تنسیخ', 'نوٹس'],
  },
  {
    id: 'cl-termination-2',
    category: 'Termination',
    category_ur: 'تنسیخ معاہدہ',
    title: 'Effects of Termination & Handover of Dues/Premises',
    title_ur: 'اثراتِ تنسیخ و تصفیہ واجبات و حوالگی قبضہ',
    text_en:
      'Upon termination or earlier determination of this Deed, all outstanding financial liabilities, utility bills, and accrued dues up to the effective date of termination shall be settled in full within seven (7) working days, and any property, keys, security deposit balance, or original instruments held under this Agreement shall be promptly returned against a written receipt.',
    text_ur:
      'اس معاہدے یا دستاویز کی تنسیخ یا اختتامِ مدت کی صورت میں تاریخِ تنسیخ تک کے تمام واجب الادا مالی حسابات، یوٹیلیٹی بلز اور بقایا جات کا مکمل تصفیہ سات (7) ایامِ کار کے اندر لازم ہوگا، اور معاہدے کے تحت حاصل شدہ جائیداد کا قبضہ، چابیاں، بقیہ سیکیورٹی رقم یا اصل اسناد تحریری رسید کے عوض فوری طور پر واپس لوٹا دی جائیں گی۔',
    tags: ['termination', 'settlement', 'handover', 'تنسیخ', 'تصفیہ'],
  },
  {
    id: 'cl-force-majeure-1',
    category: 'Force Majeure',
    category_ur: 'ناگہانی حالات (فورس میژور)',
    title: 'Force Majeure & Unforeseen Sovereign Events',
    title_ur: 'ناگہانی آفات و غیر متوقع سرکاری پابندیوں سے استثنیٰ',
    text_en:
      'Neither Party shall be held liable for any failure or delay in performing its obligations under this Agreement to the extent that such failure or delay is caused by a Force Majeure event beyond reasonable human control, including acts of God, floods, earthquakes, war, civil commotion, epidemics, lockdown, or mandatory government orders. The affected Party shall notify the other Party in writing within seven (7) days of such occurrence, during which performance timelines shall stand equitably suspended.',
    text_ur:
      'اگر قدرتی آفات (سیلاب، زلزلہ، وبائی امراض)، جنگ، ہنگامہ آرائی، لاک ڈاؤن یا کسی ناگہانی سرکاری حکم/قانونی رکاوٹ جیسے فورس میژور (Force Majeure) حالات کے باعث کوئی فریق اپنی معاہداتی ذمہ داریوں کی بروقت تکمیل سے قاصر رہے جو اس کے اختیار سے باہر ہوں، تو اسے معاہدے کی خلاف ورزی تصور نہیں کیا جائے گا۔ متاثرہ فریق سات (7) یوم کے اندر دوسرے فریق کو تحریری اطلاع دینے کا پابند ہوگا اور ایسے حالات برقرار رہنے تک عملدرآمد کی میعاد معقول حد تک معطل رہے گی۔',
    tags: ['force majeure', 'act of god', 'suspension', 'ناگہانی', 'فورس میژور'],
  },
  {
    id: 'cl-confidentiality-1',
    category: 'Confidentiality',
    category_ur: 'رازداری و عدم افشاء',
    title: 'Confidentiality & Non-Disclosure of Commercial Terms',
    title_ur: 'شرائطِ معاہدہ و کوائف کی رازداری و عدم افشاء',
    text_en:
      'Both Parties undertake to treat the commercial terms, financial particulars, personal identification records, and proprietary business information exchanged under this Deed as strictly confidential, and shall not disclose the same to any third party without prior written consent, save where required by a court of competent jurisdiction or statutory authority.',
    text_ur:
      'دونوں فریقین عہد کرتے ہیں کہ اس دستاویز میں شامل تمام مالی تفصیلات، کاروباری شرائط، اور فریقین کے ذاتی و شناختی کوائف کو مکمل طور پر صیغہ راز میں رکھا جائے گا اور دوسرے فریق کی پیشگی تحریری اجازت کے بغیر کسی تیسرے شخص پر ظاہر نہیں کیا جائے گا، سوائے اس کے کہ کسی مجاز عدالت یا سرکاری قانون نافذ کرنے والے ادارے کا حکم ہو۔',
    tags: ['confidentiality', 'nda', 'privacy', 'رازداری', 'عدم افشاء'],
  },
];
