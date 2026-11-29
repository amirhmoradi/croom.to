import type { Comparison } from "./types";

// مقایسه‌های فارسی (برگردان lib/compare/en.ts).
// متن ساده: بدون پیوند، بدون HTML، بدون مارک‌داون.
// هر ادعا دربارهٔ محصول دیگر از صفحه‌های عمومی همان شرکت (فهرست sources) گرفته شده
// و در تاریخ CHECKED خوانده شده است. قیمت نمی‌نویسیم، چون عوض می‌شود و در هر منطقه فرق دارد:
// فقط نوع هزینه‌ای که صفحهٔ همان شرکت گفته است.
// هر ادعا دربارهٔ Croom از مستندات خود محصول است.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

// سطرهای مشترک دربارهٔ Croom، که در چند مقایسه عیناً تکرار می‌شوند.
const C = {
  what: "نرم‌افزار متن‌باز (با مجوز Apache License 2.0) که خودتان روی یک Raspberry Pi یا یک PC پشت تلویزیون نصب می‌کنید.",
  fee: "بدون مجوز، بدون حساب Croom، بدون هزینه.",
  hardware: "یک Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5، یا یک PC که نصب روی آن فقط در کانتینر تأیید شده است. هر دوربین و اسپیکرفون USB، هر نمایشگر HDMI.",
  zoom: "از راه Meeting SDK خودِ Zoom وارد می‌شود. جلسه‌های روی حساب Zoom خودتان کار می‌کنند. جلسه‌هایی که میزبانشان حساب دیگری است به اپ Meeting SDK خودتان نیاز دارند که در بازبینی Zoom تأیید شده باشد.",
  meet: "اتاق با کاربر Google Workspace خودش وارد می‌شود، با بی‌صدا کردن، دوربین، زیرنویس، چیدمان، چت و کارهای میزبان از روی میز.",
  laptop: "پشتیبانی نمی‌شود. به‌جای آن، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
  calendar: "Google Calendar، با رزرو از روی نمایشگرهای اتاق. صندوق پستی اتاق در Microsoft 365 فقط خوانده می‌شود، و این فقط با یک جایگزین شبیه‌سازی‌شده آزمایش شده است.",
  management: "داشبوردی که خودتان میزبانی می‌کنید. صفحه‌های اتاق با HTTP ساده برای هر کسی روی شبکهٔ محلی باز هستند؛ فقط Settings پشت پین است.",
  support: "ندارد. پروژه‌ای جوان و جامعه‌محور است، بدون پشتیبانی سازنده، بدون گواهی و بدون گارانتی. خودِ پروژه هنوز آن را روی سخت‌افزار واقعی تأیید نکرده است.",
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
    chooseOther: [
      "میزبان جلسه‌هایتان اغلب سازمان‌های دیگرند، روی Zoom، Teams یا Webex، و اتاق باید از روی دعوت‌نامهٔ تقویم واردشان شود.",
      "تقویم اتاق‌هایتان در Microsoft 365 یا Exchange است. Croom صندوق پستی اتاق در Microsoft 365 را فقط می‌خواند، و هنوز با یک نمونهٔ واقعی آن امتحان نشده است.",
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
        croom: "برای Google Meet و برای رزرو لازم است: یک کاربر Google Workspace برای هر اتاق، و یک تقویم منبع.",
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
        a: "تا حدی. اتاق با کلیدهای یک اپ Zoom Meeting SDK وارد Zoom می‌شود، و می‌تواند تقویم اتاق در Microsoft 365 را بخواند. ورود به Google Meet و رزرو از روی نمایشگرهای اتاق به Google نیاز دارند: یک کاربر Google Workspace و یک تقویم منبع برای هر اتاق.",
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
      "برای سازمانی که روی Microsoft 365 کار می‌کند، Teams Rooms ابزار درست است. به‌صورت بومی وارد جلسه‌های Teams می‌شود، تقویم اتاق‌ها را از Exchange می‌خواند، و می‌تواند به‌عنوان مهمان وارد جلسه‌های Zoom، Webex و Google Meet شود. Croom وارد Teams نمی‌شود، و تقویم اتاق در Microsoft 365 را فقط می‌خواند: نمی‌تواند در آن رزرو کند. Croom فقط جایی معنا دارد که سازمان روی Google Workspace کار می‌کند، جلسه‌هایش روی Zoom یا Meet است، و حاضر است یک پروژهٔ متن‌باز جوان را خودش نگهداری کند.",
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
        croom: C.calendar,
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
    chooseOther: [
      "جلسه‌های سازمان شما روی Microsoft Teams است. Croom وارد جلسه‌های Teams نمی‌شود.",
      "تقویم اتاق‌هایتان در Exchange یا Microsoft 365 است. Croom صندوق پستی اتاق در Microsoft 365 را فقط می‌خواند، و هنوز با یک نمونهٔ واقعی آن امتحان نشده است.",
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
        a: "تا حدی. اتاق می‌تواند صندوق پستی اتاق در Microsoft 365 را بخواند: رزروها را نشان می‌دهد و وارد آن‌هایی می‌شود که لینک Zoom یا Google Meet دارند. در آن تقویم رزرو نمی‌کند، و رزروی که فقط لینک Teams دارد نشان داده می‌شود اما اتاق واردش نمی‌شود. این فقط با یک جایگزین شبیه‌سازی‌شده آزمایش شده است، نه هنوز با یک محیط واقعی Microsoft 365 (tenant).",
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
        croom: "یک Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5، یا یک PC که نصب روی آن فقط در کانتینر تأیید شده است. هر دوربین و اسپیکرفون USB. روی Logitech MeetUp ساخته شده است.",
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
        croom: "قطعه‌هایی که خودتان انتخاب می‌کنید: یک Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5، یا یک PC که نصب روی آن فقط در کانتینر تأیید شده است. هر دوربین و اسپیکرفون USB، هر نمایشگر HDMI.",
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
        a: "از یک ترمینال روی رایانهٔ اتاق: یک دستور، و بعد یک راه‌اندازی دوباره. بعد تلویزیون نشانی صفحهٔ اتاق را نشان می‌دهد، و بقیهٔ کار از روی گوشی یا نمایشگر میز انجام می‌شود، پشت یک پین. اگر ترمینال برایتان ناآشناست، یک دستگاه آماده راه بهتری است.",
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

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },
];
