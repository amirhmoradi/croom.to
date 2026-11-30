import type { Comparison } from "./types";

// مقایسه‌های فارسی (برگردان lib/compare/en.ts).
// متن ساده: بدون پیوند، بدون HTML، بدون مارک‌داون.
// هر ادعا دربارهٔ محصول دیگر از صفحه‌های عمومی همان شرکت (فهرست sources) گرفته شده
// و در تاریخ CHECKED خوانده شده است. قیمت نمی‌نویسیم، چون عوض می‌شود و در هر منطقه فرق دارد:
// فقط نوع هزینه‌ای که صفحهٔ همان شرکت گفته است.
// هر ادعا دربارهٔ Croom از مستندات خود محصول است.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

// سطرهای مشترک دربارهٔ Croom، که در چند مقایسه عیناً تکرار می‌شوند.
const C = {
  what: "نرم‌افزار متن‌باز (با مجوز Apache License 2.0) که خودتان روی یک Raspberry Pi یا یک PC پشت تلویزیون نصب می‌کنید.",
  fee: "بدون مجوز، بدون حساب Croom، بدون هزینه.",
  hardware: "یک Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5، یا یک PC که نصب روی آن فقط در کانتینر تأیید شده است. هر دوربین و اسپیکرفون USB، هر نمایشگر HDMI.",
  zoom: "از راه Meeting SDK خودِ Zoom وارد می‌شود. جلسه‌های روی حساب Zoom خودتان کار می‌کنند. جلسه‌هایی که میزبانشان حساب دیگری است به اپ Meeting SDK خودتان نیاز دارند که در بازبینی Zoom تأیید شده باشد.",
  meet: "اتاق با کاربر Google Workspace خودش وارد می‌شود، با بی‌صدا کردن، دوربین، زیرنویس، چیدمان، چت و کارهای میزبان از روی میز.",
  teams: "به‌عنوان شرکت‌کنندهٔ بیرونی از راه Azure Communication Services وارد می‌شود، که سازمان شما راه می‌اندازد و هزینه‌اش را می‌پردازد، وقتی سازمانِ جلسه به مهمان اجازهٔ ورود بدهد. با یک جایگزین شبیه‌سازی‌شده آزمایش شده، هرگز در یک جلسهٔ واقعی Teams. برای بقیه، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
  teamsWebex: "Webex: پشتیبانی نمی‌شود. Teams: به‌عنوان شرکت‌کنندهٔ بیرونی از راه Azure Communication Services وارد می‌شود، که سازمان شما راه می‌اندازد و هزینه‌اش را می‌پردازد، وقتی سازمانِ جلسه به مهمان اجازهٔ ورود بدهد؛ با یک جایگزین شبیه‌سازی‌شده آزمایش شده، هرگز در یک جلسهٔ واقعی Teams. برای بقیه، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
  laptop: "پشتیبانی نمی‌شود. به‌جای آن، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
  calendar: "Google Calendar یا صندوق پستی اتاق در Microsoft 365، با رزرو از روی نمایشگرهای اتاق. مسیر Microsoft 365 فقط با یک جایگزین شبیه‌سازی‌شده آزمایش شده است.",
  management: "داشبوردی که خودتان میزبانی می‌کنید. صفحه‌های اتاق بدون ورود با حساب برای هر کسی روی شبکهٔ محلی باز هستند؛ فقط Settings پشت پین است. صفحه‌ها هم با HTTP ساده پاسخ می‌دهند و هم با HTTPS و مرجع صدور گواهی خودِ اتاق، که هر نمایشگر باید طوری تنظیم شود که به آن اعتماد کند.",
  support: "ندارد. پروژه‌ای جوان و جامعه‌محور است، بدون پشتیبانی سازنده، بدون گواهی و بدون گارانتی. خودِ پروژه هنوز آن را روی سخت‌افزار واقعی تأیید نکرده است.",
  servers: "نه سرور Croom، نه حساب کاربری و نه تله‌متری. اتاق با Zoom، Google، داشبورد خودتان و GitHub ارتباط می‌گیرد، و اگر یک سرور Jitsi Meet مشخص کنید، با آن سرور هم.",
  serversTested: "نه سرور Croom، نه حساب کاربری و نه تله‌متری. اتاق با Zoom، Google، داشبورد خودتان و GitHub ارتباط می‌گیرد، و اگر یک سرور Jitsi Meet مشخص کنید، با آن سرور هم (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی).",
  noSignIn: "سیاست امنیتی شما اجازه نمی‌دهد کنترل‌های اتاق بدون ورود با حساب ارائه شوند، یا گواهی‌هایی از مرجعی می‌خواهد که سازمانتان مدیریتش می‌کند.",
  workspace: "سازمان شما روی Google Workspace کار می‌کند و جلسه‌هایش روی Google Meet یا روی حساب Zoom خودتان است.",
  // سطرهایی که در مقایسه با ویدیوبارها تکرار می‌شوند، با همان جمله‌های مقایسه‌های Cisco و Neat.
  hardwareMeetUp: "یک Raspberry Pi 4 (با ۴ گیگابایت حافظه) یا Pi 5، یا یک PC که نصب روی آن فقط در کانتینر تأیید شده است. هر دوربین و اسپیکرفون USB. روی Logitech MeetUp ساخته شده است.",
  platforms: "Zoom، Google Meet، Jitsi Meet روی سروری که شما مشخص می‌کنید (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی)، و Microsoft Teams از راه Azure Communication Services که خودتان راه می‌اندازید (فقط با یک جایگزین آزمایش شده است).",
  notSupported: "پشتیبانی نمی‌شود.",
  ownLaptop: "Laptop mode، از راه یک سوئیچ USB و یک رله روی دستگاه اتاق. آن بازهٔ زمانی را در تقویم اتاق پر می‌کند.",
  tableDoor: "نمایشگر میز و تابلوی دری که دستگاه اتاق ارائه می‌کند، روی یک Pi دوم، یک تبلت یا یک پنل دیواری.",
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
        croom: C.teamsWebex,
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
        croom: C.serversTested,
        other: "اتاق‌ها در پورتال وب Zoom، زیر حساب Zoom شما، اضافه و مدیریت می‌شوند.",
      },
    ],
    chooseOther: [
      "میزبان جلسه‌هایتان اغلب سازمان‌های دیگرند، روی Zoom، Teams یا Webex، و اتاق باید از روی دعوت‌نامهٔ تقویم واردشان شود.",
      "تقویم اتاق‌هایتان در Microsoft 365 یا Exchange است. Croom صندوق پستی اتاق در Microsoft 365 را می‌خواند و در آن رزرو می‌کند، اما هنوز با یک نمونهٔ واقعی آن امتحان نشده است.",
      "سخت‌افزار دارای گواهی، شرکتی پشت محصول و مدیریت متمرکز برای اتاق‌های زیاد می‌خواهید.",
      C.noSignIn,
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
        croom: C.teamsWebex,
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
      C.noSignIn,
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
        a: "تا حدی. اتاق با کلیدهای یک اپ Zoom Meeting SDK وارد Zoom می‌شود، و می‌تواند تقویم اتاق در Microsoft 365 را بخواند و در آن رزرو کند، هرچند این فقط با یک جایگزین شبیه‌سازی‌شده آزمایش شده است. وارد Jitsi Meet هم می‌شود، روی سروری که شما مشخص می‌کنید، و این به حساب Google نیاز ندارد (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی). ورود به Google Meet به Google نیاز دارد: یک کاربر Google Workspace برای هر اتاق.",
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
      "Teams Rooms با مجوز روی دستگاه دارای گواهی اجرا می‌شود و وارد Teams، Zoom، Webex و Meet می‌شود. Croom رایگان است؛ ورودش به Teams فقط با جایگزین آزمایش شده.",
    intro:
      "Microsoft Teams Rooms سیستم اتاق جلسهٔ Microsoft برای جلسه‌های Teams است، که روی دستگاه‌های دارای گواهی با Windows یا اندروید و با یک مجوز Teams Rooms اجرا می‌شود. Croom نرم‌افزاری رایگان و متن‌باز برای Raspberry Pi است که وارد Zoom و Google Meet می‌شود. پاسخ کوتاه: اگر جلسه‌هایتان روی Teams است، Croom امروز نمی‌تواند جای Teams Room را بگیرد.",
    verdict:
      "برای سازمانی که روی Microsoft 365 کار می‌کند، Teams Rooms ابزار درست است. به‌صورت بومی وارد جلسه‌های Teams می‌شود، تقویم اتاق‌ها را از Exchange می‌خواند، و می‌تواند به‌عنوان مهمان وارد جلسه‌های Zoom، Webex و Google Meet شود. Croom فقط به‌عنوان شرکت‌کنندهٔ بیرونی و از راه Azure Communication Services وارد Teams می‌شود، که هنوز در جلسهٔ واقعی امتحان نشده، و تقویم Microsoft 365 آن، یعنی خواندن صندوق پستی اتاق و رزرو در آن، هنوز با یک محیط واقعی Microsoft 365 (tenant) امتحان نشده است. Croom فقط جایی معنا دارد که سازمان روی Google Workspace کار می‌کند، جلسه‌هایش روی Zoom یا Meet است، و حاضر است یک پروژهٔ متن‌باز جوان را خودش نگهداری کند.",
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
        croom: C.teams,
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
        croom: C.serversTested,
        other: "دستگاه با حساب منبع خودش وارد Microsoft 365 می‌شود و به دسترسی شبکه به سرویس‌های Microsoft نیاز دارد.",
      },
    ],
    chooseOther: [
      "جلسه‌های سازمان شما روی Microsoft Teams است. Croom فقط به‌عنوان شرکت‌کنندهٔ بیرونی و از راه سرویسی که خودتان راه می‌اندازید وارد جلسه‌های Teams می‌شود، و هرگز در یک جلسهٔ واقعی امتحان نشده است.",
      "تقویم اتاق‌هایتان در Exchange یا Microsoft 365 است. Croom صندوق پستی اتاق در Microsoft 365 را می‌خواند و در آن رزرو می‌کند، اما هنوز با یک نمونهٔ واقعی آن امتحان نشده است.",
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
        a: "فقط از راه Azure Communication Services، که سازمان شما راه می‌اندازد و هزینه‌اش را می‌پردازد: آن وقت اتاق به‌عنوان شرکت‌کنندهٔ بیرونی وارد می‌شود، وقتی سازمانِ جلسه به مهمان اجازهٔ ورود بدهد. این با یک جایگزین شبیه‌سازی‌شده آزمایش شده و هرگز در یک جلسهٔ واقعی Teams امتحان نشده است. وگرنه برای آن تماس‌ها، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد و آن بازهٔ زمانی را در تقویم اتاق پر می‌کند.",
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
        a: "تا حدی. اتاق می‌تواند صندوق پستی اتاق در Microsoft 365 را بخواند: رزروها را نشان می‌دهد و وارد آن‌هایی می‌شود که لینک Zoom یا Google Meet دارند. وقتی اجازهٔ نوشتن در آن صندوق پستی را دارد، از روی نمایشگرهای خودش در آن تقویم رزرو می‌کند. رزروی که فقط لینک Teams دارد، وقتی اتاق وارد Teams می‌شود، باز می‌شود، و در غیر این صورت نشان داده می‌شود اما اتاق واردش نمی‌شود. این فقط با یک جایگزین شبیه‌سازی‌شده آزمایش شده است، نه هنوز با یک محیط واقعی Microsoft 365 (tenant).",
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
      "دستگاه‌های Cisco انتخاب اتاق‌های بزرگ‌تر، محیط‌های چندپلتفرمی و تیم‌های IT هستند که مدیریت متمرکز، مدیریت رمزگذاری‌شده و گارانتی لازم دارند. Croom یک اتاق کوچک روی Google Workspace را که جلسه‌هایش روی Zoom یا Google Meet است پوشش می‌دهد، به قیمت قطعه‌ها و وقت خودتان. Croom وارد Webex نمی‌شود، فقط از راه سرویسی که خودتان راه می‌اندازید وارد Teams می‌شود و هرگز آن را در جلسهٔ واقعی امتحان نکرده، پشتیبانی سازنده ندارد، و پروژه‌ای جوان است.",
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
        croom: C.teams,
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
        croom: `هیچ‌جا. ${C.serversTested}`,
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
      "جلسه‌هایتان روی Webex یا Microsoft Teams است. Croom وارد Webex نمی‌شود، و ورودش به Teams هرگز در جلسهٔ واقعی امتحان نشده است.",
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
        a: "نه. برگه‌های مشخصات Cisco مدیریت از راه HTTPS و SSH و رسانهٔ رمزگذاری‌شده را فهرست می‌کنند. صفحه‌های اتاق Croom بدون ورود با حساب روی شبکهٔ محلی باز هستند و فقط Settings پشت پین است، پس هر کسی که بتواند به دستگاه برسد می‌تواند جلسه را کنترل کند. Croom آن‌ها را با HTTPS هم ارائه می‌کند، با گواهی‌ای از مرجع صدور گواهی خودِ اتاق که هر نمایشگر باید طوری تنظیم شود که به آن اعتماد کند، و این هنوز روی دستگاه‌های واقعی امتحان نشده است. اتاق‌های Croom را روی شبکه‌ای بگذارید که به آن اعتماد دارید.",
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
      "اگر محصولی آماده با گارانتی می‌خواهید که نرم‌افزار اتاق خودِ پلتفرمتان را اجرا کند، از جمله Microsoft Teams، دستگاه Neat راه ساده‌تر است. Croom هزینهٔ مجوز ندارد و می‌گذارد هر قطعه را خودتان انتخاب کنید، اما خودتان سرهمش می‌کنید و نگهداری‌اش می‌کنید، و فقط وارد این‌ها می‌شود: Zoom، Google Meet، Jitsi Meet روی سروری که شما مشخص می‌کنید (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی)، و Teams از راه سرویسی که خودتان راه می‌اندازید (فقط با جایگزین شبیه‌سازی‌شده آزمایش شده). Croom پروژه‌ای جوان است و پشتیبانی سازنده ندارد؛ پس مناسب تیم‌هایی است که دوست دارند با آن ور بروند، نه تیم‌هایی که می‌خواهند یادشان برود اتاقی هست.",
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
        croom: C.platforms,
        other: "دارای گواهی برای Google Meet، Microsoft Teams و Zoom، به‌علاوهٔ Neat Open برای استفاده بدون یک پلتفرم ویدیویی واحد.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Microsoft Teams",
        croom: C.teams,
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
        a: "فقط از راه Azure Communication Services، که سازمان شما راه می‌اندازد و هزینه‌اش را می‌پردازد: آن وقت اتاق به‌عنوان شرکت‌کنندهٔ بیرونی وارد می‌شود، وقتی سازمانِ جلسه به مهمان اجازهٔ ورود بدهد. این با یک جایگزین شبیه‌سازی‌شده آزمایش شده و هرگز در یک جلسهٔ واقعی Teams امتحان نشده است. وگرنه برای آن تماس‌ها، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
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
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom یا Logitech Rally Bar: ویدیوبار بخرید یا اتاق را روی Raspberry Pi بسازید؟",
    metaTitle: "Croom یا Logitech Rally Bar: ویدیوبار یا Raspberry Pi؟",
    description:
      "ویدیوبارهای Logitech Rally Bar برای Microsoft Teams، Zoom و Google Meet گواهی دارند. Croom نرم‌افزاری رایگان برای Raspberry Pi است که وارد Zoom و Meet می‌شود.",
    intro:
      "خانوادهٔ Rally Bar از Logitech مجموعه‌ای از ویدیوبارهای همه‌در‌یک (all-in-one) است: Rally Bar Huddle برای اتاق‌های چندنفره (huddle room) و اتاق‌های کوچک، و Rally Bar و Rally Bar 2 برای اتاق‌های متوسط تا بزرگ. Logitech، CollabOS را سیستم‌عامل یکپارچه‌کنندهٔ دستگاه‌هایش می‌نامد. Croom نرم‌افزاری رایگان و متن‌باز است که با یک Raspberry Pi و دوربین و اسپیکرفون USB به انتخاب خودتان یک اتاق می‌سازد.",
    verdict:
      "اگر یک دستگاه آماده می‌خواهید که دوربین، میکروفون‌ها و بلندگوها را در خودش داشته باشد، برای Microsoft Teams، Zoom و Google Meet گواهی داشته باشد و با گارانتی دوساله و مدیریت ابری بیاید، Rally Bar راه ساده‌تر است. Croom هزینهٔ مجوز ندارد و روی قطعه‌هایی کار می‌کند که خودتان انتخاب می‌کنید، اما خودتان نصب و نگهداری‌اش می‌کنید، و فقط وارد این‌ها می‌شود: Zoom، Google Meet، Jitsi Meet روی سروری که شما مشخص می‌کنید (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی)، و Teams از راه سرویسی که خودتان راه می‌اندازید (فقط با جایگزین شبیه‌سازی‌شده آزمایش شده). Croom پروژه‌ای جوان است و پشتیبانی سازنده ندارد؛ پس مناسب تیم‌هایی است که دوست دارند با آن ور بروند، نه تیم‌هایی که می‌خواهند یادشان برود اتاقی هست.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "سخت‌افزار: ویدیوبارهایی که دوربین، میکروفون‌ها و بلندگوها را در یک دستگاه دارند. Logitech، CollabOS را سیستم‌عامل یکپارچه‌کنندهٔ دستگاه‌هایش می‌نامد.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "خرید سخت‌افزار. Logitech می‌گوید وقتی Rally Bar Huddle با Microsoft Teams Rooms، Zoom Rooms یا Google Meet راه‌اندازی شود مجوز پلتفرم لازم است، و در حالت BYOD مجوزی لازم نیست.",
      },
      {
        criterion: "سخت‌افزار",
        croom: C.hardwareMeetUp,
        other: "ویدیوبارهای خودِ Logitech: Rally Bar Huddle برای اتاق‌های چندنفره (huddle room) و اتاق‌های کوچک، و Rally Bar و Rally Bar 2 برای اتاق‌های متوسط تا بزرگ.",
      },
      {
        criterion: "پلتفرم‌های جلسه",
        croom: C.platforms,
        other: "صفحهٔ Rally Bar 2 می‌گوید این دستگاه برای استفاده با Microsoft Teams، Zoom و Google Meet گواهی دارد.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Microsoft Teams",
        croom: C.teams,
        other: "صفحهٔ Rally Bar 2، Microsoft Teams Rooms را در میان پلتفرم‌هایش فهرست می‌کند. ویدیوبار به‌صورت یک سیستم اتاق مبتنی بر PC یا مبتنی بر اندروید راه‌اندازی می‌شود.",
        edge: "other",
      },
      {
        criterion: "استفاده از لپ‌تاپ خودتان",
        croom: C.ownLaptop,
        other: "یک حالت BYOD روی Rally Bar 2. Rally Bar Huddle به یک PC اتاق یا یک لپ‌تاپ وصل می‌شود و دوربین، میکروفون و بلندگوی آن می‌شود.",
      },
      {
        criterion: "کنترلر میز و نمایشگر در",
        croom: C.tableDoor,
        other: "Tap IP، یک کنترلر لمسی، و Tap Scheduler، یک پنل زمان‌بندی با چراغ‌های LED رنگی که در دسترس بودن اتاق را از دور نشان می‌دهند.",
      },
      {
        criterion: "مدیریت و دسترسی",
        croom: C.management,
        other: "Logitech Sync، یک پلتفرم ابری. پایش، تنظیمات و به‌روزرسانی در طرحی است که همراه خرید می‌آید؛ دسترسی از راه دور به صفحهٔ دستگاه و هشدارهای ایمیلی به یک طرح خدمات پولی نیاز دارند.",
        edge: "other",
      },
      {
        criterion: "گارانتی و پشتیبانی",
        croom: C.support,
        other: "گارانتی استاندارد دوساله و پشتیبانی میز کمک (help desk) در ساعت‌های کاری. طرح خدمات Select، که به‌ازای هر اتاق و هر سال پرداخت می‌شود، پشتیبانی ۲۴ ساعته در ۷ روز هفته و، هر جا ممکن باشد، تعویض در روز کاری بعد را اضافه می‌کند.",
        edge: "other",
      },
      {
        criterion: "حساب‌ها و سرورها",
        croom: C.servers,
        other: "دستگاه‌ها از Logitech Sync، یک پلتفرم ابری، مدیریت می‌شوند. Logitech می‌گوید Rally Bar Huddle که با Teams Rooms، Zoom Rooms یا Google Meet راه‌اندازی شده باشد به مجوز همان پلتفرم هم نیاز دارد.",
      },
    ],
    chooseOther: [
      "یک دستگاه آماده می‌خواهید که دوربین، میکروفون‌ها و بلندگوها را در خودش داشته باشد، نه مجموعه‌ای از قطعه‌ها.",
      "جلسه‌های سازمان شما روی Microsoft Teams است و یک دستگاه Teams Rooms می‌خواهید.",
      "نرم‌افزار اتاقِ دارای گواهیِ خودِ پلتفرمتان را می‌خواهید، روی سخت‌افزاری با گارانتی دوساله.",
      "مدیریت ابری می‌خواهید، و یک طرح خدمات پولی با پشتیبانی شبانه‌روزی.",
      C.noSignIn,
    ],
    chooseCroom: [
      "از قبل یک دوربین و اسپیکرفون USB دارید، مثل Logitech MeetUp، و می‌خواهید یک Raspberry Pi پشتش بگذارید.",
      "برای سیستم اتاق نه مجوز اتاق از هیچ پلتفرمی می‌خواهید و نه حسابی نزد یک شرکت.",
      C.workspace,
      "نرم‌افزار متن‌بازی می‌خواهید که بتوانید بخوانید و تغییرش دهید.",
      "اتاق‌هایتان روی شبکه‌ای است که به آن اعتماد دارید، و یک پروژهٔ جوانِ بدون پشتیبانی سازنده را می‌پذیرید.",
    ],
    faq: [
      {
        q: "آیا Logitech Rally Bar مجوز لازم دارد؟",
        a: "صفحهٔ Rally Bar Huddle از Logitech می‌گوید وقتی ویدیوبار با یک سرویس ویدیوکنفرانس از شرکتی دیگر پیکربندی شود، مثل Microsoft Teams Rooms، Zoom Rooms یا Google Meet، مجوز پلتفرم لازم است، و در حالت BYOD مجوز اضافه‌ای لازم نیست. طرح پایهٔ Logitech Sync همراه خرید می‌آید.",
      },
      {
        q: "آیا Croom می‌تواند از دوربین Logitech استفاده کند؟",
        a: "بله، از راه USB. Croom روی Logitech MeetUp ساخته شده است، و هر دوربین و اسپیکرفون USB وارد جلسه می‌شود. Croom روی Rally Bar اجرا نمی‌شود: روی یک Raspberry Pi یا یک PC کنار دوربین اجرا می‌شود. Rally Bar به‌عنوان دوربین USB با Croom امتحان نشده است.",
      },
      {
        q: "CollabOS چیست؟",
        a: "Logitech، CollabOS را سیستم‌عامل یکپارچه‌کنندهٔ دستگاه‌هایش می‌نامد. صفحهٔ آن می‌گوید CollabOS ویدیو، صدا، پنل‌های لمسی و حسگرها را یکپارچه می‌کند، و قاب‌بندی و حذف نویز آن را RightSight 2 و RightSound 2 می‌نامد. Croom چیزی هم‌تراز آن ندارد: دوربین با حالت‌های ذخیره‌شده از روی نمایشگر میز قاب‌بندی می‌شود، و قاب‌بندی خودکارش فقط با جایگزین‌های شبیه‌سازی‌شده آزمایش شده است.",
      },
      {
        q: "آیا Croom می‌تواند مثل یک Rally Bar که Teams Rooms را اجرا می‌کند وارد جلسه‌های Microsoft Teams شود؟",
        a: "فقط از راه Azure Communication Services، که سازمان شما راه می‌اندازد و هزینه‌اش را می‌پردازد: آن وقت اتاق به‌عنوان شرکت‌کنندهٔ بیرونی وارد می‌شود، وقتی سازمانِ جلسه به مهمان اجازهٔ ورود بدهد. این با یک جایگزین شبیه‌سازی‌شده آزمایش شده و هرگز در یک جلسهٔ واقعی Teams امتحان نشده است. وگرنه برای آن تماس‌ها، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom یا Poly Studio X: آیا اتاقی با Raspberry Pi جایگزین قابل‌قبولی برای ویدیوبارهای HP است؟",
    metaTitle: "Croom یا Poly Studio X: مقایسه با اتاق متن‌باز",
    description:
      "ویدیوبارهای HP Poly Studio X اپ‌های Teams، Zoom و Google Meet را در خود دارند، با مجوز همان ارائه‌دهنده. Croom رایگان است و وارد Zoom و Meet می‌شود.",
    intro:
      "Poly Studio X خانوادهٔ ویدیوبارهای همه‌در‌یک (all-in-one) از HP است: Studio X32 برای اتاق‌های کوچک، X52 برای اتاق‌های متوسط و X72 برای اتاق‌های بزرگ، که هر کدام دوربین، میکروفون‌ها، بلندگوها و اپ‌های ویدیویی را در خودش دارد. Croom نرم‌افزاری رایگان و متن‌باز است که با یک Raspberry Pi و دوربین و اسپیکرفون USB به انتخاب خودتان یک اتاق می‌سازد.",
    verdict:
      "اگر دستگاهی آماده می‌خواهید که برای Microsoft Teams، Zoom و Google Meet گواهی داشته باشد، با مدیریت ابری و طرح‌های پشتیبانی یک شرکت پشت آن، ویدیوبار Poly Studio X انتخاب بهتری است. Croom هزینهٔ مجوز ندارد و روی قطعه‌هایی کار می‌کند که خودتان انتخاب می‌کنید، اما خودتان نصب و نگهداری‌اش می‌کنید، و فقط وارد این‌ها می‌شود: Zoom، Google Meet، Jitsi Meet روی سروری که شما مشخص می‌کنید (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی)، و Teams از راه سرویسی که خودتان راه می‌اندازید (فقط با جایگزین شبیه‌سازی‌شده آزمایش شده). Croom پروژه‌ای جوان است و پشتیبانی سازنده ندارد، و جلسه‌های Zoom که میزبانشان حساب دیگری است اول به اپ Meeting SDK خودتان نیاز دارند که Zoom تأییدش کرده باشد.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "سخت‌افزار: ویدیوبارهایی از HP، با نام Poly، که دوربین، میکروفون‌ها، بلندگوها و اپ‌های ویدیویی را در یک دستگاه دارند.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "خرید سخت‌افزار. راهنمای HP می‌گوید یک حالت ارائه‌دهنده (provider mode) مثل Teams Rooms، Zoom Rooms یا Google Meet به حساب و مجوزی طبق الزامات همان ارائه‌دهنده نیاز دارد.",
      },
      {
        criterion: "سخت‌افزار",
        croom: C.hardware,
        other: "ویدیوبارهای خودِ HP: Studio X32 برای اتاق‌های چندنفره (huddle room) یا کوچک، X52 برای اتاق‌های متوسط و X72 برای اتاق‌های بزرگ، با کنترلر لمسی TC8 یا TC10.",
      },
      {
        criterion: "پلتفرم‌های جلسه",
        croom: C.platforms,
        other: "صفحهٔ هر ویدیوبار آن را دارای گواهی برای Microsoft Teams، Zoom و Google Meet فهرست می‌کند. راهنمای HP از Dialpad، GoToRoom، RingCentral Rooms و Tencent هم نام می‌برد، که همه‌شان روی هر سیستمی نیستند.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Microsoft Teams",
        croom: C.teams,
        other: "Microsoft Teams Rooms یکی از حالت‌های ارائه‌دهنده در راهنمای HP است.",
        edge: "other",
      },
      {
        criterion: "تماس‌های SIP و H.323",
        croom: C.notSupported,
        other: "Poly Video Mode، که حالت پیش‌فرض است، ویدیوکنفرانس مبتنی بر استانداردها را از راه SIP و H.323 ارائه می‌دهد.",
        edge: "other",
      },
      {
        criterion: "استفاده از لپ‌تاپ خودتان",
        croom: C.ownLaptop,
        other: "Poly Device Mode: لپ‌تاپی که با USB وصل شده از ویدیوبار به‌عنوان دوربین، میکروفون و بلندگوی بیرونی‌اش استفاده می‌کند.",
      },
      {
        criterion: "کنترلر میز و نمایشگر در",
        croom: C.tableDoor,
        other: "کنترلر لمسی TC10. وقتی با یک سیستم ویدیویی جفت شده باشد اتاق را کنترل می‌کند؛ به‌تنهایی و بیرون اتاق، Zoom Rooms Scheduler یا یک پنل Microsoft Teams را اجرا می‌کند.",
      },
      {
        criterion: "مدیریت و دسترسی",
        croom: C.management,
        other: "HP Poly Lens، یک سرویس ابری: فهرست دستگاه‌ها، پایش، عیب‌یابی و به‌روزرسانی نرم‌افزار دستگاه‌های HP Poly از یک جا، با ورود یکپارچه (single sign-on).",
        edge: "other",
      },
      {
        criterion: "گارانتی و پشتیبانی",
        croom: C.support,
        other: "HP پشتیبانی HP Poly+ را می‌فروشد، با پشتیبانی فنی ۲۴ ساعته در ۷ روز هفته و تعویض پیشاپیش سخت‌افزار. صفحه‌هایی که ما خواندیم مدت گارانتی را ذکر نمی‌کنند.",
        edge: "other",
      },
      {
        criterion: "حساب‌ها و سرورها",
        croom: C.servers,
        other: "سیستم‌ها در ابر در HP Poly Lens ثبت می‌شوند. برای Google Meet، طبق راهنمای HP سیستم در پورتال مدیریت Google Workspace ثبت می‌شود.",
      },
    ],
    chooseOther: [
      "یک ویدیوبار آماده و متناسب با اندازهٔ اتاق می‌خواهید، نه مجموعه‌ای از قطعه‌ها.",
      "جلسه‌های سازمان شما روی Microsoft Teams است، یا اتاق باید تماس SIP یا H.323 بگیرد.",
      "نرم‌افزار اتاقِ دارای گواهیِ خودِ پلتفرمتان را می‌خواهید، با ابزارهای مدیریتش.",
      "مدیریت ابری همهٔ دستگاه‌ها را می‌خواهید، و طرح پشتیبانی یک شرکت با تعویض سخت‌افزار.",
      "کسی در تیم وقت ندارد یک سیستم اتاق را سرهم، نصب و نگهداری کند.",
    ],
    chooseCroom: [
      "یک اتاق کوچک دارید، و یک Raspberry Pi با دوربین و اسپیکرفون USB کافی است.",
      C.workspace,
      "برای سیستم اتاق نه مجوز اتاق از هیچ پلتفرمی می‌خواهید و نه حسابی نزد یک شرکت.",
      "نرم‌افزار متن‌بازی می‌خواهید که بتوانید بخوانید و تغییرش دهید، و آماده‌اید خودتان نگهداری‌اش کنید.",
    ],
    faq: [
      {
        q: "آیا Poly Studio X مجوز لازم دارد؟",
        a: "راهنمای Poly Partner Mode از HP می‌گوید برای استفاده از سیستم در حالت یک ارائه‌دهندهٔ بیرونی، مثل Teams Rooms، Zoom Rooms یا Google Meet، باید حساب و مجوزی طبق الزامات همان ارائه‌دهنده داشته باشید. برای Google Meet می‌گوید به یک حساب Google Workspace با مجوزهای Google Meet نیاز دارید. سیستم به‌طور پیش‌فرض روی Poly Video Mode تنظیم شده است.",
      },
      {
        q: "آیا Poly Studio X می‌تواند وارد Zoom، Teams و Google Meet شود؟",
        a: "صفحهٔ هر Studio X ویدیوبار را دارای گواهی برای Microsoft Teams، Zoom و Google Meet فهرست می‌کند، و صفحهٔ Studio X32 می‌گوید اپ‌های ویدیویی ابری در خودِ دستگاه هستند و به PC یا گیت‌وی جداگانه نیازی نیست. راهنمای HP توضیح می‌دهد که هنگام راه‌اندازی یک ارائه‌دهنده انتخاب می‌شود و بعداً می‌شود آن را در رابط وب سیستم عوض کرد، و بعد از آن سیستم دوباره راه‌اندازی می‌شود.",
      },
      {
        q: "آیا Croom برای Zoom یا Google Meet گواهی دارد؟",
        a: "نه. Croom یک پروژهٔ متن‌باز مستقل است. از راه Meeting SDK خودِ Zoom وارد Zoom می‌شود و به‌عنوان یک کاربر Google Workspace که وارد حساب شده وارد Google Meet، بدون هیچ گواهی‌ای از هیچ‌کدام از این دو شرکت.",
      },
      {
        q: "آیا Croom می‌تواند تماس SIP یا H.323 بگیرد؟",
        a: "نه. Croom فقط وارد جلسه‌های Zoom و Google Meet می‌شود، و همین‌طور Jitsi Meet روی سروری که شما مشخص می‌کنید (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی)، و همین‌طور Microsoft Teams از راه Azure Communication Services که خودتان راه می‌اندازید (فقط با یک جایگزین آزمایش شده است). برای هر تماس دیگری، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد، در اتاق‌هایی که سوئیچ USB آن نصب شده است.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom یا Yealink MeetingBar: ویدیوبار دارای گواهی برای Teams یا Zoom، یا اتاقی متن‌باز که خودتان می‌سازید؟",
    metaTitle: "Croom یا Yealink MeetingBar: مقایسه‌ای منصفانه",
    description:
      "ویدیوبارهای اندرویدی Yealink MeetingBar برای Microsoft Teams و Zoom گواهی دارند. Croom نرم‌افزاری رایگان برای Raspberry Pi است: Zoom و Google Meet.",
    intro:
      "MeetingBar از Yealink خانواده‌ای از ویدیوبارهای همه‌در‌یک (all-in-one) مبتنی بر اندروید است: MeetingBar A40 برای اتاق‌های کوچک و A50 برای اتاق‌های متوسط تا بزرگ، که به‌عنوان دستگاه‌های Microsoft Teams Rooms on Android فروخته می‌شوند، و A40 به‌عنوان دستگاه اختصاصی Zoom Rooms هم. Croom نرم‌افزاری رایگان و متن‌باز است که با یک Raspberry Pi و دوربین و اسپیکرفون USB به انتخاب خودتان یک اتاق می‌سازد.",
    verdict:
      "اگر جلسه‌های سازمان شما روی Microsoft Teams است، یا سازمانتان یک دستگاه Zoom Rooms آماده و دارای گواهی با گارانتی دوسالهٔ سخت‌افزار می‌خواهد، MeetingBar انتخاب بهتری است. Croom مناسب تیم کوچکی روی Google Workspace است که جلسه‌هایش روی Google Meet یا روی حساب Zoom خودش است: صفحه‌های MeetingBar که ما خواندیم Microsoft Teams و Zoom را به‌عنوان پلتفرم نام می‌برند، و نامی از Google Meet نمی‌برند. Croom پروژه‌ای جوان است و پشتیبانی سازنده ندارد، و خودتان نصب و نگهداری‌اش می‌کنید.",
    table: [
      {
        criterion: "چیست",
        croom: C.what,
        other: "سخت‌افزار: ویدیوبارهای همه‌در‌یک مبتنی بر اندروید ۱۳، که به‌عنوان دستگاه‌های Microsoft Teams Rooms on Android یا دستگاه‌های اختصاصی Zoom Rooms فروخته می‌شوند.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "خرید سخت‌افزار. صفحهٔ راهنمای Yealink می‌گوید Zoom Rooms و Microsoft Teams Rooms هر دو به مجوز همان پلتفرم نیاز دارند.",
      },
      {
        criterion: "سخت‌افزار",
        croom: C.hardware,
        other: "ویدیوبارهای خودِ Yealink: MeetingBar A40 برای اتاق‌های کوچک و A50 برای اتاق‌های متوسط تا بزرگ، با کنسول لمسی CTP25.",
      },
      {
        criterion: "جلسه‌های Microsoft Teams",
        croom: C.teams,
        other: "A40 و A50 به‌عنوان دستگاه‌های Microsoft Teams Rooms on Android فروخته می‌شوند. Yealink می‌گوید A40 و کنسول CTP25 آن برای Microsoft Teams گواهی دارند.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Zoom",
        croom: C.zoom,
        other: "MeetingBar A40 به‌عنوان دستگاه اختصاصی Zoom Rooms هم فروخته می‌شود، و Yealink می‌گوید برای Zoom گواهی دارد.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های Google Meet",
        croom: C.meet,
        other: "صفحه‌های MeetingBar که ما خواندیم نامی از Google Meet نمی‌برند. برای یک اپ ویدیوکنفرانس دیگر، پاسخ Yealink حالت BYOD است: لپ‌تاپ تماس را برگزار می‌کند و ویدیوبار دوربین و صدای آن است.",
      },
      {
        criterion: "تماس‌های SIP و H.323",
        croom: C.notSupported,
        other: "General Mode تماس‌های SIP و H.323 را می‌گیرد و دریافت می‌کند. Yealink آن را برای MeetingBar A10، A30 و A40 و سری MeetingBoard فهرست می‌کند.",
        edge: "other",
      },
      {
        criterion: "استفاده از لپ‌تاپ خودتان",
        croom: C.ownLaptop,
        other: "حالت BYOD باسیم (Wired BYOD mode): لپ‌تاپی که با کابل USB-C وصل شده از ویدیوبار به‌عنوان دوربین، میکروفون و بلندگویش استفاده می‌کند.",
      },
      {
        criterion: "کنترلر میز و نمایشگر در",
        croom: C.tableDoor,
        other: "کنسول لمسی CTP25، روی میز یا روی دیوار. فهرست محصولات Yealink پنل RoomPanel E2 را هم دارد، که یک پنل زمان‌بندی اتاق جلسه است.",
      },
      {
        criterion: "مدیریت و دسترسی",
        croom: C.management,
        other: "Yealink Management Cloud Service، یا کنسول خودِ پلتفرم، مثل مرکز مدیریت Teams (Teams admin center): به‌روزرسانی گروهی فرم‌ویر، هشدار با ایمیل و کارهای زمان‌بندی‌شده.",
        edge: "other",
      },
      {
        criterion: "گارانتی و پشتیبانی",
        croom: C.support,
        other: "به‌طور پیش‌فرض گارانتی دوسالهٔ سخت‌افزار، طبق صفحهٔ PrimeCare از Yealink برای سیستم‌های اتاق Teams و Zoom آن. PrimeCare، که در بعضی منطقه‌ها شرکای دارای گواهی آن را می‌فروشند، پشتیبانی اولویت‌دار و تعویض در روز کاری بعد را اضافه می‌کند.",
        edge: "other",
      },
      {
        criterion: "حساب‌ها و سرورها",
        croom: C.serversTested,
        other: "Yealink Management Cloud Service روی Microsoft Azure اجرا می‌شود. ویدیوباری که برای Teams Rooms یا Zoom Rooms راه‌اندازی شده با همان پلتفرم وارد حساب می‌شود یا فعال می‌شود.",
      },
    ],
    chooseOther: [
      "جلسه‌های سازمان شما روی Microsoft Teams است. Croom فقط به‌عنوان شرکت‌کنندهٔ بیرونی و از راه سرویسی که خودتان راه می‌اندازید وارد جلسه‌های Teams می‌شود، و هرگز در یک جلسهٔ واقعی امتحان نشده است.",
      "یک دستگاه اختصاصی Zoom Rooms دارای گواهی می‌خواهید، نه اتاقی که از راه یک اپ SDK که خودتان ثبتش می‌کنید وارد Zoom شود.",
      "دستگاهی آماده با گارانتی دوسالهٔ سخت‌افزار می‌خواهید، نه مجموعه‌ای از قطعه‌ها.",
      "اتاق باید تماس SIP یا H.323 بگیرد.",
      C.noSignIn,
    ],
    chooseCroom: [
      "سازمان شما روی Google Workspace کار می‌کند و جلسه‌هایش روی Google Meet است، که صفحه‌های MeetingBar که ما خواندیم نامی از آن نمی‌برند.",
      "برای سیستم اتاق نه مجوز اتاق از هیچ پلتفرمی می‌خواهید و نه حسابی نزد یک شرکت.",
      "می‌خواهید از یک Raspberry Pi و یک دوربین و اسپیکرفون USB استفاده کنید که از قبل دارید یا آزادانه انتخاب می‌کنید.",
      "نرم‌افزار متن‌بازی می‌خواهید که بتوانید بخوانید و تغییرش دهید، و آماده‌اید خودتان نگهداری‌اش کنید.",
    ],
    faq: [
      {
        q: "آیا Yealink MeetingBar مجوز لازم دارد؟",
        a: "صفحهٔ راهنمای Yealink برای وصل کردن دستگاه‌هایش می‌گوید Zoom Rooms و Microsoft Teams Rooms هر دو به مجوز مخصوص همان پلتفرم نیاز دارند: یک مجوز Zoom Rooms، یا یک مجوز Microsoft Teams Rooms از مرکز مدیریت Microsoft 365 (Microsoft 365 admin center).",
      },
      {
        q: "آیا MeetingBar می‌تواند وارد Google Meet شود؟",
        a: "صفحه‌های MeetingBar A40 و A50 که ما خواندیم از Microsoft Teams و Zoom نام می‌برند، و نامی از Google Meet نمی‌برند. برای اپ ویدیوکنفرانس از شرکتی دیگر، صفحهٔ A50 از Yealink با حالت BYOD پاسخ می‌دهد: لپ‌تاپی را به ویدیوبار وصل کنید، اپ را باز کنید، و ویدیوبار را به‌عنوان دستگاه صدا و تصویر انتخاب کنید.",
      },
      {
        q: "آیا Croom برای Zoom یا Google Meet گواهی دارد؟",
        a: "نه. Croom یک پروژهٔ متن‌باز مستقل است. از راه Meeting SDK خودِ Zoom وارد Zoom می‌شود و به‌عنوان یک کاربر Google Workspace که وارد حساب شده وارد Google Meet، بدون هیچ گواهی‌ای از هیچ‌کدام از این دو شرکت.",
      },
      {
        q: "آیا Croom می‌تواند مثل یک MeetingBar وارد جلسه‌های Microsoft Teams شود؟",
        a: "فقط از راه Azure Communication Services، که سازمان شما راه می‌اندازد و هزینه‌اش را می‌پردازد: آن وقت اتاق به‌عنوان شرکت‌کنندهٔ بیرونی وارد می‌شود، وقتی سازمانِ جلسه به مهمان اجازهٔ ورود بدهد. این با یک جایگزین شبیه‌سازی‌شده آزمایش شده و هرگز در یک جلسهٔ واقعی Teams امتحان نشده است. وگرنه برای آن تماس‌ها، Laptop mode دوربین، اسپیکرفون و تلویزیون اتاق را به لپ‌تاپی روی میز قرض می‌دهد.",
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
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom یا Joan: نمایشگر رزرو اتاق، یا سیستم اتاقی با تابلوی در؟",
    metaTitle: "Croom یا Joan: نمایشگر رزرو اتاق یا سیستم اتاق؟",
    description:
      "Joan پلتفرم رزرو اتاق است، با نمایشگرهای ePaper کنار در و اشتراک برای هر دستگاه. Croom سیستم اتاقی رایگان است که تابلوی درش در Google Calendar رزرو می‌کند.",
    intro:
      "Joan یک پلتفرم محیط کار برای رزرو اتاق، میز کار، پارکینگ و تجهیزات است، با نمایشگرهای ePaper خودش برای درِ اتاق‌های جلسه. صفحه‌هایش رزرو و نمایشگرها را توصیف می‌کنند، نه دوربین یا راهی برای ورود به تماس ویدیویی. Croom نرم‌افزاری رایگان و متن‌باز است که جلسه را روی تلویزیون اتاق برگزار می‌کند و یک تابلوی در هم ارائه می‌کند. پس این صفحه یک بخش از Croom، یعنی تابلوی در و رزرو آن، را با کاری مقایسه می‌کند که Joan برایش ساخته شده است.",
    verdict:
      "فقط برای رزرو، Joan خیلی بیشتر از Croom کار می‌کند. با Google Workspace، Microsoft 365 و Exchange همگام می‌شود، اتاق‌هایی را که کسی در آن‌ها اعلام حضور نکرده آزاد می‌کند، گزارش‌های تحلیلی استفاده را نشان می‌دهد، و نمایشگرهای ePaper آن با باتری و بدون کابل کار می‌کنند. تابلوی در Croom یک صفحه است که رایانهٔ اتاق ارائه می‌کند. در یک تقویم Google رزرو می‌کند، یا در صندوق پستی اتاق در Microsoft 365 که هنوز با یک محیط واقعی Microsoft 365 (tenant) امتحان نشده است، روی نمایشگری که خودتان تهیه می‌کنید و برقش را می‌رسانید، و روی شبکهٔ محلی بدون ورود با حساب باز است. Croom وقتی معنا دارد که سیستم ویدیوی اتاق و تابلوی درش را از یک پروژهٔ رایگان بخواهید که خودتان میزبانی‌اش می‌کنید، و یک پروژهٔ جوانِ بدون پشتیبانی سازنده را بپذیرید.",
    table: [
      {
        criterion: "چیست",
        croom: "نرم‌افزار متن‌باز (با مجوز Apache License 2.0) برای رایانهٔ اتاق پشت تلویزیون. وارد جلسه می‌شود و یک نمایشگر میز و یک تابلوی در ارائه می‌کند.",
        other: "یک پلتفرم ابری برای رزرو اتاق، میز کار، پارکینگ و تجهیزات، با مدیریت بازدیدکنندگان و تابلوی دیجیتال (digital signage)، و نمایشگرهای ePaper خودِ Joan برای کنار در.",
      },
      {
        criterion: "مجوز و هزینه",
        croom: C.fee,
        other: "اشتراک. یک طرح، کاربران و مجوزهای دستگاه را پوشش می‌دهد، و هر نمایشگری که به Joan وصل شود یک مجوز دستگاه لازم دارد. سخت‌افزار جداگانه خریده می‌شود. Joan یک دورهٔ آزمایشی رایگان ۳۰ روزه ارائه می‌دهد.",
        edge: "croom",
      },
      {
        criterion: "سخت‌افزار نمایشگر در",
        croom: "هر نمایشگر کوچکی که مرورگر داشته باشد، با برق و شبکه. روی پنل دیواری SMT1019، یک اپ لبهٔ پنل را هم به رنگ وضعیت روشن می‌کند.",
        other: "نمایشگرهای ePaper از Joan. Joan 6 Pro بی‌سیم است، با باتری‌ای که به گفتهٔ Joan با هر شارژ تا ۶ ماه کار می‌کند، و یک پایهٔ PoE اختیاری دارد. Joan روی تبلت‌ها و نمایشگرهای LCD هم اجرا می‌شود.",
        edge: "other",
      },
      {
        criterion: "جلسه‌های ویدیویی",
        croom: "اتاق روی تلویزیونش وارد Zoom و Google Meet می‌شود، با کنترل‌ها روی نمایشگر میز. وارد Jitsi Meet هم می‌شود، روی سروری که شما مشخص می‌کنید (ورود به Jitsi Meet با یک جایگزین شبیه‌سازی‌شده و با یک سرور خودمیزبان در کانتینر آزمایش شده است، نه هنوز در یک اتاق واقعی).",
        other: "Joan برای این کار نیست. صفحه‌هایی که ما خواندیم نه دوربینی توصیف می‌کنند، نه میکروفونی و نه راهی برای ورود به تماس از یک دستگاه Joan.",
        edge: "croom",
      },
      {
        criterion: "تقویم",
        croom: C.calendar,
        other: "Google Workspace، Microsoft 365، Exchange و iCal.",
        edge: "other",
      },
      {
        criterion: "رزرو از جلوی در",
        croom: "Use now و Book روی تابلوی در، برای ۱۵ دقیقه تا ۴ ساعت، امروز یا یکی از شش روز بعد. به تقویمی نیاز دارد که اتاق اجازهٔ نوشتن در آن را داشته باشد: Google Calendar، یا صندوق پستی اتاق در Microsoft 365 (فقط با یک جایگزین شبیه‌سازی‌شده آزمایش شده).",
        other: "رزرو همان‌جا روی نمایشگر، برای ۱۵، ۳۰، ۴۵ یا ۶۰ دقیقه، بدون اپ و بدون ورود با حساب.",
      },
      {
        criterion: "اعلام حضور و آزاد کردن اتاق‌های بی‌استفاده",
        croom: "آزاد کردن رزروی که کسی سرش نیامده وجود دارد، با دوربینی که افراد حاضر در اتاق را می‌شمارد. به‌طور پیش‌فرض خاموش است و فقط با جایگزین‌های شبیه‌سازی‌شده آزمایش شده است.",
        other: "اعلام حضور (check-in) کنار در، و آزاد شدن خودکار اتاق وقتی کسی در بازه‌ای که تعیین کرده‌اید اعلام حضور نکند.",
        edge: "other",
      },
      {
        criterion: "راه‌های دیگر رزرو",
        croom: "خودِ Google Calendar، و نمایشگر میز اتاق.",
        other: "یک اپ موبایل، پورتال وب MyJoan، Outlook یا Google Calendar، و یک بات برای Microsoft Teams و Slack.",
        edge: "other",
      },
      {
        criterion: "گزارش‌های تحلیلی استفاده",
        croom: "گزارش تحلیلی رزرو ندارد. داشبوردی که خودتان میزبانی می‌کنید وضعیت هر اتاق و جلسه‌هایش را نشان می‌دهد، و هر جا این قابلیت روشن باشد، تعداد افرادی را که دوربین شمرده است.",
        other: "نرخ استفاده، اوج تقاضا و روند رزروهایی که کسی سرشان نیامده، به تفکیک اتاق، طبقه یا ساختمان.",
        edge: "other",
      },
      {
        criterion: "مدیریت و دسترسی",
        croom: C.management,
        other: "پورتال وب MyJoan، با ورود یکپارچه (single sign-on) از راه Google یا Microsoft 365 و دسترسی مبتنی بر نقش. دستگاه‌ها و سرورها با TLS 1.3 با هم ارتباط می‌گیرند.",
        edge: "other",
      },
      {
        criterion: "داده‌ها کجاست",
        croom: `روی رایانهٔ اتاق. ${C.servers}`,
        other: "در ابر Joan، که در مراکز دادهٔ اتحادیهٔ اروپا روی Google Cloud میزبانی می‌شود. Joan رویدادهای تقویم اتاق‌ها را برای سه ماه آینده ذخیره می‌کند، با نام و نشانی ایمیل برگزارکنندگان و شرکت‌کنندگان.",
      },
      {
        criterion: "گواهی و پشتیبانی",
        croom: C.support,
        other: "محصولی تجاری از Visionect، که گواهی ISO/IEC 27001:2022 دارد. صفحهٔ Joan 6 Pro گارانتی محدود یک‌ساله را فهرست می‌کند.",
        edge: "other",
      },
    ],
    chooseOther: [
      "فقط رزرو اتاق و نمایشگر کنار در لازم دارید. اتاق‌ها از قبل سیستم ویدیو دارند، یا به آن نیازی ندارند.",
      "تقویم اتاق‌هایتان در Microsoft 365 یا Exchange است. Croom صندوق پستی اتاق در Microsoft 365 را می‌خواند و در آن رزرو می‌کند، اما هنوز با یک نمونهٔ واقعی آن امتحان نشده است.",
      "نمایشگرهایی می‌خواهید که ماه‌ها با باتری کار کنند، بدون کابلی تا در.",
      "اعلام حضور، آزاد شدن خودکار اتاق‌های بی‌استفاده و گزارش‌های تحلیلی استفاده برای اتاق‌های زیاد می‌خواهید.",
      "رزرو میز کار، مدیریت بازدیدکنندگان یا تابلوی دیجیتال را هم از همان محصول می‌خواهید.",
      "سیاست امنیتی شما اجازه نمی‌دهد صفحه‌ها بدون ورود با حساب ارائه شوند، یا گواهی‌هایی از مرجعی می‌خواهد که سازمانتان مدیریتش می‌کند.",
    ],
    chooseCroom: [
      "سیستم ویدیوی اتاق و تابلوی درش را از یک پروژه می‌خواهید، بدون اشتراک برای هیچ‌کدام.",
      "اتاق‌هایتان در Google Calendar رزرو می‌شوند، و رزرو از جلوی در و از روی میز برایتان کافی است.",
      "می‌خواهید رزروها بین رایانهٔ اتاق و Google بمانند، بدون سرویس ابری دیگری در میان.",
      "یک تبلت یا پنل دیواری دارید که کنار در بگذارید، با برق و شبکه.",
      "اتاق‌هایتان روی شبکه‌ای است که به آن اعتماد دارید، و یک پروژهٔ جوانِ بدون پشتیبانی سازنده را می‌پذیرید.",
    ],
    faq: [
      {
        q: "آیا Joan وارد جلسه‌های ویدیویی می‌شود؟",
        a: "صفحه‌های Joan پلتفرمی برای رزرو اتاق، میز کار، پارکینگ و تجهیزات را توصیف می‌کنند، با مدیریت بازدیدکنندگان و تابلوی دیجیتال. صفحه‌هایی که ما خواندیم دوربین، میکروفون یا راهی برای ورود به تماس از یک دستگاه Joan توصیف نمی‌کنند. یکپارچگی آن با Zoom این‌طور توصیف شده که رویدادهای تقویم یک Zoom Room را روی دستگاه‌های Joan نشان می‌دهد.",
      },
      {
        q: "آیا نمایشگر Joan اشتراک لازم دارد؟",
        a: "بله، طبق صفحه‌های Joan. صفحهٔ Joan 6 Pro می‌گوید دستگاه به اشتراک نیاز دارد، با یک مجوز دستگاه Joan برای هر نمایشگر یا پنل. صفحهٔ قیمت‌ها می‌گوید خودِ نمایشگر جداگانه خریده می‌شود، و کسانی که از راه Outlook یا Google Calendar اتاق رزرو می‌کنند به‌عنوان کاربر در صورت‌حساب نمی‌آیند.",
      },
      {
        q: "آیا می‌شود از تابلوی در Croom بدون بقیهٔ Croom استفاده کرد؟",
        a: "نه. تابلوی در صفحه‌ای است که رایانهٔ اتاق ارائه می‌کند، در نشانی همان رایانه که به /sign ختم می‌شود، و همان یک اتاق را نشان می‌دهد. نه نسخهٔ میزبانی‌شده‌ای هست و نه سرویس مرکزی رزرو: هر اتاق تابلوی خودش را ارائه می‌کند.",
      },
      {
        q: "آیا Croom می‌تواند اتاقی را در تقویم Microsoft 365 رزرو کند؟",
        a: "بله، وقتی اتاق اجازهٔ نوشتن در صندوق پستی اتاق را دارد؛ فقط با دسترسی خواندن، تابلوی در جای دکمه‌ها می‌نویسد «Book this room in Outlook» (این اتاق را در Outlook رزرو کنید). خواندن تقویم Microsoft 365 و رزرو در آن فقط با یک جایگزین شبیه‌سازی‌شده آزمایش شده است، نه هنوز با یک محیط واقعی Microsoft 365 (tenant).",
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
    updated: "2026-11-30",
  },
];
