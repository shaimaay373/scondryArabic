// =====================================================================
//  المحتوى الثابت للبوابة في الملف ده
//  (الأنشطة والمواعيد والتنبيهات والأخبار والأوامر الإدارية بتتضاف من لوحة التحكم #admin)
//  عدّلي هنا واعملي build ورفع من جديد
//  - التواريخ بالشكل: 'YYYY-MM-DD'
//  - الروابط: لينك شيت Google أو ملف/فولدر Drive (يبدأ بـ https://)
//    لو الرابط فاضي '' الزرار بيظهر بس بيقول «الرابط هيتضاف قريبًا»
//  - الصور: حطيها في فولدر public/images واكتبي المسار 'images/اسم-الصورة.jpg'
//    لو الصورة فاضية '' بتظهر صورة تجريبية
//  - الأيقونات المتاحة: calendar users award file clipboard chart pin book camera
//    table graduation star link todo trophy gear trend library school megaphone clock care
// =====================================================================

export const school = {
  name: 'مدارس سيتي الخاصة',
  division: 'قسم العربي',
  stage: 'المرحلة الثانوية بنين',
  agentName: 'أ/ محمد عبدالعاطي',
  logo: 'images/logo.png', // شعار مدارس سيتي الخاصة
  about: 'مدرسة تهتم ببناء شخصية الطالب علميًا وتربويًا، وتواكب التطوير الرقمي في التعليم.',
}




// روابط سريعة (اختصارات الواجهة)
export const links = [
  { title: 'حصر الغياب', icon: 'calendar', url: '' },
  { title: 'الخطة الأسبوعية لأولياء الأمور', icon: 'calendar', url: '' },
  { title: 'مقرر اختبار الشهر', icon: 'file', url: '' },
  { title: 'قائمة المهام', icon: 'todo', url: '' },
  { title: 'سجل السلوك', icon: 'pin', url: '' },
  { title: 'هيئة التدريس', icon: 'users', url: '' },
  { title: 'خطة التصوير', icon: 'camera', url: '' },
]


// إدارة المرحلة (photo: 'images/اسم.jpg')
export const leaders = [
  { prefix: 'الحاج', name: 'صلاح ضيف الله', role: 'رئيس مجلس الإدارة', photo: 'images/leaders/salah-deifallah.jpg' },
  { prefix: 'الأستاذ', name: 'حسني عبدالرحمن', role: 'مدير عام المدارس', photo: '' },
  { prefix: 'الأستاذ', name: 'محمد عبدالعاطي', role: 'وكيل المرحلة الثانوية بنين', photo: '' },
]

// مسيرة المرحلة
export const timeline = [
  { year: '2021-2022', icon: 'school', text: 'بداية العمل بالمرحلة الثانوية بنين في قسم العربي.' },
  { year: '2022-2023', icon: 'graduation', text: 'التوسع في عدد الفصول وتنظيم العمل داخل القسم.' },
  { year: '2023-2024', icon: 'trend', text: 'متابعة ومراجعة الأداء وتطوير أساليب التقييم.' },
  { year: '2024-2025', icon: 'trophy', text: 'تحقيق نتائج متميزة ومراجعة شاملة لعمل القسم.' },
  { year: '2025-2026', icon: 'gear', text: 'تجاوز تحديات العام الدراسي وإنهاء العام بشكل لائق.' },
  { year: '2026-2027', icon: 'star', text: 'التحول الرقمي للقسم وإطلاق بوابة المرحلة الثانوية.' },
]

// لوحات العمل لكل سنة (الجداول والشيتات = لينكات Google Sheets / Drive)
export const years = [
  {
    label: '2026-2027', current: true, groups: [
      { title: 'لوحة قسم العربي (ثانوي) 2027', icon: 'calendar', tiles: [
        { title: 'الجدول الدراسي', icon: 'table', url: '' },
        { title: 'جداول المعلمين', icon: 'users', url: '' },
        { title: 'جدول الاختبارات', icon: 'clipboard', url: '' },
        { title: 'الخطة الأسبوعية لأولياء الأمور', icon: 'calendar', url: '' },
        { title: 'خطة التصوير الأسبوعية', icon: 'camera', url: '' },
        { title: 'رواد الفصول', icon: 'award', url: '' },
        { title: 'هيئة التدريس 2027', icon: 'users', url: '' },
        { title: 'مقرر اختبار الشهر', icon: 'file', url: '' },
      ] },
      { title: 'شيتات المعلمين 2026-2027', icon: 'file', tiles: [
        { title: 'شيتات الصف الأول الثانوي', icon: 'graduation', url: '' },
        { title: 'شيتات الصف الثاني الثانوي', icon: 'graduation', url: '' },
        { title: 'شيتات الصف الثالث الثانوي', icon: 'graduation', url: '' },
        { title: 'نماذج التقييمات الأسبوعية', icon: 'clipboard', url: '' },
      ] },
      { title: 'لوحة متابعة الفصول 2026-2027', icon: 'chart', tiles: [
        { title: 'سجل السلوك', icon: 'pin', url: '' },
        { title: 'حصر الغياب', icon: 'calendar', url: '' },
        { title: 'قائمة المهام', icon: 'todo', url: '' },
        { title: 'إحصائيات الفصول', icon: 'chart', url: '' },
      ] },
      { title: 'تقييم المعلمين 2027', icon: 'trophy', tiles: [
        { title: 'المعلمين', icon: 'clipboard', url: '' },
        { title: 'المعلمين الأوائل', icon: 'trophy', url: '' },
      ] },
    ],
  },
  { label: '2025-2026', current: false, groups: [
    { title: 'لوحة القسم 2026', icon: 'calendar', tiles: [
      { title: 'هيئة التدريس 2026', icon: 'users', url: '' },
      { title: 'الجدول الدراسي 2026', icon: 'table', url: '' },
      { title: 'رواد الفصول 2026', icon: 'award', url: '' },
    ] },
    { title: 'متابعة الفصول 2025-2026', icon: 'chart', tiles: [
      { title: 'حصر الغياب 2026', icon: 'calendar', url: '' },
      { title: 'إحصائيات الفصول 2026', icon: 'chart', url: '' },
    ] },
  ] },
  { label: '2024-2025', current: false, groups: [
    { title: 'لوحة القسم 2025', icon: 'calendar', tiles: [
      { title: 'هيئة التدريس 2025', icon: 'users', url: '' },
      { title: 'نتائج نهاية العام 2025', icon: 'chart', url: '' },
    ] },
  ] },
]

// تدريبات القسم (لينك الملف على Drive)
export const trainings = [
  { title: 'إدارة الفصل - دليل عملي للمعلم', url: '' },
  { title: 'الدليل التدريبي لمعلمي قسم العربي', url: '' },
  { title: 'استراتيجيات التعلم النشط في المرحلة الثانوية', url: '' },
  { title: 'بناء الاختبارات وجداول المواصفات', url: '' },
]

// مواقع تهمك
export const sites = [
  { name: 'بنك المعرفة المصري', url: 'https://www.ekb.eg', mark: 'EKB' },
  { name: 'MagicSchool', url: 'https://www.magicschool.ai', mark: 'M' },
  { name: 'ChatGPT', url: 'https://chatgpt.com', mark: 'GPT' },
  { name: 'Gemini', url: 'https://gemini.google.com', mark: '✦' },
  { name: 'Claude', url: 'https://claude.ai', mark: 'C' },
  { name: 'Gamma', url: 'https://gamma.app', mark: 'γ' },
]

// ألبومات القسم (slides: قائمة صور — لو فاضية بتظهر صور تجريبية بعدد sample)
export const albums = [
  {
    title: 'تكريم المتفوقين في البرمجة - أولى ثانوي',
    desc: 'تكريم أوائل مادة البرمجة والذكاء الاصطناعي في الصف الأول الثانوي',
    slides: [1, 2, 3, 4, 5].map((n) => `images/honors/${n}.jpg`),
  },
  { title: 'إنجازات 2025-2026', desc: 'أهم إنجازات قسم العربي خلال العام', slides: [], sample: 4 },
  { title: 'الأنشطة والفعاليات', desc: 'الأنشطة الصفية واللاصفية وفعاليات القسم', slides: [], sample: 6 },
  { title: 'من ذكريات القسم', desc: 'لحظات وذكريات من رحلة المرحلة الثانوية', slides: [], sample: 5 },
]
