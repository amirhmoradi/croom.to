import type { Comparison } from "./types";

// مقایسه‌های فارسی (برگردان lib/compare/en.ts).
// متن ساده: بدون پیوند، بدون HTML، بدون مارک‌داون.
// هر ادعا دربارهٔ محصول دیگر از صفحه‌های عمومی همان شرکت (فهرست sources) گرفته شده
// و در تاریخ CHECKED خوانده شده است. قیمت نمی‌نویسیم، چون عوض می‌شود و در هر منطقه فرق دارد:
// فقط نوع هزینه‌ای که صفحهٔ همان شرکت گفته است.
// هر ادعا دربارهٔ Croom از مستندات خود محصول است.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

// سطرهای مشترک دربارهٔ Croom، که در چند مقایسه عیناً تکرار می‌شوند.
const C = {
  what: "نرم‌افزار متن‌باز (با مجوز Apache License 2.0) که خودتان روی یک Raspberry Pi پشت تلویزیون نصب می‌کنید.",
  fee: "بدون مجوز، بدون حساب کاربری، بدون هزینه.",
  hardware: "Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5، هر دوربین و اسپیکرفون USB، هر نمایشگر HDMI.",
  zoom: "از راه Meeting SDK خودِ Zoom وارد می‌شود. جلسه‌های روی حساب Zoom خودتان کار می‌کنند. جلسه‌هایی که میزبانشان حساب دیگری است به اپ Meeting SDK خودتان نیاز دارند که در بازبینی Zoom تأیید شده باشد.",
  meet: "اتاق با کاربر Google Workspace خودش وارد می‌شود، با بی‌صدا کردن، دوربین، زیرنویس، چیدمان، چت و کارهای میزبان از روی میز.",
  laptop: "پشتیبانی نمی‌شود. به‌جای آن، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
  calendar: "فقط Google Calendar، از راه یک تقویم منبع در Google Workspace.",
  management: "داشبوردی که خودتان میزبانی می‌کنید. صفحه‌های اتاق با HTTP ساده برای هر کسی روی شبکهٔ محلی باز هستند؛ فقط Settings پشت پین است.",
  support: "ندارد. پروژه‌ای جوان و جامعه‌محور است، بدون پشتیبانی سازنده، بدون گواهی و بدون گارانتی.",
  servers: "نه سرور Croom، نه حساب کاربری و نه تله‌متری. اتاق با Zoom، Google، داشبورد خودتان و GitHub ارتباط می‌گیرد.",
  plainHttp: "سیاست امنیتی شما اجازه نمی‌دهد کنترل‌های اتاق با HTTP ساده و بدون ورود با حساب ارائه شوند.",
  workspace: "سازمان شما روی Google Workspace کار می‌کند و جلسه‌هایش روی Google Meet یا روی حساب Zoom خودتان است.",
};

export const COMPARISONS_FA: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom یا Zoom Rooms: مجوز Zoom Rooms بگیرید یا اتاق را روی Raspberry Pi بسازید؟",
    metaTitle: "Croom یا Zoom Rooms: مقایسه با جایگزین متن‌باز",
    description:
      "Zoom Rooms برای هر اتاق مجوز می‌خواهد و وارد Zoom، Teams، Meet و Webex می‌شود. Croom رایگان است، روی Raspberry Pi کار می‌کند و وارد Zoom و Meet می‌شود.",
    intro:
      "Zoom Rooms نرم‌افزار خودِ Zoom برای اتاق‌های جلسه است؛ برای هر اتاق مجوز می‌خواهد و روی دستگاه‌های اختصاصی Zoom Rooms یا روی یک رایانهٔ Windows یا Mac اجرا می‌شود. Croom نرم‌افزاری رایگان و متن‌باز است که یک Raspberry Pi را به سیستم اتاق برای Zoom و Google Meet تبدیل می‌کند. هر دو به یک نیاز پاسخ می‌دهند، اما در مقیاس‌هایی بسیار متفاوت.",
    verdict:
      "اگر سازمان شما با Zoom کار می‌کند و محصولی تجاری با سخت‌افزار دارای گواهی می‌خواهد که به جلسه‌های Teams، Google Meet و Webex هم برسد، Zoom Rooms انتخاب مطمئن‌تری است. Croom مناسب تیم کوچکی است که روی Google Workspace کار می‌کند، با نصب نرم‌افزار روی Raspberry Pi راحت است و مجوزی به‌ازای هر اتاق نمی‌خواهد. Croom پروژه‌ای جوان است و پشتیبانی سازنده ندارد، و جلسه‌های Zoom که میزبانشان حساب دیگری است اول به اپ Meeting SDK خودتان نیاز دارند که Zoom تأییدش کرده باشد.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "نرم‌افزار اتاق جلسهٔ Zoom، که روی یک دستگاه اختصاصی Zoom Rooms یا روی یک رایانهٔ Windows یا Mac اجرا می‌شود، همراه با یک کنترلر.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "یک مجوز Zoom Rooms برای هر اتاق، با صورت‌حساب ماهانه یا سالانه. Zoom یک دورهٔ آزمایشی ۳۰ روزه ارائه می‌دهد.",
        edge: "croom",
      },
      {
        criterion: "سخت‌افزار",
        croom: C.hardware,
        other: "یک دستگاه اختصاصی Zoom Rooms، یک iPad، یا یک رایانهٔ macOS یا Windows. Zoom سخت‌افزارهای دارای گواهی را فهرست می‌کند که با سازندگان بزرگ آزمایش شده‌اند.",
      },
      {
        criterion: "جلسه‌های Zoom",
        croom: C.zoom,
        other: "نرم‌افزار اتاق خودِ Zoom. راهنمای راه‌اندازی آن این‌ها را به‌عنوان پیش‌نیاز فهرست می‌کند: یک مجوز Zoom Rooms، یک دستگاه پشتیبانی‌شده و یک نقش مدیر.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Google Meet",
        croom: C.meet,
        other: "از راه تنظیم تعامل‌پذیری (interoperability) در Zoom وارد می‌شود. مقالهٔ Zoom می‌گوید این کار با یک دوربین، یک میکروفون و یک بلندگو، و فقط روی نمایشگر اول کار می‌کند.",
      },
      {
        criterion: "جلسه‌های Microsoft Teams و Webex",
        croom: C.laptop,
        other: "طرح Zoom Rooms ورود به جلسه‌های Teams و Webex را فهرست می‌کند. مقالهٔ قابلیت‌ها برای هر دو SIP و تلفن را فهرست می‌کند، و برای Teams کلاینت وب را.",
        edge: "other",
      },
      {
        criterion: "تقویم",
        croom: C.calendar,
        other: "Microsoft 365، Exchange، Google Calendar و Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "تابلوی در و رزرو",
        croom: "یک صفحهٔ تابلوی در با Use now و Book روی خودِ تابلو، و رزرو از روی نمایشگر میز.",
        other: "نمایشگرهای زمان‌بندی (scheduling displays)، که در طرح Rooms تعدادشان نامحدود ذکر شده، به‌علاوهٔ رزرو فضای کاری و یک حالت کیوسک.",
      },
      {
        criterion: "مدیریت و دسترسی",
        croom: C.management,
        other: "مدیریت متمرکز اتاق‌ها در پورتال وب Zoom، برای مدیرانی که نقششان Zoom Rooms را شامل می‌شود، با پایش از راه دور، به‌روزرسانی و گزارش‌های تحلیلی.",
        edge: "other",
      },
      {
        criterion: "گواهی و پشتیبانی",
        croom: C.support,
        other: "محصولی تجاری از Zoom با یک برنامهٔ سخت‌افزار دارای گواهی.",
        edge: "other",
      },
      {
        criterion: "حساب‌ها و سرورها",
        croom: C.servers,
        other: "اتاق‌ها در پورتال وب Zoom، زیر حساب Zoom شما، اضافه و مدیریت می‌شوند.",
      },
    ],
    body: [
      { type: "h2", text: "هر کدام چیست" },
      {
        type: "p",
        text: "Zoom Rooms نرم‌افزاری از Zoom است که نمایشگر، دوربین و کنترلر یک اتاق جلسه را می‌گرداند. راهنمای راه‌اندازی Zoom می‌گوید هر اتاق به یک دستگاه اختصاصی Zoom Rooms، یک iPad، یا یک رایانهٔ macOS یا Windows نیاز دارد، به‌علاوهٔ یک کنترلر، مگر اینکه نمایشگر یک دستگاه لمسی باشد. اتاق‌ها در پورتال وب Zoom اضافه و مدیریت می‌شوند. Croom برنامه‌ای متن‌باز برای یک Raspberry Pi پشت تلویزیون است. میان جلسه‌ها محافظ صفحه نشان می‌دهد، Google Calendar اتاق را می‌خواند، و وقتی کسی روی نمایشگر میز Join now را بزند وارد جلسه می‌شود. نه سرویس ابری Croom وجود دارد و نه حساب کاربری.",
      },
      { type: "h2", text: "تفاوت‌های واقعی" },
      {
        type: "p",
        text: "اولی گستره است. طرح Zoom Rooms ورود به جلسه‌های Microsoft Teams، Google Meet و Webex را، در کنار جلسه‌های خودِ Zoom، فهرست می‌کند، و همین‌طور یکپارچگی تقویم با Microsoft 365، Exchange و Google را. Croom فقط وارد Zoom و Google Meet می‌شود و فقط Google Calendar را می‌خواند، پس Google Workspace لازم دارد. برای تماس Teams یا Webex، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز می‌دهد.",
      },
      {
        type: "p",
        text: "دومی شیوهٔ ورود به خودِ Zoom است. Croom از Meeting SDK خودِ Zoom استفاده می‌کند. جلسه‌های روی حساب Zoom خودتان کار می‌کنند. جلسه‌هایی که میزبانشان حساب دیگری است به این‌ها نیاز دارند: اپ Meeting SDK خودتان که در بازبینی Zoom تأیید شده باشد، یک کاربر رایگان Zoom برای هر اتاق و یک اپ Server-to-Server. این مسیر هنوز روی جلسهٔ زنده‌ای با میزبان بیرونی تأیید نشده است. راستش را بخواهید، اگر میزبان بیشتر تماس‌های Zoom شما مشتری‌ها یا شریک‌هایتان هستند، این امروز یک مانع واقعی است.",
      },
      {
        type: "p",
        text: "سومی پختگی است. Zoom Rooms محصولی تجاری است با سخت‌افزار دارای گواهی و مدیریت متمرکز. Croom پروژه‌ای جوان است. صفحه‌های اتاق آن با HTTP ساده روی شبکهٔ محلی باز هستند و فقط Settings پشت پین است، و کنترل تلویزیون آن تا امروز با تلویزیون‌های شبیه‌سازی‌شده آزمایش شده است.",
      },
      { type: "h2", text: "هر کدام چه نوع هزینه‌ای دارد" },
      {
        type: "p",
        text: "Zoom Rooms برای هر اتاق یک مجوز می‌خواهد، با صورت‌حساب ماهانه یا سالانه، علاوه بر سخت‌افزار اتاق. Croom هزینهٔ مجوز ندارد. شما Raspberry Pi، یک دوربین و اسپیکرفون USB و یک نمایشگر می‌خرید و، اگر بخواهید، یک نمایشگر لمسی برای میز و یک پنل برای در. با وقتتان هم هزینه می‌دهید: خودتان نصبش می‌کنید، خودتان به‌روزش می‌کنید، و وقتی خراب شد خودتان درستش می‌کنید.",
      },
      { type: "h2", text: "چه کسی کدام را انتخاب کند" },
      {
        type: "p",
        text: "Zoom Rooms را انتخاب کنید اگر اتاق باید برای هر کسی که وارد می‌شود کار کند، روی هر پلتفرم بزرگی، و شرکتی پشتش باشد. Croom را انتخاب کنید اگر چند اتاق دارید، Google Workspace دارید، جلسه‌هایتان بیشتر روی حساب Zoom خودتان یا روی Meet است، و کسی در تیم هست که با Raspberry Pi و خط فرمان راحت است.",
      },
    ],
    chooseOther: [
      "میزبان جلسه‌هایتان اغلب سازمان‌های دیگرند، روی Zoom، Teams یا Webex، و اتاق باید از روی دعوت‌نامهٔ تقویم واردشان شود.",
      "تقویم اتاق‌هایتان در Microsoft 365 یا Exchange است.",
      "سخت‌افزار دارای گواهی، شرکتی پشت محصول و مدیریت متمرکز برای اتاق‌های زیاد می‌خواهید.",
      C.plainHttp,
      "کسی در تیم نمی‌خواهد نرم‌افزاری را روی Raspberry Pi نصب و نگهداری کند.",
    ],
    chooseCroom: [
      "با Google Workspace کار می‌کنید و جلسه‌هایتان روی Google Meet یا روی حساب Zoom خودتان است.",
      "برای سیستم اتاق نه مجوزی به‌ازای هر اتاق می‌خواهید و نه حسابی نزد یک شرکت.",
      "می‌خواهید نرم‌افزاری را که اتاقتان را می‌گرداند بخوانید و تغییر دهید. این نرم‌افزار با مجوز Apache License 2.0 است.",
      "نمایشگر میز، تابلوی در و محافظ صفحهٔ تلویزیون را از یک سیستم کوچک می‌خواهید، روی سخت‌افزاری که خودتان انتخاب می‌کنید.",
      "اتاق‌هایتان روی شبکه‌ای است که به آن اعتماد دارید، و کسی در تیم از این جور راه‌اندازی‌ها لذت می‌برد.",
    ],
    faq: [
      {
        q: "آیا اتاق Croom یک Zoom Room است؟",
        a: "نه. Croom از راه Meeting SDK خودِ Zoom وارد جلسه‌های Zoom می‌شود. نرم‌افزار Zoom Rooms نیست، از مجوز Zoom Rooms استفاده نمی‌کند و از Zoom گواهی ندارد.",
      },
      {
        q: "آیا Croom می‌تواند وارد جلسهٔ Zoom به میزبانی شرکتی دیگر شود؟",
        a: "نه به‌صورت آماده. جلسه‌های روی حساب Zoom خودتان کار می‌کنند. برای جلسه‌هایی که میزبانشان حساب دیگری است، سازمان شما به این‌ها نیاز دارد: اپ Meeting SDK خودش که در بازبینی Zoom تأیید شده باشد (می‌تواند فهرست‌نشده بماند)، یک کاربر رایگان Zoom برای هر اتاق و یک اپ Server-to-Server. این مسیر هنوز روی جلسهٔ زنده‌ای با میزبان بیرونی تأیید نشده است.",
      },
      {
        q: "آیا Zoom Rooms برای هر اتاق مجوز می‌خواهد؟",
        a: "راهنمای راه‌اندازی Zoom می‌گوید برای استقرار یک Zoom Room کامل، حساب شما باید مجوزهای Zoom Rooms یا یک دورهٔ آزمایشی رایگان ۳۰ روزه داشته باشد. صفحهٔ محصول آن این طرح را با صورت‌حساب به‌ازای هر اتاق، ماهانه یا سالانه، نشان می‌دهد.",
      },
      {
        q: "آیا Zoom Rooms روی Raspberry Pi اجرا می‌شود؟",
        a: "صفحه‌های نیازمندی‌های Zoom برای رایانهٔ اتاق Windows 11، macOS 12 یا بالاتر، یا دستگاه‌های اختصاصی مبتنی بر اندروید را توصیه می‌کنند. صفحه‌هایی که ما خواندیم نامی از Raspberry Pi نمی‌برند. Croom برای آن ساخته شده است.",
      },
    ],
    sources: [
      { label: "صفحهٔ محصول و طرح Zoom Rooms", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "پشتیبانی Zoom: شروع کار با Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "پشتیبانی Zoom: نیازمندی‌های سیستم Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "پشتیبانی Zoom: قابلیت‌های Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "پشتیبانی Zoom: ورود به جلسهٔ سرویس‌های دیگر از یک Zoom Room",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "پشتیبانی Zoom: تعامل‌پذیری Zoom Rooms با Google Meet",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Google Meet hardware ───────────────────────────
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom یا Google Meet hardware: برای آوردن Google Meet روی تلویزیون اتاق، مجوز Meet hardware لازم دارید؟",
    metaTitle: "Croom یا Google Meet hardware: مقایسه‌ای منصفانه",
    description:
      "Google Meet hardware دستگاه شرکای Google و برای هر کدام مجوز سالانه می‌خواهد. Croom بی‌هزینه روی Raspberry Pi کار می‌کند. هر دو Google Workspace می‌خواهند.",
    intro:
      "Google Meet hardware سیستم اتاق جلسهٔ Google است: دستگاه‌هایی از شرکایی مثل Asus، Logitech، Neat و HP Poly، که هر کدام یک مجوز Meet hardware دارند. Croom نرم‌افزاری رایگان و متن‌باز است که Google Meet و Zoom را از یک Raspberry Pi روی تلویزیون می‌آورد. هر دو برای سازمان‌هایی هستند که روی Google Workspace کار می‌کنند.",
    verdict:
      "Google Meet hardware راه خودِ Google برای اجرای Meet در یک اتاق است. از کنسول مدیریت Google (Google Admin console) مدیریت می‌شود و وارد جلسه‌های Zoom، Webex و Teams هم می‌شود. Croom بدون مجوز دستگاه و بدون سخت‌افزار شرکا کار می‌کند، اما پروژه‌ای جوان است که خودتان نصب و نگهداری‌اش می‌کنید، بدون پشتیبانی سازنده. اگر بیش از چند اتاق دارید، یا کسی را ندارید که به آن‌ها رسیدگی کند، Meet hardware مناسب‌تر است.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "دستگاه‌های اتاق از شرکای سخت‌افزاری Google که Google Meet را اجرا می‌کنند، هر کدام با مجوزی از Google.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "یک مجوز Meet hardware برای هر دستگاه، که برای دورهٔ یک‌ساله فروخته می‌شود، علاوه بر اشتراک Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "سخت‌افزار",
        croom: C.hardware,
        other: "دستگاه‌های سازگار با Google Meet از شرکایی که Google نام می‌برد: Asus، Logitech، Neat و HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "لازم است: یک تقویم منبع برای اتاق و یک کاربر Google Workspace برای هر اتاق.",
        other: "لازم است. مجوزها در کنسول مدیریت Google اختصاص داده می‌شوند و دستگاه‌ها همان‌جا مدیریت می‌شوند.",
      },
      {
        criterion: "اتاق چطور وارد Google Meet می‌شود",
        croom: "با کاربر Google Workspace خودِ اتاق که وارد حساب شده، از یک پروفایل مرورگر ماندگار، بعد از یک بار ورود به حساب.",
        other: "به‌عنوان یک دستگاه Meet hardware ثبت‌شده، با تقویمی که در کنسول مدیریت به آن اختصاص داده شده است.",
      },
      {
        criterion: "جلسه‌های Zoom",
        croom: C.zoom,
        other: "تعامل‌پذیری داخلی، که به‌طور پیش‌فرض روشن است، بدون هزینهٔ اضافه. زیرنویس، فرستادن چت و دو نمایشگر در این تماس‌ها پشتیبانی نمی‌شوند.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Microsoft Teams و Webex",
        croom: C.laptop,
        other: "تعامل‌پذیری داخلی برای Webex و Teams، که به‌طور پیش‌فرض روشن است. ارائه از راه HDMI در تماس‌های Teams در فهرست موارد پشتیبانی‌نشده آمده است.",
        edge: "other",
      },
      {
        criterion: "تقویم و رزرو",
        croom: "Google Calendar. اتاق از روی نمایشگرهایش جلسه رزرو می‌کند، لغو می‌کند و پایان می‌دهد، و یک نسخهٔ محلی نگه می‌دارد برای وقتی که به Google دسترسی نیست.",
        other: "Google Calendar. به هر دستگاه یک تقویم اختصاص داده می‌شود، و افراد از راه Calendar جلسه زمان‌بندی می‌کنند و وارد آن می‌شوند.",
      },
      {
        criterion: "مدیریت و دسترسی",
        croom: C.management,
        other: "دستگاه‌ها از کنسول مدیریت Google ثبت می‌شوند، مجوز می‌گیرند و مدیریت می‌شوند.",
        edge: "other",
      },
      {
        criterion: "گواهی و پشتیبانی",
        croom: C.support,
        other: "محصولی تجاری از Google Workspace، روی دستگاه‌هایی از شرکای سخت‌افزاری‌ای که Google نام برده است.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "هر کدام چیست" },
      {
        type: "p",
        text: "Google در توصیف Meet hardware می‌گوید دستگاه‌های اتاق جلسه از شرکایش هستند که Google Meet را به اتاق‌هایی با هر اندازه می‌آورند. این دستگاه‌ها به شکل کیت، ویدیوبار و بورد عرضه می‌شوند. هر کدام در Google Workspace شما ثبت می‌شود، در کنسول مدیریت Google یک مجوز و یک تقویم می‌گیرد، و بعد افراد از راه Calendar با آن وارد جلسه می‌شوند. Croom برنامه‌ای متن‌باز برای یک Raspberry Pi پشت تلویزیون است. Google Calendar اتاق را با یک حساب سرویس می‌خواند، میان جلسه‌ها محافظ صفحه نشان می‌دهد، و وقتی کسی روی نمایشگر میز Join now را بزند وارد جلسه می‌شود.",
      },
      { type: "h2", text: "تفاوت‌های واقعی" },
      {
        type: "p",
        text: "هر دو Google Workspace لازم دارند. تفاوت در این است که اتاق چطور وارد جلسه می‌شود. دستگاه Meet hardware یک دستگاه دارای مجوز Google است. Croom چنین جایگاهی ندارد: Meet مهمان خودکار را نمی‌پذیرد، پس هر اتاق Croom با کاربر Google Workspace خودش وارد می‌شود، از یک پروفایل مرورگر که یک بار روی تلویزیون با آن وارد حساب شده‌اند.",
      },
      {
        type: "p",
        text: "Meet hardware گسترهٔ بیشتری هم دارد. صفحه‌های راهنمای Google می‌گویند این دستگاه‌ها از راه تعامل‌پذیری داخلی، که به‌طور پیش‌فرض روشن است، وارد جلسه‌های Zoom، Webex و Microsoft Teams می‌شوند، و بعضی قابلیت‌ها در آن تماس‌ها نیست. Croom فقط وارد Zoom و Google Meet می‌شود. Teams و Webex پشتیبانی نمی‌شوند؛ به‌جای آن، Laptop mode اتاق را به یک لپ‌تاپ قرض می‌دهد. در Zoom، جلسه‌های روی حساب خودتان کار می‌کنند، اما برای جلسه‌هایی که میزبانشان حساب دیگری است، اپ Meeting SDK خودتان باید از بازبینی Zoom بگذرد.",
      },
      {
        type: "p",
        text: "راستش را بخواهید، Croom پروژه‌ای جوان است. صفحه‌های اتاق آن با HTTP ساده روی شبکهٔ محلی باز هستند و فقط Settings پشت پین است. پشتیبانی سازنده، گواهی و گارانتی ندارد، و کنترل تلویزیون آن تا امروز با تلویزیون‌های شبیه‌سازی‌شده آزمایش شده است.",
      },
      { type: "h2", text: "هر کدام چه نوع هزینه‌ای دارد" },
      {
        type: "p",
        text: "Meet hardware یعنی خریدن یک دستگاه از یکی از شرکا و یک مجوز Meet hardware برای آن. Google می‌گوید این مجوز برای دورهٔ یک‌ساله فروخته می‌شود، علاوه بر اشتراک Google Workspace شما، و اینکه تعداد کم را می‌شود مستقیم در کنسول مدیریت خرید و تعداد بیشتر را از راه یک نمایندهٔ فروش. Croom هزینهٔ مجوز ندارد. شما Raspberry Pi، یک دوربین و اسپیکرفون USB و یک نمایشگر می‌خرید، و به هر اتاق یک کاربر Google Workspace می‌دهید. با وقتتان هم هزینه می‌دهید: خودتان نصب، به‌روزرسانی و تعمیرش می‌کنید.",
      },
      { type: "h2", text: "چه کسی کدام را انتخاب کند" },
      {
        type: "p",
        text: "Meet hardware را انتخاب کنید اگر اتاق‌ها باید متمرکز مدیریت شوند، وارد هر پلتفرمی شوند که در دعوت‌نامه آمده، و سرپا نگه داشتنشان کار کس دیگری باشد. Croom را انتخاب کنید اگر چند اتاق روی شبکه‌ای دارید که به آن اعتماد دارید، جلسه‌هایتان روی Google Meet یا حساب Zoom خودتان است، و کسی را دارید که با Raspberry Pi راحت است.",
      },
    ],
    chooseOther: [
      "محصول اتاق جلسهٔ خودِ Google را می‌خواهید، که در کنسول مدیریت Google ثبت و مدیریت شود.",
      "اتاق باید وارد جلسه‌های Teams یا Webex شود، یا وارد جلسه‌های Zoom که میزبانشان سازمان‌های دیگرند.",
      "اتاق‌های زیادی دارید و یک کنسول برای همه‌شان می‌خواهید.",
      C.plainHttp,
      "ترجیح می‌دهید یک دستگاه آماده بخرید تا اینکه یکی را سرهم و نگهداری کنید.",
    ],
    chooseCroom: [
      "چند اتاق دارید و نمی‌خواهید برای هر دستگاه مجوز سالانه بگیرید.",
      "می‌خواهید از یک Raspberry Pi و یک دوربین و اسپیکرفون USB استفاده کنید که از قبل دارید یا آزادانه انتخاب می‌کنید.",
      "می‌خواهید اتاق از روی نمایشگر میز و تابلوی در جلسه رزرو کند، لغو کند و پایان دهد، با یک نسخهٔ محلی از تقویم.",
      "روی حساب Zoom خودتان هم جلسه دارید و می‌خواهید همان اتاق وارد هر دو شود.",
      "نرم‌افزار متن‌باز می‌خواهید، بدون حساب نزد هیچ شرکتی، و آماده‌اید خودتان به آن رسیدگی کنید.",
    ],
    faq: [
      {
        q: "آیا Google Meet hardware مجوز لازم دارد؟",
        a: "بله. راهنمای Google می‌گوید باید برای هر دستگاه یک مجوز Meet hardware بخرید و به آن اختصاص دهید، مجوزها برای دورهٔ یک‌ساله فروخته می‌شوند، و علاوه بر اشتراک Google Workspace شما لازم‌اند.",
      },
      {
        q: "آیا Meet hardware می‌تواند وارد جلسه‌های Zoom یا Teams شود؟",
        a: "راهنمای Google می‌گوید دستگاه‌های Meet hardware می‌توانند بدون هزینهٔ اضافه وارد تماس‌های Webex، Zoom و Microsoft Teams شوند، و این قابلیت به‌طور پیش‌فرض روشن است. قابلیت‌هایی را هم فهرست می‌کند که در آن تماس‌ها پشتیبانی نمی‌شوند، مثل زیرنویس و فرستادن پیام چت.",
      },
      {
        q: "آیا Croom بدون Google Workspace کار می‌کند؟",
        a: "نه. Croom یک تقویم منبع Google Workspace را برای اتاق می‌خواند، و هر اتاق با کاربر Google Workspace خودش وارد Google Meet می‌شود. تقویم‌های Microsoft 365 پشتیبانی نمی‌شوند.",
      },
      {
        q: "آیا Croom یک دستگاه رسمی Google Meet است؟",
        a: "نه. Croom یک پروژهٔ متن‌باز مستقل است. Meet hardware نیست، از Google گواهی ندارد، و پشتیبانی سازنده یا گارانتی ندارد.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "راهنمای Google Workspace: آشنایی با Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "راهنمای Google Workspace: خرید مجوزهای Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "راهنمای Google Workspace: پرسش‌های رایج تعامل‌پذیری Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "راهنمای Google Workspace: اجازه دادن به Meet hardware برای ورود به سرویس‌های ویدیوکنفرانس دیگر",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Microsoft Teams Rooms ───────────────────────────
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom یا Microsoft Teams Rooms: یک سیستم اتاق متن‌باز می‌تواند جای Teams Room را بگیرد؟",
    metaTitle: "Croom یا Microsoft Teams Rooms: مقایسه‌ای صادقانه",
    description:
      "Teams Rooms روی دستگاه‌های دارای گواهی با مجوز Basic یا Pro اجرا می‌شود و وارد Teams، Zoom، Webex و Meet می‌شود. Croom رایگان است اما وارد Teams نمی‌شود.",
    intro:
      "Microsoft Teams Rooms سیستم اتاق جلسهٔ Microsoft برای جلسه‌های Teams است، که روی دستگاه‌های دارای گواهی با Windows یا اندروید و با یک مجوز Teams Rooms اجرا می‌شود. Croom نرم‌افزاری رایگان و متن‌باز برای Raspberry Pi است که وارد Zoom و Google Meet می‌شود. پاسخ کوتاه: اگر جلسه‌هایتان روی Teams است، Croom امروز نمی‌تواند جای Teams Room را بگیرد.",
    verdict:
      "برای سازمانی که روی Microsoft 365 کار می‌کند، Teams Rooms ابزار درست است. به‌صورت بومی وارد جلسه‌های Teams می‌شود، تقویم اتاق‌ها را از Exchange می‌خواند، و می‌تواند به‌عنوان مهمان وارد جلسه‌های Zoom، Webex و Google Meet شود. Croom نه از Teams پشتیبانی می‌کند و نه از تقویم‌های Microsoft 365. Croom فقط جایی معنا دارد که سازمان روی Google Workspace کار می‌کند، جلسه‌هایش روی Zoom یا Meet است، و حاضر است یک پروژهٔ متن‌باز جوان را خودش نگهداری کند.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "نرم‌افزار اتاق جلسهٔ Microsoft برای Teams، روی یک ماژول محاسباتی Windows با کنسول لمسی، یک دستگاه اندرویدی، یا یک Surface Hub.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "هر دستگاه جلسهٔ مشترک به یک مجوز Teams Rooms نیاز دارد. Basic همراه با یک سیستم دارای گواهی بدون هزینهٔ اضافه می‌آید، برای حداکثر ۲۵ اتاق. Pro مجوزی پولی به‌ازای هر اتاق است که سالانه پرداخت می‌شود.",
      },
      {
        criterion: "سخت‌افزار",
        croom: C.hardware,
        other: "سیستم‌ها و لوازم جانبی دارای گواهی Teams Rooms از شرکای سازندهٔ دستگاه Microsoft. Microsoft فهرست آن‌ها را منتشر می‌کند.",
      },
      {
        criterion: "جلسه‌های Microsoft Teams",
        croom: C.laptop,
        other: "بومی: ورود با یک لمس، ورود با نزدیک شدن (proximity join) و ورود با شناسهٔ جلسه.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Zoom",
        croom: C.zoom,
        other: "Direct Guest Join با Basic یا Pro، با کیفیت حداکثر 720p روی یک نمایشگر، یا ورود با SIP با Pro و یک طرح پولی شماره‌گیری SIP.",
      },
      {
        criterion: "جلسه‌های Google Meet",
        croom: C.meet,
        other: "Direct Guest Join از روی تقویم یا با شناسهٔ جلسه، یا ورود با SIP با Pro و یک طرح پولی شماره‌گیری SIP.",
      },
      {
        criterion: "جلسه‌های Webex",
        croom: "پشتیبانی نمی‌شود.",
        other: "Direct Guest Join از روی تقویم، یا ورود با SIP با Pro و یک طرح پولی شماره‌گیری SIP.",
        edge: "other",
      },
      {
        criterion: "تقویم",
        croom: "فقط Google Calendar، از راه یک تقویم منبع در Google Workspace. تقویم‌های Microsoft 365 پشتیبانی نمی‌شوند.",
        other: "یک صندوق پستی اتاق در Exchange Online روی حساب منبع (resource account) اتاق. Exchange Server به پیکربندی هیبریدی نیاز دارد.",
      },
      {
        criterion: "مدیریت و امنیت",
        croom: C.management,
        other: "مرکز مدیریت Teams (Teams admin center) و Pro Management Portal. بوت امن (secure boot) و Assigned Access با هر دو مجوز؛ پیکربندی از راه دور، گزارش‌های تحلیلی و Conditional Access با Pro.",
        edge: "other",
      },
      {
        criterion: "گواهی و پشتیبانی",
        croom: C.support,
        other: "برنامهٔ گواهی دستگاه‌های Teams از Microsoft (Teams Devices Certification Program) طراحی و عملکرد سخت‌افزار را پوشش می‌دهد، از جمله امنیت و کیفیت صدا و تصویر.",
        edge: "other",
      },
      {
        criterion: "حساب‌ها و سرورها",
        croom: C.servers,
        other: "دستگاه با حساب منبع خودش وارد Microsoft 365 می‌شود و به دسترسی شبکه به سرویس‌های Microsoft نیاز دارد.",
      },
    ],
    body: [
      { type: "h2", text: "هر کدام چیست" },
      {
        type: "p",
        text: "Microsoft Teams Rooms همان اپ Teams برای یک اتاق مشترک است. Microsoft سیستم Teams Rooms را چنین تعریف می‌کند: یک ماژول محاسباتی Windows با کنسول لمسی، یک دستگاه اندرویدی با کنسول، یا یک Surface Hub. هر دستگاه با یک حساب منبع وارد می‌شود که یک صندوق پستی Exchange دارد، و افراد برای رزرو اتاق همان را دعوت می‌کنند. Croom برنامه‌ای متن‌باز برای یک Raspberry Pi پشت تلویزیون است. Google Calendar اتاق را می‌خواند، میان جلسه‌ها محافظ صفحه نشان می‌دهد، و وقتی کسی روی نمایشگر میز Join now را بزند وارد جلسهٔ Zoom یا Google Meet می‌شود.",
      },
      { type: "h2", text: "تفاوت‌های واقعی" },
      {
        type: "p",
        text: "این دو در دو دنیای جدا هستند. Teams Rooms مال دنیای Microsoft 365 است: جلسه‌های Teams، تقویم‌های Exchange، مرکز مدیریت Teams. Croom مال دنیای Google Workspace است: Google Calendar و Google Meet، به‌علاوهٔ Zoom. Croom وارد جلسه‌های Teams نمی‌شود و تقویم‌های Microsoft 365 را نمی‌خواند. راه جایگزینش Laptop mode است، که دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد و آن بازهٔ زمانی را در تقویم اتاق پر می‌کند.",
      },
      {
        type: "p",
        text: "Teams Rooms از مرز پلتفرم‌ها هم می‌گذرد. مستندات Microsoft قابلیت Direct Guest Join را برای جلسه‌های Webex، Zoom و Google Meet توصیف می‌کند، با کیفیت حداکثر 720p روی یک نمایشگر، و یک مسیر SIP با مجوز Pro. Croom از راه Meeting SDK خودِ Zoom وارد Zoom می‌شود، و برای جلسه‌هایی که میزبانشان حساب Zoom دیگری است، اپ Meeting SDK خودتان باید از بازبینی Zoom بگذرد.",
      },
      {
        type: "p",
        text: "راستش را دربارهٔ بقیه بخواهید: Croom پروژه‌ای جوان است، بدون پشتیبانی سازنده، بدون گواهی و بدون گارانتی. صفحه‌های اتاق آن با HTTP ساده روی شبکهٔ محلی باز هستند و فقط Settings پشت پین است، و کنترل تلویزیون آن تا امروز با تلویزیون‌های شبیه‌سازی‌شده آزمایش شده است.",
      },
      { type: "h2", text: "هر کدام چه نوع هزینه‌ای دارد" },
      {
        type: "p",
        text: "Teams Rooms یعنی خریدن یک سیستم دارای گواهی و اختصاص دادن یک مجوز Teams Rooms به آن. Microsoft می‌گوید Basic برای حداکثر ۲۵ اتاق بدون هزینهٔ اضافه است، و Pro مجوزی پولی به‌ازای هر اتاق است که قابلیت‌هایی مثل دو نمایشگر، مدیریت از راه دور و گزارش‌های تحلیلی دستگاه‌ها را اضافه می‌کند. Croom هزینهٔ مجوز ندارد. شما Raspberry Pi، یک دوربین و اسپیکرفون USB و یک نمایشگر می‌خرید، Google Workspace لازم دارید، و وقت خودتان را صرف نصب و نگهداری آن می‌کنید.",
      },
      { type: "h2", text: "چه کسی کدام را انتخاب کند" },
      {
        type: "p",
        text: "اگر سازمان شما از Microsoft 365 استفاده می‌کند و جلسه‌هایش روی Teams است، Teams Rooms را انتخاب کنید. Croom آنجا جایگزین نیست. اگر روی Google Workspace کار می‌کنید، جلسه‌هایتان روی Google Meet یا حساب Zoom خودتان است، و فقط گاه‌به‌گاه دعوت Teams می‌گیرید، Croom با Laptop mode می‌تواند یک اتاق کوچک را پوشش دهد.",
      },
    ],
    chooseOther: [
      "جلسه‌های سازمان شما روی Microsoft Teams است. Croom وارد جلسه‌های Teams نمی‌شود.",
      "تقویم اتاق‌هایتان در Exchange یا Microsoft 365 است. Croom فقط Google Calendar را می‌خواند.",
      "سخت‌افزار دارای گواهی و مدیریت متمرکز می‌خواهید، با Conditional Access و گزارش‌های تحلیلی دستگاه‌ها در مجوز Pro.",
      "حداکثر ۲۵ اتاق دارید و مجوز Basic نیازتان را بدون هزینهٔ مجوز اضافه برآورده می‌کند.",
      "اتاق باید وارد جلسه‌های Webex هم بشود، یا وارد جلسه‌های Zoom که میزبانشان سازمان‌های دیگرند.",
    ],
    chooseCroom: [
      C.workspace,
      "دعوت‌های Teams کم پیش می‌آید، و برای آن‌ها وصل کردن یک لپ‌تاپ به اتاق از راه Laptop mode پذیرفتنی است.",
      "می‌خواهید از یک Raspberry Pi و دوربین و اسپیکرفون USB به انتخاب خودتان استفاده کنید، بدون مجوز اتاق.",
      "نرم‌افزار متن‌بازی می‌خواهید که بتوانید بخوانید و تغییرش دهید، و آماده‌اید خودتان نگهداری‌اش کنید.",
    ],
    faq: [
      {
        q: "آیا Croom می‌تواند وارد جلسهٔ Microsoft Teams شود؟",
        a: "نه. Teams پشتیبانی نمی‌شود. برای تماس Teams، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد و آن بازهٔ زمانی را در تقویم اتاق پر می‌کند.",
      },
      {
        q: "آیا Teams Rooms Basic رایگان است؟",
        a: "Microsoft می‌گوید Teams Rooms Basic تجربه‌های اصلی جلسه را بدون هزینهٔ اضافه در اختیار سازمان‌هایی می‌گذارد که یک سیستم Teams Rooms دارای گواهی می‌خرند، و اینکه تا ۲۵ مجوز Basic را می‌شود اختصاص داد. فراتر از آن، یا برای قابلیت‌های Pro، مجوز Teams Rooms Pro لازم است.",
      },
      {
        q: "آیا یک Teams Room می‌تواند وارد جلسه‌های Zoom یا Google Meet شود؟",
        a: "بله، طبق مستندات Microsoft. Direct Guest Join جلسه‌های Webex، Zoom و Google Meet را پوشش می‌دهد، با محدودیت‌هایی مثل ویدیوی 720p، یک نمایشگر و نبودِ اشتراک محتوا از راه HDMI. یک مسیر SIP هم با مجوز Pro و یک طرح پولی شماره‌گیری SIP در دسترس است.",
      },
      {
        q: "آیا Croom با تقویم‌های Microsoft 365 کار می‌کند؟",
        a: "نه. Croom یک تقویم منبع Google Workspace را می‌خواند. پشتیبانی از تقویم Microsoft 365 امروز در دسترس نیست.",
      },
    ],
    sources: [
      {
        label: "صفحهٔ محصول Microsoft Teams Rooms",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: مجوزهای Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: جلسه‌های سرویس‌های دیگر در Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: سیستم‌ها و لوازم جانبی دارای گواهی Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: ساخت و پیکربندی حساب‌های منبع برای Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: آماده‌سازی محیط برای Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Cisco Room Kit ───────────────────────────
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom یا Cisco Room Kit: آیا اتاقی با Raspberry Pi جایگزینی واقع‌بینانه برای دستگاه‌های همکاری Cisco است؟",
    metaTitle: "Croom یا Cisco Room Kit: مقایسه با اتاق متن‌باز",
    description:
      "Cisco Room Kit با RoomOS کار می‌کند و وارد Webex، Teams، Zoom و Google Meet می‌شود. Croom، نرم‌افزاری رایگان برای Raspberry Pi، وارد Zoom و Meet می‌شود.",
    intro:
      "دستگاه‌های Cisco Room Kit سیستم‌های اتاقی هستند که برای همین کار ساخته شده‌اند: یک کدک، یک دوربین و یک کنترلر لمسی که RoomOS متعلق به Cisco را اجرا می‌کنند و از Control Hub مدیریت می‌شوند. Croom نرم‌افزاری رایگان و متن‌باز است که با یک Raspberry Pi و یک دوربین USB اتاقی ساده‌تر می‌سازد. این دو برای اتاق‌هایی بسیار متفاوت ساخته شده‌اند.",
    verdict:
      "دستگاه‌های Cisco انتخاب اتاق‌های بزرگ‌تر، محیط‌های چندپلتفرمی و تیم‌های IT هستند که مدیریت متمرکز، مدیریت رمزگذاری‌شده و گارانتی لازم دارند. Croom یک اتاق کوچک روی Google Workspace را که جلسه‌هایش روی Zoom یا Google Meet است پوشش می‌دهد، به قیمت قطعه‌ها و وقت خودتان. Croom وارد Webex یا Teams نمی‌شود، پشتیبانی سازنده ندارد، و پروژه‌ای جوان است.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "سخت‌افزار و نرم‌افزار با هم: کیت‌هایی با یک کدک، یک دوربین و یک کنترلر لمسی Room Navigator، که Cisco RoomOS را اجرا می‌کنند.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "خرید سخت‌افزار. برگه‌های مشخصات Cisco بعضی گزینه‌های نرم‌افزاری را با سفارش جداگانه فهرست می‌کنند، و حالت واردشده به حساب Zoom (signed-in mode) به اشتراک Zoom Rooms نیاز دارد.",
      },
      {
        criterion: "سخت‌افزار",
        croom: "Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5 و هر دوربین و اسپیکرفون USB. روی Logitech MeetUp ساخته شده است.",
        other: "کدک‌ها، دوربین‌ها و کنترلرهای خودِ Cisco. برگهٔ مشخصات Room Kit EQ یک دوربین چندلنزی و واحد پردازش برای اتاق‌های بزرگ را توصیف می‌کند.",
      },
      {
        criterion: "جلسه‌های Webex",
        croom: C.laptop,
        other: "بومی، با رمزگذاری سرتاسری برای تماس‌ها و جلسه‌های Webex که در برگه‌های مشخصات آمده است.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Microsoft Teams",
        croom: "پشتیبانی نمی‌شود.",
        other: "از راه WebRTC یا یکپارچگی ویدیویی Cisco (CVI)، بعد از فعال‌سازی در Control Hub. بعضی مدل‌ها می‌توانند خودِ Microsoft Teams Rooms را اجرا کنند.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Zoom",
        croom: C.zoom,
        other: "چهار راه، طبق راهنمای Cisco: SIP، Conference Room Connector متعلق به Zoom، حالت مهمان، یا حالت واردشده به حساب با اشتراک Zoom Rooms، روی مدل‌های پشتیبانی‌شده.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Google Meet",
        croom: C.meet,
        other: "از راه WebRTC، بعد از فعال‌سازی در Control Hub. ورود با یک دکمه به Hybrid Calendar متعلق به Cisco با Google یا Microsoft 365 نیاز دارد.",
      },
      {
        criterion: "تقویم",
        croom: C.calendar,
        other: "Google Calendar، Microsoft Exchange یا Office 365، از راه Hybrid Calendar متعلق به Cisco.",
        edge: "other",
      },
      {
        criterion: "کجا ثبت می‌شود",
        croom: "هیچ‌جا. نه سرور Croom، نه حساب کاربری و نه تله‌متری. اتاق با Zoom، Google، داشبورد خودتان و GitHub ارتباط می‌گیرد.",
        other: "در ابر Webex، یا درون سازمان (on premises) در Cisco Unified Communications Manager.",
      },
      {
        criterion: "مدیریت و امنیت",
        croom: C.management,
        other: "Control Hub برای آماده‌سازی دستگاه‌ها (provisioning)، پایش و گزارش‌های تحلیلی. مدیریت از راه HTTPS و SSH، و رسانهٔ رمزگذاری‌شده، طبق برگه‌های مشخصات.",
        edge: "other",
      },
      {
        criterion: "گارانتی و پشتیبانی",
        croom: C.support,
        other: "گارانتی محدود یک‌ساله برای کیت‌هایی که برگهٔ مشخصاتشان را خواندیم، و Cisco Support (پشتیبانی Cisco).",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "هر کدام چیست" },
      {
        type: "p",
        text: "Cisco Room Kit بسته‌ای از سخت‌افزارهای Cisco است. برگهٔ مشخصات Room Kit Pro G2 یک کدک، یک دوربین و یک کنترلر لمسی Room Navigator را فهرست می‌کند. این دستگاه‌ها RoomOS را اجرا می‌کنند و در Control Hub، داشبورد ابری Cisco، مدیریت می‌شوند. برگهٔ مشخصات Room Kit EQ می‌گوید آن دستگاه می‌تواند در ابر Webex یا درون سازمان (on premises) ثبت شود. Croom برنامه‌ای متن‌باز برای یک Raspberry Pi پشت تلویزیون است، با یک دوربین و اسپیکرفون USB. Google Calendar اتاق را می‌خواند، میان جلسه‌ها محافظ صفحه نشان می‌دهد، و وقتی کسی روی نمایشگر میز Join now را بزند وارد جلسه می‌شود.",
      },
      { type: "h2", text: "تفاوت‌های واقعی" },
      {
        type: "p",
        text: "از پلتفرم‌ها شروع کنیم. دستگاه‌های Cisco به‌صورت بومی وارد Webex می‌شوند، و صفحه‌های راهنمای Cisco ورود به Microsoft Teams و Google Meet را از راه WebRTC و ورود به Zoom را به چهار روش مختلف توصیف می‌کنند. بعضی مدل‌ها می‌توانند Microsoft Teams Rooms یا Zoom Rooms را به‌عنوان رابط خودِ اتاق اجرا کنند. Croom فقط وارد Zoom و Google Meet می‌شود. Webex و Teams پشتیبانی نمی‌شوند؛ به‌جای آن، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به یک لپ‌تاپ می‌دهد. در Zoom، برای جلسه‌هایی که میزبانشان حساب دیگری است، اپ Meeting SDK خودتان باید از بازبینی Zoom بگذرد.",
      },
      {
        type: "p",
        text: "بعد امنیت و مدیریت. برگه‌های مشخصات Cisco مدیریت از راه HTTPS و SSH، رسانهٔ رمزگذاری‌شده و رمزگذاری سرتاسری برای جلسه‌های Webex را فهرست می‌کنند. صفحه‌های اتاق Croom با HTTP ساده روی شبکهٔ محلی باز هستند، و فقط Settings پشت پین است. HTTPS روی دستگاه‌ها ساخته نشده است. داشبورد Croom چیزی است که خودتان میزبانی می‌کنید.",
      },
      {
        type: "p",
        text: "راستش را بخواهید، این رقابتی میان دو هم‌وزن نیست. Cisco سخت‌افزار مهندسی‌شده می‌فروشد، با گارانتی و یک سازمان پشتیبانی. Croom پروژه‌ای جوان است، بدون پشتیبانی سازنده، بدون گواهی و بدون گارانتی، و کنترل تلویزیون آن تا امروز با تلویزیون‌های شبیه‌سازی‌شده آزمایش شده است.",
      },
      { type: "h2", text: "هر کدام چه نوع هزینه‌ای دارد" },
      {
        type: "p",
        text: "با Cisco کیت را می‌خرید. برگه‌های مشخصات بعضی گزینه‌های نرم‌افزاری را با سفارش جداگانه فهرست می‌کنند، و راهنمای Cisco می‌گوید تجربهٔ واردشده به حساب Zoom به اشتراک Zoom Rooms هم نیاز دارد. شرایط هر مجوز یا اشتراک دیگری را باید از Cisco یا یک نمایندهٔ فروش پرسید. با Croom هزینهٔ مجوزی در کار نیست. شما یک Raspberry Pi، یک دوربین و اسپیکرفون USB و یک نمایشگر می‌خرید، Google Workspace لازم دارید، و وقت خودتان را صرف نصب و نگهداری می‌کنید.",
      },
      { type: "h2", text: "چه کسی کدام را انتخاب کند" },
      {
        type: "p",
        text: "Cisco را انتخاب کنید برای اتاق‌های هیئت‌مدیره، برای سازمان‌هایی که روی Webex یا Teams کار می‌کنند، و هر جا که IT مدیریت رمزگذاری‌شده و قرارداد لازم دارد. Croom را انتخاب کنید برای یک اتاق کوچک روی شبکه‌ای مورد اعتماد، در سازمانی که روی Google Workspace کار می‌کند، جلسه‌هایش روی Google Meet یا حساب Zoom خودش است و کسی را دارد که با رغبت یک Raspberry Pi را بگرداند.",
      },
    ],
    chooseOther: [
      "جلسه‌هایتان روی Webex یا Microsoft Teams است. Croom وارد هیچ‌کدام نمی‌شود.",
      "یک اتاق بزرگ را تجهیز می‌کنید و دوربین، صدا و کنترلری می‌خواهید که به‌صورت یک سیستم واحد مهندسی شده باشند.",
      "IT مدیریت رمزگذاری‌شده و مدیریت متمرکز همهٔ اتاق‌ها را الزامی می‌داند.",
      "به گارانتی و سازمان پشتیبانی یک شرکت پشت اتاق نیاز دارید.",
      "می‌خواهید این امکان را داشته باشید که دستگاه‌ها را درون سازمان ثبت کنید، نه در ابر.",
    ],
    chooseCroom: [
      "یک اتاق کوچک و بودجهٔ کم دارید، و یک Raspberry Pi با دوربین و اسپیکرفون USB کافی است.",
      C.workspace,
      "نرم‌افزار متن‌باز می‌خواهید، بدون هزینهٔ مجوز و بدون حساب نزد هیچ شرکتی.",
      "اتاق‌هایتان روی شبکه‌ای است که به آن اعتماد دارید، و کسی در تیم می‌تواند سیستم را نصب و نگهداری کند.",
    ],
    faq: [
      {
        q: "آیا Croom می‌تواند وارد جلسه‌های Webex شود؟",
        a: "نه. Webex پشتیبانی نمی‌شود. Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد، تا کسی بتواند تماس Webex را از رایانهٔ خودش برگزار کند.",
      },
      {
        q: "آیا دستگاه‌های Cisco Room Kit به ابر Webex نیاز دارند؟",
        a: "نه لزوماً. برگهٔ مشخصات Room Kit EQ از Cisco می‌گوید دستگاه می‌تواند درون سازمان یا در ابر Webex ثبت شود، و ثبت بومی در Cisco Unified Communications Manager را فهرست می‌کند.",
      },
      {
        q: "آیا یک دستگاه اتاق Cisco می‌تواند وارد جلسه‌های Zoom و Google Meet شود؟",
        a: "بله، طبق صفحه‌های راهنمای Cisco. ورود به Google Meet از راه WebRTC است، بعد از اینکه در Control Hub فعال شود. به Zoom می‌شود با SIP، از راه Conference Room Connector متعلق به Zoom، یا در حالت مهمان یا حالت واردشده به حساب روی مدل‌های پشتیبانی‌شده وارد شد.",
      },
      {
        q: "آیا اتاق Croom به اندازهٔ یک دستگاه Cisco امن است؟",
        a: "نه. برگه‌های مشخصات Cisco مدیریت از راه HTTPS و SSH و رسانهٔ رمزگذاری‌شده را فهرست می‌کنند. صفحه‌های اتاق Croom با HTTP ساده روی شبکهٔ محلی باز هستند و فقط Settings پشت پین است، پس هر کسی که بتواند به دستگاه برسد می‌تواند جلسه را کنترل کند. اتاق‌های Croom را روی شبکه‌ای بگذارید که به آن اعتماد دارید.",
      },
    ],
    sources: [
      {
        label: "Cisco: دستگاه‌های همکاری (Collaboration endpoints)",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "برگهٔ مشخصات Cisco Room Kit EQ",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "برگهٔ مشخصات Cisco Room Kit Pro G2",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "راهنمای Webex: فعال‌سازی WebRTC و CVI برای ورود به جلسهٔ Microsoft Teams از Board، Desk و Room Series",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "راهنمای Webex: فعال‌سازی WebRTC برای ورود به جلسه‌های Google Meet در Board، Desk و Room Series",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "راهنمای Webex: فعال‌سازی جلسه‌های Zoom در Board، Desk و Room Series",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "راهنمای Webex: آشنایی با Zoom Rooms روی دستگاه‌های Cisco",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "راهنمای Webex: دستگاه‌های همکاری ویدیویی Cisco با Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "راهنمای Webex: افزودن دستگاه‌ها و سرویس‌های مشترک به یک فضای کاری",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────────── Neat ─────────────────────────────
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom یا Neat: یک Neat Bar بخرید یا اتاق را خودتان بسازید؟",
    metaTitle: "Croom یا Neat Bar: دستگاه بخرید یا اتاق را بسازید؟",
    description:
      "دستگاه Neat با مجوز همان پلتفرم، Zoom Rooms، Teams Rooms یا Google Meet را اجرا می‌کند. Croom نرم‌افزاری رایگان برای Raspberry Pi است. مقایسه‌ای صادقانه.",
    intro:
      "Neat دستگاه‌های اتاق جلسه می‌سازد، مثل Neat Bar، که برای Zoom، Microsoft Teams و Google Meet گواهی دارند. Croom نرم‌افزاری رایگان و متن‌باز است که با یک Raspberry Pi و دوربین USB به انتخاب خودتان یک اتاق می‌سازد. یکی دستگاهی آماده است؛ دیگری پروژه‌ای که خودتان می‌گردانید.",
    verdict:
      "اگر محصولی آماده با گارانتی می‌خواهید که نرم‌افزار اتاق خودِ پلتفرمتان را اجرا کند، از جمله Microsoft Teams، دستگاه Neat راه ساده‌تر است. Croom هزینهٔ مجوز ندارد و می‌گذارد هر قطعه را خودتان انتخاب کنید، اما خودتان سرهمش می‌کنید و نگهداری‌اش می‌کنید، و فقط وارد Zoom و Google Meet می‌شود. Croom پروژه‌ای جوان است و پشتیبانی سازنده ندارد؛ پس مناسب تیم‌هایی است که دوست دارند با آن ور بروند، نه تیم‌هایی که می‌خواهند یادشان برود اتاقی هست.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "سخت‌افزار: ویدیوبار، بورد و کنترلر لمسی که نرم‌افزار اتاق یک پلتفرم جلسه را اجرا می‌کنند.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "خرید سخت‌افزار، به‌علاوهٔ مجوز پلتفرم: یک مجوز Zoom Rooms، Teams Rooms Basic یا Pro، یا یک مجوز Google Meet hardware. Neat Open به اشتراک پولی نیاز ندارد.",
      },
      {
        criterion: "سخت‌افزار",
        croom: "قطعه‌هایی که خودتان انتخاب می‌کنید: Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5، هر دوربین و اسپیکرفون USB، هر نمایشگر HDMI.",
        other: "دستگاه‌های خودِ Neat. Neat Bar به‌عنوان یک دستگاه اتاق جلسه برای فضاهای کوچک تا متوسط توصیف شده است.",
      },
      {
        criterion: "پلتفرم‌های جلسه",
        croom: "Zoom و Google Meet.",
        other: "دارای گواهی برای Google Meet، Microsoft Teams و Zoom، به‌علاوهٔ Neat Open برای استفاده بدون یک پلتفرم ویدیویی واحد.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Microsoft Teams",
        croom: C.laptop,
        other: "صفحهٔ Neat Bar، Microsoft Teams Rooms on Android را به‌عنوان یک پلتفرم بومی فهرست می‌کند.",
        edge: "other",
      },
      {
        criterion: "استفاده از لپ‌تاپ خودتان",
        croom: "Laptop mode، از راه یک سوئیچ USB و یک رله روی دستگاه اتاق. آن بازهٔ زمانی را در تقویم اتاق پر می‌کند.",
        other: "یک حالت BYOD از راه USB، و Neat Open که می‌گذارد کسی جلسه را از لپ‌تاپ و با دوربین و صدای دستگاه برگزار کند.",
      },
      {
        criterion: "کنترلر میز و نمایشگر در",
        croom: "نمایشگر میز و تابلوی دری که دستگاه اتاق ارائه می‌کند، روی یک Pi دوم، یک تبلت یا یک پنل دیواری.",
        other: "Neat Pad، یک کنترلر لمسی اختصاصی که نقش نمایشگر در دسترس بودن اتاق را هم دارد.",
      },
      {
        criterion: "مدیریت و دسترسی",
        croom: C.management,
        other: "Neat Pulse، یک سرویس مدیریت ابری: به‌روزرسانی خودکار، کنترل از راه دور و لاگ‌های ممیزی در طرح رایگان Starter؛ ورود یکپارچه (single sign-on) و دسترسی API در طرح‌های پولی.",
        edge: "other",
      },
      {
        criterion: "گارانتی و پشتیبانی",
        croom: C.support,
        other: "در صفحهٔ Neat Bar، گارانتی یک‌ساله همراه با خرید ذکر شده است. طرح‌های پولی Neat Pulse پشتیبانی اولویت‌دار اضافه می‌کنند و، در Pro، گارانتی تمدیدشده و تعویض پیشاپیش سخت‌افزار.",
        edge: "other",
      },
      {
        criterion: "حساب‌ها و سرورها",
        croom: C.servers,
        other: "Neat Open از راه Neat Pulse پیکربندی می‌شود. دستگاه‌های Zoom، Teams و Google Meet از مجوز و ابزارهای مدیریت همان پلتفرم استفاده می‌کنند.",
      },
    ],
    body: [
      { type: "h2", text: "هر کدام چیست" },
      {
        type: "p",
        text: "Neat سخت‌افزار اتاق جلسه می‌سازد: بار، بورد و کنترلر لمسی Neat Pad. Neat می‌گوید دستگاه‌هایش برای Google Meet، Microsoft Teams و Zoom گواهی دارند، و نرم‌افزار اتاق همان پلتفرم را اجرا می‌کنند. Neat Open گزینهٔ دیگری است برای اتاق‌هایی که به یک پلتفرم ویدیویی وابسته نیستند. Croom فقط نرم‌افزار است. روی یک Raspberry Pi پشت تلویزیون با یک دوربین و اسپیکرفون USB اجرا می‌شود، Google Calendar اتاق را می‌خواند، و وقتی کسی روی نمایشگر میز Join now را بزند وارد جلسهٔ Zoom یا Google Meet می‌شود.",
      },
      { type: "h2", text: "تفاوت‌های واقعی" },
      {
        type: "p",
        text: "دستگاه Neat یک محصول از یک شرکت است. Croom مجموعه‌ای از قطعه‌هاست: یک Pi، یک دوربین، یک اسپیکرفون، یک تلویزیون، و شاید یک Pi دوم با نمایشگر لمسی برای میز و یک پنل کنار در. خودتان انتخابشان می‌کنید و خودتان سرهمشان می‌کنید. کنترل‌های دوربین Croom روی Logitech MeetUp ساخته شده‌اند، و کنترل تلویزیون آن برای دستگاه‌های LG و Samsung تا امروز با تلویزیون‌های شبیه‌سازی‌شده آزمایش شده است.",
      },
      {
        type: "p",
        text: "پلتفرم‌ها هم فرق دارند. دستگاه Neat می‌تواند Microsoft Teams Rooms، Zoom Rooms یا Google Meet را اجرا کند. Croom فقط وارد Zoom و Google Meet می‌شود، Google Workspace لازم دارد، و از Teams یا Webex پشتیبانی نمی‌کند. برای جلسه‌های Zoom که میزبانشان حساب دیگری است، سازمان شما به اپ Meeting SDK خودش نیاز دارد که در بازبینی Zoom تأیید شده باشد.",
      },
      {
        type: "p",
        text: "راستش را بخواهید، Croom پروژه‌ای جوان است. صفحه‌های اتاق آن با HTTP ساده روی شبکهٔ محلی باز هستند و فقط Settings پشت پین است، و پشتیبانی سازنده، گواهی و گارانتی ندارد. Neat دستگاه‌هایش را با گارانتی و یک سرویس مدیریت، Neat Pulse، می‌فروشد.",
      },
      { type: "h2", text: "هر کدام چه نوع هزینه‌ای دارد" },
      {
        type: "p",
        text: "با Neat دستگاه را می‌خرید، و راهنمای مجوزهای Neat می‌گوید مجوز پلتفرم هم به آن اضافه می‌شود: یک مجوز Zoom Rooms برای هر فضا، Teams Rooms Basic یا Pro، یا یک مجوز Google Meet hardware. Neat Pulse یک طرح رایگان Starter دارد و طرح‌های پولی با پشتیبانی بیشتر. Neat Open به اشتراک پولی نیاز ندارد. با Croom هزینهٔ مجوزی در کار نیست. قطعه‌ها را می‌خرید، و وقت خودتان را صرف نصب، به‌روزرسانی و تعمیر اتاق می‌کنید.",
      },
      { type: "h2", text: "چه کسی کدام را انتخاب کند" },
      {
        type: "p",
        text: "Neat را انتخاب کنید اگر می‌خواهید یک دستگاه را نصب کنید، با حساب واردش شوید و گارانتی داشته باشید. Croom را انتخاب کنید اگر ساختن چیزها را دوست دارید، سازمانتان روی Google Workspace است، جلسه‌هایتان روی Google Meet یا حساب Zoom خودتان است، و اتاقی که گاهی رسیدگی می‌خواهد برایتان پذیرفتنی است.",
      },
    ],
    chooseOther: [
      "دستگاهی آماده با گارانتی می‌خواهید، نه مجموعه‌ای از قطعه‌ها.",
      "جلسه‌های سازمان شما روی Microsoft Teams است و یک دستگاه Teams Rooms می‌خواهید.",
      "نرم‌افزار اتاقِ دارای گواهیِ خودِ پلتفرمتان را می‌خواهید، با ابزارهای مدیریتش.",
      "مدیریت ابری با لاگ‌های ممیزی می‌خواهید، و ورود یکپارچه (single sign-on) در یک طرح پولی.",
      "کسی در تیم وقت ندارد یک سیستم اتاق را سرهم، نصب و نگهداری کند.",
    ],
    chooseCroom: [
      "می‌خواهید قطعه‌های خودتان را انتخاب کنید و دوباره به کار بگیرید: یک Raspberry Pi، یک دوربین و اسپیکرفون USB، و تلویزیونی که از قبل روی دیوار است.",
      "برای سیستم اتاق نه مجوز اتاق از هیچ پلتفرمی می‌خواهید و نه حسابی نزد یک شرکت.",
      C.workspace,
      "نرم‌افزار متن‌بازی می‌خواهید که بتوانید بخوانید و تغییرش دهید.",
      "اتاق‌هایتان روی شبکه‌ای است که به آن اعتماد دارید، و یک پروژهٔ جوانِ بدون پشتیبانی سازنده را می‌پذیرید.",
    ],
    faq: [
      {
        q: "آیا Neat Bar اشتراک لازم دارد؟",
        a: "صفحه‌های Neat می‌گویند دستگاه‌هایش به مجوزی از پلتفرم جلسه نیاز دارند که جداگانه از Zoom یا Microsoft خریده می‌شود، یا برای Google Meet به یک مجوز Google Meet hardware. Neat Pulse Starter رایگان است، و Neat می‌گوید Neat Open به اشتراک پولی نیاز ندارد.",
      },
      {
        q: "آیا Croom برای Zoom یا Google Meet گواهی دارد؟",
        a: "نه. Croom یک پروژهٔ متن‌باز مستقل است. از راه Meeting SDK خودِ Zoom وارد Zoom می‌شود و به‌عنوان یک کاربر Google Workspace که وارد حساب شده وارد Google Meet، بدون هیچ گواهی‌ای از هیچ‌کدام از این دو شرکت.",
      },
      {
        q: "Croom چطور نصب می‌شود؟",
        a: "از یک ترمینال روی Raspberry Pi OS: مخزن را clone می‌کنید، یک فایل پیکربندی اتاق را کپی و ویرایش می‌کنید، و نصب‌کننده را اجرا می‌کنید. بعد از آن، تنظیمات، به‌روزرسانی‌ها و بازگشت به نسخهٔ قبل روی نمایشگر میز و پشت یک پین هستند. اگر ترمینال برایتان ناآشناست، یک دستگاه آماده راه بهتری است.",
      },
      {
        q: "آیا Croom می‌تواند مثل یک دستگاه Neat که Teams Rooms را اجرا می‌کند وارد جلسه‌های Microsoft Teams شود؟",
        a: "نه. Croom از Teams پشتیبانی نمی‌کند. برای آن تماس‌ها، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
      },
    ],
    sources: [
      { label: "Neat: صفحهٔ اصلی و مجموعهٔ دستگاه‌ها", url: "https://neat.no/" },
      { label: "صفحهٔ محصول Neat Bar", url: "https://neat.no/bar/" },
      { label: "طرح‌های Neat Pulse", url: "https://neat.no/pulse/" },
      {
        label: "راهنمای مجوزهای Neat برای پلتفرم‌های اختصاصی",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat برای Google Meet", url: "https://neat.no/google-meet/" },
      { label: "پشتیبانی Neat: مروری بر Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },
];
