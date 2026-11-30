import type { Comparison } from "./types";

// Arabic comparison pages (ar, Modern Standard Arabic), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Comparative advertising: the Arabic says what the English says about each vendor,
// no more and no less. Same rows, same advantages, same sources, same date of checking.
// The product's own button names (Join now, Laptop mode, Settings…) and the vendors'
// product and feature names stay in English.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

export const COMPARISONS_AR: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom أم Zoom Rooms: هل تشتري ترخيص Zoom Rooms أم تبني الغرفة على Raspberry Pi؟",
    metaTitle: "Croom أم Zoom Rooms: مقارنة مع بديل مفتوح المصدر",
    description:
      "Zoom Rooms يُرخَّص لكل غرفة وينضم إلى Zoom وTeams وMeet وWebex. وCroom مجاني، يعمل على Raspberry Pi وينضم إلى Zoom وMeet. مقارنة منصفة.",
    intro:
      "Zoom Rooms هو برنامج Zoom نفسه لغرف الاجتماعات، يُرخَّص لكل غرفة ويعمل على أجهزة Zoom Rooms المخصَّصة أو على حاسوب Windows أو Mac. وCroom برنامج مجاني مفتوح المصدر يحوّل جهاز Raspberry Pi إلى نظام غرفة يعمل مع Zoom وGoogle Meet. كلاهما يلبّي الحاجة نفسها، لكن على مستويين مختلفين جدًا.",
    verdict:
      "إذا كانت مؤسستك تعتمد على Zoom وتريد منتجًا تجاريًا بأجهزة معتمدة يصل أيضًا إلى اجتماعات Teams وGoogle Meet وWebex، فـ Zoom Rooms هو الخيار الأسلم. وCroom يناسب فريقًا صغيرًا على Google Workspace لا يجد حرجًا في تثبيت برنامج على Raspberry Pi ولا يريد ترخيصًا لكل غرفة. وCroom مشروع حديث العهد بلا دعم من مورِّد، واجتماعات Zoom التي تستضيفها حسابات أخرى تحتاج أولًا إلى تطبيق Meeting SDK خاص بك يوافق عليه Zoom.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "برنامج الغرف من Zoom، يعمل على جهاز Zoom Rooms مخصَّص أو على حاسوب Windows أو Mac، مع وحدة تحكم.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "ترخيص Zoom Rooms لكل غرفة، يُدفع شهريًا أو سنويًا. ويقدّم Zoom فترة تجريبية مدتها 30 يومًا.",
        edge: "croom",
      },
      {
        criterion: "الأجهزة",
        croom: "جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات، وأي شاشة HDMI.",
        other: "جهاز Zoom Rooms مخصَّص، أو iPad، أو حاسوب macOS أو Windows. ويذكر Zoom أجهزة معتمدة مختبرة مع كبار المورّدين.",
      },
      {
        criterion: "اجتماعات Zoom",
        croom: "الانضمام عبر Meeting SDK من Zoom. الاجتماعات على حسابك أنت في Zoom تعمل. أما الاجتماعات التي يستضيفها حساب آخر فتحتاج إلى تطبيق Meeting SDK خاص بك توافق عليه مراجعة Zoom.",
        other: "برنامج الغرف من Zoom نفسه. ودليل الإعداد الخاص به يذكر ترخيص Zoom Rooms وجهازًا مدعومًا ودور مشرف بوصفها المتطلبات المسبقة.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Google Meet",
        croom: "تنضم الغرفة وهي مسجّلة الدخول بمستخدمها الخاص في Google Workspace، مع كتم الصوت والكاميرا والتسميات التوضيحية والتخطيط والمحادثة وإجراءات المضيف من الطاولة.",
        other: "الانضمام عبر إعداد التشغيل البيني في Zoom. وتقول مقالة Zoom إن هذا يعمل بكاميرا واحدة وميكروفون واحد وسماعة واحدة، وعلى الشاشة الأولى فقط.",
      },
      {
        criterion: "اجتماعات Microsoft Teams وWebex",
        croom: "Webex: غير مدعومة. Teams: ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف؛ اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "خطة Zoom Rooms تذكر الانضمام إلى اجتماعات Teams وWebex. ومقالة الخصائص تذكر SIP والهاتف لكليهما، وعميل الويب لـ Teams.",
        edge: "other",
      },
      {
        criterion: "التقويم",
        croom: "Google Calendar أو صندوق بريد غرفة في Microsoft 365، مع الحجز من شاشات الغرفة. ومسار Microsoft 365 لم يُختبر إلا على بديل يحاكي الخدمة.",
        other: "Microsoft 365 وExchange وGoogle Calendar وZoom Calendar.",
        edge: "other",
      },
      {
        criterion: "لافتة الباب والحجز",
        croom: "صفحة للافتة الباب فيها Use now وBook على اللافتة نفسها، وحجز من شاشة الطاولة.",
        other: "شاشات جدولة، بعدد غير محدود مذكور في خطة Rooms، إضافةً إلى حجز أماكن العمل ووضع الكشك (kiosk).",
      },
      {
        criterion: "الإدارة والوصول",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "إدارة مركزية للغرف في بوابة الويب من Zoom، للمشرفين الذين يشمل دورهم Zoom Rooms، مع مراقبة عن بعد وتحديثات وتحليلات.",
        edge: "other",
      },
      {
        criterion: "الاعتماد والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "منتج تجاري من Zoom له برنامج للأجهزة المعتمدة.",
        edge: "other",
      },
      {
        criterion: "الحسابات والخوادم",
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية).",
        other: "تُضاف الغرف وتُدار في بوابة الويب من Zoom، تحت حسابك في Zoom.",
      },
    ],
    chooseOther: [
      "اجتماعاتك تستضيفها كثيرًا مؤسسات أخرى على Zoom أو Teams أو Webex، وعلى الغرفة أن تنضم إليها من دعوة التقويم.",
      "تقاويم غرفك في Microsoft 365 أو Exchange. وCroom يقرأ صندوق بريد غرفة في Microsoft 365 ويحجز فيه، لكنه لم يُجرَّب بعد مع صندوق حقيقي.",
      "تريد أجهزة معتمدة، ومورِّدًا يقف خلف المنتج، وإدارة مركزية لغرف كثيرة.",
      "سياسة الأمان عندك لا تسمح بأدوات تحكم في الغرفة تُقدَّم بلا تسجيل دخول، أو تشترط شهادات من هيئة شهادات تديرها مؤسستك.",
      "لا أحد في الفريق يريد تثبيت برنامج على Raspberry Pi وصيانته.",
    ],
    chooseCroom: [
      "تعمل على Google Workspace واجتماعاتك على Google Meet أو على حسابك أنت في Zoom.",
      "لا تريد ترخيصًا لكل غرفة ولا حسابًا لدى مورِّد من أجل نظام الغرفة.",
      "تريد أن تقرأ البرنامج الذي يشغّل غرفتك وتغيّره. وهو برخصة Apache License 2.0.",
      "تريد شاشة طاولة ولافتة باب وشاشة توقف للتلفاز من نظام صغير واحد، على أجهزة تختارها أنت.",
      "غرفك على شبكة تثق بها، وفي الفريق شخص يستمتع بهذا النوع من الإعداد.",
    ],
    faq: [
      {
        q: "هل غرفة Croom هي Zoom Room؟",
        a: "لا. ينضم Croom إلى اجتماعات Zoom عبر Meeting SDK من Zoom. وهو ليس برنامج Zoom Rooms، ولا يستخدم ترخيص Zoom Rooms، وليس معتمدًا من Zoom.",
      },
      {
        q: "هل يستطيع Croom الانضمام إلى اجتماع Zoom تستضيفه شركة أخرى؟",
        a: "ليس فور التثبيت. الاجتماعات على حسابك أنت في Zoom تعمل. أما الاجتماعات التي يستضيفها حساب آخر، فتحتاج مؤسستك لها إلى تطبيق Meeting SDK خاص بها توافق عليه مراجعة Zoom (ويمكن أن يبقى غير مدرج)، وإلى مستخدم Zoom مجاني لكل غرفة، وإلى تطبيق Server-to-Server. وهذا المسار لم يُتحقق منه بعد في اجتماع حقيقي يستضيفه طرف خارجي.",
      },
      {
        q: "هل يحتاج Zoom Rooms إلى ترخيص لكل غرفة؟",
        a: "يقول دليل الإعداد من Zoom إنه لنشر Zoom Room كاملة، يجب أن يتضمن حسابك تراخيص Zoom Rooms أو فترة تجريبية مجانية مدتها 30 يومًا. وصفحة المنتج تعرض الخطة على أنها تُدفع لكل غرفة، شهريًا أو سنويًا.",
      },
      {
        q: "هل يعمل Zoom Rooms على Raspberry Pi؟",
        a: "صفحات المتطلبات من Zoom توصي بـ Windows 11، أو macOS 12 أو أحدث، أو أجهزة مخصَّصة تعمل بنظام Android لحاسوب الغرفة. والصفحات التي قرأناها لا تذكر Raspberry Pi. أما Croom فمبني له.",
      },
    ],
    sources: [
      { label: "صفحة منتج Zoom Rooms وخطته", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "دعم Zoom: البدء مع Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "دعم Zoom: متطلبات النظام لـ Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "دعم Zoom: خصائص Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "دعم Zoom: الانضمام إلى اجتماع طرف ثالث من Zoom Room",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "دعم Zoom: التشغيل البيني بين Zoom Rooms وGoogle Meet",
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
    title: "Croom أم Google Meet hardware: هل تحتاج إلى ترخيص Meet hardware لتضع Google Meet على تلفاز الغرفة؟",
    metaTitle: "Croom أم Google Meet hardware: مقارنة منصفة",
    description:
      "Google Meet hardware يحتاج إلى جهاز من شريك وترخيص سنوي لكل جهاز. وCroom يعمل على Raspberry Pi بلا رسوم. وكلاهما يحتاج إلى Google Workspace.",
    intro:
      "Google Meet hardware هو نظام الغرف من Google: أجهزة من شركاء مثل Asus وLogitech وNeat وHP Poly، ولكل منها ترخيص Meet hardware. وCroom برنامج مجاني مفتوح المصدر يضع Google Meet وZoom على التلفاز من جهاز Raspberry Pi. وكلاهما موجَّه إلى المؤسسات التي تستخدم Google Workspace.",
    verdict:
      "Google Meet hardware هو طريقة Google نفسها لتشغيل Meet في غرفة. يُدار من Google Admin console، وينضم أيضًا إلى اجتماعات Zoom وWebex وTeams. وCroom يستغني عن ترخيص الجهاز وعن أجهزة الشركاء، لكنه مشروع حديث العهد تثبّته وتصونه بنفسك، بلا دعم من مورِّد. وإذا كان عندك أكثر من بضع غرف، أو لم يكن عندك من يعتني بها، فـ Meet hardware هو الأنسب.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "أجهزة غرف من شركاء Google في الأجهزة تشغّل Google Meet، ولكل منها ترخيص من Google.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "ترخيص Meet hardware لكل جهاز، يُباع لمدة سنة واحدة، إضافةً إلى اشتراك Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "الأجهزة",
        croom: "جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات، وأي شاشة HDMI.",
        other: "أجهزة متوافقة مع Google Meet من الشركاء الذين يسمّيهم Google: Asus وLogitech وNeat وHP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "مطلوب لـ Google Meet وللحجز: مستخدم Google Workspace لكل غرفة، وتقويم مورد.",
        other: "مطلوب. تُسنَد التراخيص وتُدار الأجهزة في Google Admin console.",
      },
      {
        criterion: "كيف تنضم الغرفة إلى Google Meet",
        croom: "مسجّلة الدخول بمستخدم Google Workspace الخاص بالغرفة من ملف تعريف دائم للمتصفح، بعد تسجيل دخول لمرة واحدة.",
        other: "بصفتها جهاز Meet hardware مسجَّلًا (enrolled)، له تقويم مُسنَد إليه في Admin console.",
      },
      {
        criterion: "اجتماعات Zoom",
        croom: "الانضمام عبر Meeting SDK من Zoom. الاجتماعات على حسابك أنت في Zoom تعمل. أما الاجتماعات التي يستضيفها حساب آخر فتحتاج إلى تطبيق Meeting SDK خاص بك توافق عليه مراجعة Zoom.",
        other: "تشغيل بيني مدمج، مفعّل افتراضيًا، بلا تكلفة إضافية. التسميات التوضيحية المغلقة وإرسال رسائل المحادثة والشاشتان المزدوجتان غير مدعومة في هذه المكالمات.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Microsoft Teams وWebex",
        croom: "Webex: غير مدعومة. Teams: ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف؛ اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "تشغيل بيني مدمج مع Webex وTeams، مفعّل افتراضيًا. والعرض عبر HDMI مذكور على أنه غير مدعوم في مكالمات Teams.",
        edge: "other",
      },
      {
        criterion: "التقويم والحجز",
        croom: "Google Calendar. الغرفة تحجز الاجتماعات وتلغيها وتنهيها من شاشاتها، وتحتفظ بنسخة محلية لحين يتعذّر الوصول إلى Google.",
        other: "Google Calendar. يُسنَد تقويم إلى كل جهاز، ويجدول الناس الاجتماعات وينضمون إليها عبر Calendar.",
      },
      {
        criterion: "الإدارة والوصول",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "تُسجَّل الأجهزة وتُرخَّص وتُدار من Google Admin console.",
        edge: "other",
      },
      {
        criterion: "الاعتماد والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "منتج تجاري ضمن Google Workspace، على أجهزة من شركاء الأجهزة الذين يسمّيهم Google.",
        edge: "other",
      },
    ],
    chooseOther: [
      "تريد منتج الغرف من Google نفسه، مسجَّلًا ومُدارًا في Google Admin console.",
      "على الغرفة أن تنضم إلى اجتماعات Teams أو Webex، أو إلى اجتماعات Zoom تستضيفها مؤسسات أخرى.",
      "عندك غرف كثيرة وتريد لوحة إدارة واحدة لها كلها.",
      "سياسة الأمان عندك لا تسمح بأدوات تحكم في الغرفة تُقدَّم بلا تسجيل دخول، أو تشترط شهادات من هيئة شهادات تديرها مؤسستك.",
      "تفضّل شراء جهاز جاهز على تجميع جهاز وصيانته.",
    ],
    chooseCroom: [
      "عندك غرف قليلة ولا تريد ترخيصًا سنويًا لكل جهاز.",
      "تريد استخدام جهاز Raspberry Pi وكاميرا USB وسماعة مؤتمرات تملكها أصلًا أو تختارها بحرية.",
      "تريد أن تحجز الغرفة الاجتماعات وتلغيها وتنهيها من شاشة طاولة ولافتة باب، مع نسخة محلية من التقويم.",
      "تجتمع أيضًا على حسابك أنت في Zoom وتريد أن تنضم الغرفة نفسها إلى الاثنين.",
      "تريد برنامجًا مفتوح المصدر بلا حساب لدى مورِّد، وأنت مستعد للاعتناء به.",
    ],
    faq: [
      {
        q: "هل يحتاج Google Meet hardware إلى ترخيص؟",
        a: "نعم. تقول صفحات المساعدة من Google إنك تحتاج إلى شراء ترخيص Meet hardware وإسناده لكل جهاز، وإن التراخيص تُباع لمدة سنة واحدة، وإنها مطلوبة إضافةً إلى اشتراكك في Google Workspace.",
      },
      {
        q: "هل يستطيع Meet hardware الانضمام إلى اجتماعات Zoom أو Teams؟",
        a: "تقول صفحات المساعدة من Google إن أجهزة Meet hardware تستطيع الانضمام إلى مكالمات Webex وZoom وMicrosoft Teams بلا تكلفة إضافية، وإن هذا مفعّل افتراضيًا. وتذكر خصائص غير مدعومة في تلك المكالمات، مثل التسميات التوضيحية المغلقة وإرسال رسائل المحادثة.",
      },
      {
        q: "هل يعمل Croom بدون Google Workspace؟",
        a: "جزئيًا. تنضم الغرفة إلى Zoom بمفاتيح تطبيق Zoom Meeting SDK، وتستطيع قراءة تقويم غرفة في Microsoft 365 والحجز فيه، وإن كان ذلك لم يُختبر إلا على بديل يحاكي الخدمة. وتنضم أيضًا إلى Jitsi Meet على خادم تحدّده، ولا يحتاج ذلك إلى حساب Google (وهذا الانضمام اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية). أما الانضمام إلى Google Meet فيحتاج إلى Google: مستخدم Google Workspace لكل غرفة.",
      },
      {
        q: "هل Croom جهاز Google Meet رسمي؟",
        a: "لا. Croom مشروع مستقل مفتوح المصدر. وهو ليس Meet hardware، وليس معتمدًا من Google، وليس له دعم من مورِّد ولا ضمان.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "مساعدة Google Workspace: مقدمة إلى Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "مساعدة Google Workspace: شراء تراخيص Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "مساعدة Google Workspace: أسئلة شائعة عن التشغيل البيني في Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "مساعدة Google Workspace: السماح لأجهزة Meet hardware بالانضمام إلى خدمات مؤتمرات الفيديو من أطراف ثالثة",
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
    title: "Croom أم Microsoft Teams Rooms: هل يستطيع نظام غرف مفتوح المصدر أن يحل محل Teams Room؟",
    metaTitle: "Croom أم Microsoft Teams Rooms: مقارنة صريحة",
    description:
      "Teams Rooms يعمل على أجهزة معتمدة بترخيص Basic أو Pro وينضم إلى Teams وZoom وWebex وMeet. وCroom مجاني، وانضمامه إلى Teams مختبَر على بديل فقط.",
    intro:
      "Microsoft Teams Rooms هو نظام الغرف من Microsoft لاجتماعات Teams، يعمل على أجهزة Windows أو Android معتمدة بترخيص Teams Rooms. وCroom برنامج مجاني مفتوح المصدر لجهاز Raspberry Pi ينضم إلى Zoom وGoogle Meet. والجواب المختصر: إذا كانت اجتماعاتك على Teams، فـ Croom لا يستطيع اليوم أن يحل محل Teams Room.",
    verdict:
      "لمؤسسة تعمل على Microsoft 365، Teams Rooms هو الأداة الصحيحة. فهو ينضم إلى اجتماعات Teams بدعم أصلي، ويقرأ تقاويم الغرف في Exchange، ويستطيع الانضمام ضيفًا إلى اجتماعات Zoom وWebex وGoogle Meet. وCroom لا ينضم إلى Teams إلا بصفته مشاركًا خارجيًا عبر Azure Communication Services، ولم يُجرَّب ذلك بعد في اجتماع حقيقي، وتقويم Microsoft 365 فيه، أي قراءة صندوق بريد غرفة والحجز فيه، لم يُجرَّب بعد مع مستأجر (tenant) حقيقي. ولا معنى لاختيار Croom إلا حيث تعمل المؤسسة على Google Workspace، وتجتمع على Zoom أو Meet، وتقبل أن تصون بنفسها مشروعًا مفتوح المصدر حديث العهد.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "برنامج الغرف من Microsoft لـ Teams، على وحدة حوسبة Windows مع وحدة تحكم لمسية، أو جهاز Android، أو Surface Hub.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "كل جهاز اجتماعات مشترك يحتاج إلى ترخيص Teams Rooms. ترخيص Basic يأتي بلا تكلفة إضافية مع نظام معتمد، لما يصل إلى 25 غرفة. وترخيص Pro ترخيص مدفوع لكل غرفة، يُدفع سنويًا.",
      },
      {
        criterion: "الأجهزة",
        croom: "جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات، وأي شاشة HDMI.",
        other: "أنظمة Teams Rooms وملحقات معتمدة من شركاء Microsoft في الأجهزة. وMicrosoft ينشر القائمة.",
      },
      {
        criterion: "اجتماعات Microsoft Teams",
        croom: "ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف. اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "دعم أصلي: انضمام بلمسة واحدة، وانضمام بالقرب (proximity join)، وانضمام برقم الاجتماع.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Zoom",
        croom: "الانضمام عبر Meeting SDK من Zoom. الاجتماعات على حسابك أنت في Zoom تعمل. أما الاجتماعات التي يستضيفها حساب آخر فتحتاج إلى تطبيق Meeting SDK خاص بك توافق عليه مراجعة Zoom.",
        other: "Direct Guest Join (الانضمام المباشر كضيف) مع Basic أو Pro، بدقة تصل إلى 720p على شاشة واحدة، أو الانضمام عبر SIP مع Pro وخطة اتصال SIP مدفوعة.",
      },
      {
        criterion: "اجتماعات Google Meet",
        croom: "تنضم الغرفة وهي مسجّلة الدخول بمستخدمها الخاص في Google Workspace، مع كتم الصوت والكاميرا والتسميات التوضيحية والتخطيط والمحادثة وإجراءات المضيف من الطاولة.",
        other: "Direct Guest Join من التقويم أو برقم الاجتماع، أو الانضمام عبر SIP مع Pro وخطة اتصال SIP مدفوعة.",
      },
      {
        criterion: "اجتماعات Webex",
        croom: "غير مدعومة.",
        other: "Direct Guest Join من التقويم، أو الانضمام عبر SIP مع Pro وخطة اتصال SIP مدفوعة.",
        edge: "other",
      },
      {
        criterion: "التقويم",
        croom: "Google Calendar أو صندوق بريد غرفة في Microsoft 365، مع الحجز من شاشات الغرفة. ومسار Microsoft 365 لم يُختبر إلا على بديل يحاكي الخدمة.",
        other: "صندوق بريد غرفة في Exchange Online على حساب المورد الخاص بالغرفة. وExchange Server يحتاج إلى إعداد هجين.",
      },
      {
        criterion: "الإدارة والأمان",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "Teams admin center وPro Management Portal. الإقلاع الآمن (Secure boot) وAssigned Access مع الترخيصين؛ والإعداد عن بعد والتحليلات وConditional Access مع Pro.",
        edge: "other",
      },
      {
        criterion: "الاعتماد والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "برنامج Teams Devices Certification Program من Microsoft يغطي تصميم الأجهزة وأداءها، ومن ذلك الأمان وجودة الصوت والفيديو.",
        edge: "other",
      },
      {
        criterion: "الحسابات والخوادم",
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية).",
        other: "يسجّل الجهاز الدخول إلى Microsoft 365 بحساب المورد الخاص به، ويحتاج إلى وصول عبر الشبكة إلى خدمات Microsoft.",
      },
    ],
    chooseOther: [
      "مؤسستك تجتمع على Microsoft Teams. وCroom لا ينضم إلى اجتماعات Teams إلا بصفته مشاركًا خارجيًا، عبر خدمة تُعدّها أنت، ولم يُجرَّب قط في اجتماع حقيقي.",
      "تقاويم غرفك في Exchange أو Microsoft 365. وCroom يقرأ صندوق بريد غرفة في Microsoft 365 ويحجز فيه، لكنه لم يُجرَّب بعد مع صندوق حقيقي.",
      "تريد أجهزة معتمدة وإدارة مركزية، مع Conditional Access وتحليلات الأجهزة في ترخيص Pro.",
      "عندك ما يصل إلى 25 غرفة، وترخيص Basic يغطي ما تحتاج إليه بلا تكلفة ترخيص إضافية.",
      "على الغرفة أن تنضم أيضًا إلى اجتماعات Webex، أو إلى اجتماعات Zoom تستضيفها مؤسسات أخرى.",
    ],
    chooseCroom: [
      "مؤسستك تعمل على Google Workspace وتجتمع على Google Meet أو على حسابك أنت في Zoom.",
      "دعوات Teams نادرة، ووصل حاسوب محمول بالغرفة عبر Laptop mode مقبول لها.",
      "تريد استخدام جهاز Raspberry Pi وكاميرا USB وسماعة مؤتمرات تختارها أنت، بلا ترخيص للغرفة.",
      "تريد برنامجًا مفتوح المصدر تستطيع قراءته وتغييره، وأنت مستعد لصيانته بنفسك.",
    ],
    faq: [
      {
        q: "هل يستطيع Croom الانضمام إلى اجتماع Microsoft Teams؟",
        a: "فقط عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها: فتنضم الغرفة حينئذ بصفتها مشاركًا خارجيًا، حين تسمح مؤسسة الاجتماع بدخول الضيوف. وهذا مختبَر على بديل يحاكيها ولم يُجرَّب قط في اجتماع Teams حقيقي. وإلا فلهذه المكالمات يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة، ويحجز الغرفة في تقويمها طوال تلك المدة.",
      },
      {
        q: "هل Teams Rooms Basic مجاني؟",
        a: "يقول Microsoft إن Teams Rooms Basic يقدّم تجارب الاجتماعات الأساسية بلا تكلفة إضافية للمؤسسات التي تشتري نظام Teams Rooms معتمدًا، وإنه يمكن إسناد ما يصل إلى 25 ترخيص Basic. وفوق ذلك، أو لخصائص Pro، يلزم ترخيص Teams Rooms Pro.",
      },
      {
        q: "هل تستطيع Teams Room الانضمام إلى اجتماعات Zoom أو Google Meet؟",
        a: "نعم، بحسب توثيق Microsoft. Direct Guest Join يغطي Webex وZoom وGoogle Meet، مع حدود مثل فيديو بدقة 720p، وشاشة واحدة، وعدم مشاركة المحتوى عبر HDMI. ومسار SIP متاح مع ترخيص Pro وخطة اتصال SIP مدفوعة.",
      },
      {
        q: "هل يعمل Croom مع تقاويم Microsoft 365؟",
        a: "جزئيًا. تستطيع الغرفة قراءة صندوق بريد غرفة في Microsoft 365: تعرض الحجوزات، وتنضم إلى ما فيه رابط Zoom أو Google Meet منها. وتحجز في ذلك التقويم من شاشاتها حين يُسمح لها بالكتابة في صندوق البريد. والحجز الذي ليس فيه إلا رابط Teams يُنضم إليه حين تنضم الغرفة إلى Teams، ويُعرض ولا يُنضم إليه في غير ذلك. وهذا لم يُختبر إلا على بديل يحاكي الخدمة، لا على مستأجر (tenant) حقيقي بعد.",
      },
    ],
    sources: [
      {
        label: "صفحة منتج Microsoft Teams Rooms",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: تراخيص Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: اجتماعات الأطراف الثالثة على Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: الأنظمة والملحقات المعتمدة لـ Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: إنشاء حسابات الموارد وإعدادها لـ Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: تجهيز بيئتك لـ Teams Rooms",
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
    title: "Croom أم Cisco Room Kit: هل غرفة Raspberry Pi بديل واقعي لأجهزة التعاون من Cisco؟",
    metaTitle: "Croom أم Cisco Room Kit: مقارنة مع غرفة مفتوحة المصدر",
    description:
      "أجهزة Cisco Room Kit تعمل بنظام RoomOS وتنضم إلى Webex وTeams وZoom وGoogle Meet. وCroom برنامج مجاني لـ Raspberry Pi ينضم إلى Zoom وMeet.",
    intro:
      "أجهزة Cisco Room Kit أنظمة غرف مصمَّمة لهذا الغرض: جهاز ترميز (codec) وكاميرا ووحدة تحكم لمسية تعمل بنظام RoomOS من Cisco وتُدار من Control Hub. وCroom برنامج مجاني مفتوح المصدر يبني غرفة أبسط من جهاز Raspberry Pi وكاميرا USB. وهما موجَّهان إلى غرف مختلفة جدًا.",
    verdict:
      "أجهزة Cisco هي الخيار للغرف الأكبر، وللمنصات المختلطة، ولفرق تقنية المعلومات التي تحتاج إلى إدارة مركزية وإدارة مشفّرة وضمان. وCroom يغطي غرفة صغيرة على Google Workspace تجتمع على Zoom أو Google Meet، مقابل ثمن القطع ووقتك أنت. Croom لا ينضم إلى Webex، ولا ينضم إلى Teams إلا عبر خدمة تُعدّها أنت ولم يجرّبه قط في اجتماع حقيقي، وليس له دعم من مورِّد، وهو مشروع حديث العهد.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "أجهزة وبرنامج معًا: أطقم فيها جهاز ترميز (codec) وكاميرا ووحدة تحكم لمسية Room Navigator، تعمل بنظام Cisco RoomOS.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "شراء أجهزة. وأوراق البيانات من Cisco تذكر أن بعض خيارات البرامج تُطلب على حدة، ووضع تسجيل الدخول في Zoom يحتاج إلى اشتراك Zoom Rooms.",
      },
      {
        criterion: "الأجهزة",
        croom: "جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات. مبني على Logitech MeetUp.",
        other: "أجهزة الترميز والكاميرات ووحدات التحكم من Cisco نفسها. وورقة بيانات Room Kit EQ تصف كاميرا متعددة العدسات ووحدة حوسبة للغرف الكبيرة.",
      },
      {
        criterion: "اجتماعات Webex",
        croom: "غير مدعومة. وبدلًا من ذلك يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "دعم أصلي، مع تشفير من طرف إلى طرف للمكالمات والاجتماعات على Webex مذكور في أوراق البيانات.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Microsoft Teams",
        croom: "ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف. اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "الانضمام عبر WebRTC أو تكامل الفيديو من Cisco (CVI) بعد تفعيله في Control Hub. وبعض الطرازات تستطيع تشغيل Microsoft Teams Rooms نفسه.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Zoom",
        croom: "الانضمام عبر Meeting SDK من Zoom. الاجتماعات على حسابك أنت في Zoom تعمل. أما الاجتماعات التي يستضيفها حساب آخر فتحتاج إلى تطبيق Meeting SDK خاص بك توافق عليه مراجعة Zoom.",
        other: "أربع طرق، بحسب صفحات المساعدة من Cisco: SIP، أو Conference Room Connector من Zoom، أو وضع الضيف، أو وضع تسجيل الدخول مع اشتراك Zoom Rooms، على الطرازات المدعومة.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Google Meet",
        croom: "تنضم الغرفة وهي مسجّلة الدخول بمستخدمها الخاص في Google Workspace، مع كتم الصوت والكاميرا والتسميات التوضيحية والتخطيط والمحادثة وإجراءات المضيف من الطاولة.",
        other: "الانضمام عبر WebRTC بعد تفعيله في Control Hub. والانضمام بزر واحد يحتاج إلى Hybrid Calendar من Cisco مع Google أو Microsoft 365.",
      },
      {
        criterion: "التقويم",
        croom: "Google Calendar أو صندوق بريد غرفة في Microsoft 365، مع الحجز من شاشات الغرفة. ومسار Microsoft 365 لم يُختبر إلا على بديل يحاكي الخدمة.",
        other: "Google Calendar أو Microsoft Exchange أو Office 365، عبر Hybrid Calendar من Cisco.",
        edge: "other",
      },
      {
        criterion: "أين يُسجَّل",
        croom: "لا مكان. لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية).",
        other: "في سحابة Webex، أو محليًا في مقر المؤسسة على Cisco Unified Communications Manager.",
      },
      {
        criterion: "الإدارة والأمان",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "Control Hub للتجهيز والمراقبة والتحليلات. والإدارة عبر HTTPS وSSH، ووسائط مشفّرة، بحسب أوراق البيانات.",
        edge: "other",
      },
      {
        criterion: "الضمان والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "ضمان محدود لسنة واحدة على الأطقم التي قرأنا أوراق بياناتها، ودعم Cisco.",
        edge: "other",
      },
    ],
    chooseOther: [
      "تجتمع على Webex أو Microsoft Teams. وCroom لا ينضم إلى Webex، وانضمامه إلى Teams لم يُجرَّب قط في اجتماع حقيقي.",
      "تجهّز غرفة كبيرة وتريد كاميرات وصوتًا ووحدة تحكم مهندَسة كنظام واحد.",
      "قسم تقنية المعلومات يشترط إدارة مشفّرة وإدارة مركزية لكل غرفة.",
      "تحتاج إلى ضمان وإلى مؤسسة دعم من مورِّد تقف خلف الغرفة.",
      "تريد خيار تسجيل الأجهزة محليًا في مقر المؤسسة بدل السحابة.",
    ],
    chooseCroom: [
      "عندك غرفة صغيرة وميزانية صغيرة، ويكفيك جهاز Raspberry Pi مع كاميرا USB وسماعة مؤتمرات.",
      "مؤسستك تعمل على Google Workspace وتجتمع على Google Meet أو على حسابك أنت في Zoom.",
      "تريد برنامجًا مفتوح المصدر بلا رسوم ترخيص وبلا حساب لدى مورِّد.",
      "غرفك على شبكة تثق بها، وفي الفريق شخص يستطيع تثبيت النظام وصيانته.",
    ],
    faq: [
      {
        q: "هل يستطيع Croom الانضمام إلى اجتماعات Webex؟",
        a: "لا. Webex غير مدعوم. يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة، فيستطيع أحدهم إجراء مكالمة Webex من حاسوبه هو.",
      },
      {
        q: "هل تحتاج أجهزة Cisco Room Kit إلى سحابة Webex؟",
        a: "ليس بالضرورة. تقول ورقة بيانات Room Kit EQ من Cisco إن الجهاز يمكن تسجيله محليًا في مقر المؤسسة أو في سحابة Webex، وتذكر التسجيل الأصلي على Cisco Unified Communications Manager.",
      },
      {
        q: "هل يستطيع جهاز غرفة من Cisco الانضمام إلى اجتماعات Zoom وGoogle Meet؟",
        a: "نعم، بحسب صفحات المساعدة من Cisco. يجري الانضمام إلى Google Meet عبر WebRTC بعد تفعيله في Control Hub. ويمكن الانضمام إلى Zoom عبر SIP، أو عبر Conference Room Connector من Zoom، أو في وضع الضيف أو وضع تسجيل الدخول على الطرازات المدعومة.",
      },
      {
        q: "هل غرفة Croom آمنة مثل جهاز Cisco؟",
        a: "لا. أوراق البيانات من Cisco تذكر الإدارة عبر HTTPS وSSH ووسائط مشفّرة. أما صفحات الغرفة في Croom فمفتوحة على الشبكة المحلية بلا تسجيل دخول، ولا يقف خلف رمز PIN إلا Settings، ولذلك يستطيع كل من يصل إلى الجهاز أن يتحكم في الاجتماع. وCroom يقدّمها عبر HTTPS أيضًا، بشهادة من هيئة الشهادات الخاصة بالغرفة التي يجب أن تُضبط كل شاشة لتثق بها، وهذا لم يُجرَّب بعد على أجهزة حقيقية. ضع غرف Croom على شبكة تثق بها.",
      },
    ],
    sources: [
      {
        label: "Cisco: أجهزة التعاون (Collaboration endpoints)",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "ورقة بيانات Cisco Room Kit EQ",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "ورقة بيانات Cisco Room Kit Pro G2",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "مساعدة Webex: تفعيل WebRTC وCVI للانضمام إلى اجتماع Microsoft Teams من سلاسل Board وDesk وRoom",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "مساعدة Webex: تفعيل WebRTC للانضمام إلى اجتماعات Google Meet على سلاسل Board وDesk وRoom",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "مساعدة Webex: تفعيل اجتماعات Zoom على سلاسل Board وDesk وRoom",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "مساعدة Webex: مقدمة إلى Zoom Rooms على أجهزة Cisco",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "مساعدة Webex: أجهزة التعاون المرئي من Cisco مع Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "مساعدة Webex: إضافة أجهزة وخدمات مشتركة إلى مساحة عمل",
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
    title: "Croom أم Neat: هل تشتري Neat Bar أم تبني الغرفة بنفسك؟",
    metaTitle: "Croom أم Neat Bar: تشتري جهازًا أم تبني الغرفة؟",
    description:
      "أجهزة Neat تشغّل Zoom Rooms أو Teams Rooms أو Google Meet بترخيص تلك المنصة. وCroom برنامج مجاني لـ Raspberry Pi. مقارنة صريحة.",
    intro:
      "Neat يصنع أجهزة لغرف الاجتماعات، مثل Neat Bar، معتمدة لـ Zoom وMicrosoft Teams وGoogle Meet. وCroom برنامج مجاني مفتوح المصدر يبني غرفة من جهاز Raspberry Pi وكاميرا USB تختارها أنت. الأول جهاز جاهز؛ والثاني مشروع تديره بنفسك.",
    verdict:
      "جهاز Neat هو الطريق الأبسط إذا أردت منتجًا جاهزًا بضمان يشغّل برنامج الغرف الخاص بمنصتك، ومن ذلك Microsoft Teams. وCroom بلا رسوم ترخيص ويتيح لك اختيار كل قطعة، لكنك أنت من يجمعه ويصونه، وهو لا ينضم إلا إلى Zoom وGoogle Meet، وإلى Jitsi Meet على خادم تحدّده (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية)، وإلى Teams عبر خدمة تُعدّها أنت (مختبَر على بديل فقط). وCroom مشروع حديث العهد بلا دعم من مورِّد، فهو يناسب الفرق التي تحب التجريب والتعديل بنفسها، لا الفرق التي تريد أن تنسى وجود الغرفة.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "أجهزة: أشرطة فيديو وألواح ووحدات تحكم لمسية تشغّل برنامج الغرف الخاص بمنصة اجتماعات.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "شراء أجهزة، يُضاف إليه ترخيص المنصة: ترخيص Zoom Rooms، أو Teams Rooms Basic أو Pro، أو ترخيص Google Meet hardware. وNeat Open لا يحتاج إلى اشتراك مدفوع.",
      },
      {
        criterion: "الأجهزة",
        croom: "قطع تختارها أنت: جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات، وأي شاشة HDMI.",
        other: "أجهزة Neat نفسها. ويوصف Neat Bar بأنه جهاز لغرف الاجتماعات للمساحات الصغيرة إلى المتوسطة.",
      },
      {
        criterion: "منصات الاجتماعات",
        croom: "Zoom وGoogle Meet، وJitsi Meet على خادم تحدّده (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية)، وMicrosoft Teams عبر Azure Communication Services الذي تُعدّه بنفسك (اختُبر على بديل فقط).",
        other: "معتمدة لـ Google Meet وMicrosoft Teams وZoom، إضافةً إلى Neat Open للاستخدام دون منصة فيديو واحدة بعينها.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Microsoft Teams",
        croom: "ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف. اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "صفحة Neat Bar تذكر Microsoft Teams Rooms على Android منصةً أصلية.",
        edge: "other",
      },
      {
        criterion: "استخدام حاسوبك المحمول",
        croom: "Laptop mode، عبر مبدّل USB ومرحّل (relay) على جهاز الغرفة. وهو يحجز الغرفة في تقويمها طوال تلك المدة.",
        other: "وضع BYOD عبر USB، وNeat Open الذي يتيح لشخص أن يدير الاجتماع من حاسوب محمول بكاميرا الجهاز وصوته.",
      },
      {
        criterion: "وحدة التحكم على الطاولة وشاشة الباب",
        croom: "شاشة طاولة ولافتة باب يقدّمهما جهاز الغرفة، على جهاز Pi ثانٍ أو جهاز لوحي أو شاشة جدارية.",
        other: "Neat Pad، وهو وحدة تحكم لمسية مخصَّصة تعمل أيضًا شاشةً لعرض توفر الغرفة.",
      },
      {
        criterion: "الإدارة والوصول",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "Neat Pulse، وهي خدمة إدارة سحابية: تحديثات تلقائية وتحكم عن بعد وسجلات تدقيق في خطة Starter المجانية؛ وتسجيل دخول موحَّد (SSO) ووصول عبر API في الخطط المدفوعة.",
        edge: "other",
      },
      {
        criterion: "الضمان والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "ضمان لسنة واحدة مذكور مع الشراء في صفحة Neat Bar. وخطط Neat Pulse المدفوعة تضيف دعمًا ذا أولوية، وفي خطة Pro ضمانًا ممتدًا واستبدالًا مسبقًا للأجهزة.",
        edge: "other",
      },
      {
        criterion: "الحسابات والخوادم",
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا.",
        other: "يُعَدّ Neat Open عبر Neat Pulse. وأجهزة Zoom وTeams وGoogle Meet تستخدم ترخيص تلك المنصة وأدوات الإدارة فيها.",
      },
    ],
    chooseOther: [
      "تريد جهازًا جاهزًا بضمان لا مجموعة قطع.",
      "مؤسستك تجتمع على Microsoft Teams وتريد جهاز Teams Rooms.",
      "تريد برنامج الغرف المعتمد الخاص بمنصتك، مع أدوات الإدارة فيه.",
      "تريد إدارة سحابية بسجلات تدقيق، وتسجيل دخول موحَّدًا في خطة مدفوعة.",
      "لا أحد في الفريق عنده وقت لتجميع نظام غرفة وتثبيته وصيانته.",
    ],
    chooseCroom: [
      "تريد أن تختار قطعك وتعيد استخدام ما عندك: جهاز Raspberry Pi، وكاميرا USB وسماعة مؤتمرات، والتلفاز المعلَّق أصلًا على الجدار.",
      "لا تريد ترخيص غرفة من أي منصة ولا حسابًا لدى مورِّد من أجل نظام الغرفة.",
      "مؤسستك تعمل على Google Workspace وتجتمع على Google Meet أو على حسابك أنت في Zoom.",
      "تريد برنامجًا مفتوح المصدر تستطيع قراءته وتغييره.",
      "غرفك على شبكة تثق بها، وتقبل مشروعًا حديث العهد بلا دعم من مورِّد.",
    ],
    faq: [
      {
        q: "هل يحتاج Neat Bar إلى اشتراك؟",
        a: "تقول صفحات Neat إن أجهزته تتطلب ترخيصًا من منصة الاجتماعات، يُشترى على حدة من Zoom أو Microsoft، أو ترخيص Google Meet hardware لـ Google Meet. وخطة Neat Pulse Starter مجانية، ويقول Neat إن Neat Open لا يحتاج إلى اشتراك مدفوع.",
      },
      {
        q: "هل Croom معتمد لـ Zoom أو Google Meet؟",
        a: "لا. Croom مشروع مستقل مفتوح المصدر. ينضم إلى Zoom عبر Meeting SDK من Zoom، وإلى Google Meet بصفته مستخدم Google Workspace مسجّل الدخول، دون أي اعتماد من أي من الشركتين.",
      },
      {
        q: "كيف يُثبَّت Croom؟",
        a: "من نافذة أوامر (terminal) على حاسوب الغرفة: أمر واحد، ثم إعادة تشغيل. بعدها يعرض التلفاز عنوان صفحة الغرفة، ويُنجز الباقي من هاتف أو من شاشة الطاولة، خلف رمز PIN. وإذا كانت نافذة الأوامر شيئًا غير مألوف لك، فالجهاز الجاهز هو الطريق الأفضل.",
      },
      {
        q: "هل يستطيع Croom الانضمام إلى اجتماعات Microsoft Teams مثل جهاز Neat يشغّل Teams Rooms؟",
        a: "فقط عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها: فتنضم الغرفة حينئذ بصفتها مشاركًا خارجيًا، حين تسمح مؤسسة الاجتماع بدخول الضيوف. وهذا مختبَر على بديل يحاكيها ولم يُجرَّب قط في اجتماع Teams حقيقي. وإلا فلهذه المكالمات يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
      },
    ],
    sources: [
      { label: "Neat: الصفحة الرئيسية ومجموعة الأجهزة", url: "https://neat.no/" },
      { label: "صفحة منتج Neat Bar", url: "https://neat.no/bar/" },
      { label: "خطط Neat Pulse", url: "https://neat.no/pulse/" },
      {
        label: "دليل التراخيص من Neat للمنصات المخصَّصة",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat لـ Google Meet", url: "https://neat.no/google-meet/" },
      { label: "دعم Neat: نظرة عامة على Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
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
    title: "Croom أم Logitech Rally Bar: هل تشتري شريط فيديو أم تبني الغرفة على Raspberry Pi؟",
    metaTitle: "Croom أم Logitech Rally Bar: شريط فيديو أم Raspberry Pi؟",
    description:
      "أشرطة الفيديو Logitech Rally Bar معتمدة لـ Microsoft Teams وZoom وGoogle Meet. وCroom برنامج مجاني لـ Raspberry Pi ينضم إلى Zoom وMeet.",
    intro:
      "عائلة Rally Bar من Logitech مجموعة من أشرطة الفيديو المتكاملة (all-in-one): Rally Bar Huddle للغرف المصغّرة (huddle rooms) والغرف الصغيرة، وRally Bar وRally Bar 2 للغرف المتوسطة إلى الكبيرة. ويسمّي Logitech نظام CollabOS نظام التشغيل الموحِّد لأجهزته. وCroom برنامج مجاني مفتوح المصدر يبني غرفة من جهاز Raspberry Pi وكاميرا USB وسماعة مؤتمرات تختارهما أنت.",
    verdict:
      "جهاز Rally Bar هو الطريق الأبسط إذا أردت جهازًا جاهزًا واحدًا، فيه الكاميرا والميكروفونات والسماعات، معتمدًا لـ Microsoft Teams وZoom وGoogle Meet، ومعه ضمان لسنتين وإدارة سحابية. وCroom بلا رسوم ترخيص ويعمل على قطع تختارها أنت، لكنك أنت من يثبّته ويصونه، وهو لا ينضم إلا إلى Zoom وGoogle Meet، وإلى Jitsi Meet على خادم تحدّده (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية)، وإلى Teams عبر خدمة تُعدّها أنت (مختبَر على بديل فقط). وCroom مشروع حديث العهد بلا دعم من مورِّد، فهو يناسب الفرق التي تحب التجريب والتعديل بنفسها، لا الفرق التي تريد أن تنسى وجود الغرفة.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "أجهزة: أشرطة فيديو متكاملة (all-in-one) فيها كاميرا وميكروفونات وسماعات. ويسمّي Logitech نظام CollabOS نظام التشغيل الموحِّد لأجهزته.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "شراء أجهزة. ويقول Logitech إن ترخيص منصة مطلوب حين يُعَدّ Rally Bar Huddle مع Microsoft Teams Rooms أو Zoom Rooms أو Google Meet، وإنه لا يلزم ترخيص في وضع BYOD.",
      },
      {
        criterion: "الأجهزة",
        croom: "جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات. مبني على Logitech MeetUp.",
        other: "أشرطة Logitech نفسها: Rally Bar Huddle للغرف المصغّرة (huddle rooms) والغرف الصغيرة، وRally Bar وRally Bar 2 للغرف المتوسطة إلى الكبيرة.",
      },
      {
        criterion: "منصات الاجتماعات",
        croom: "Zoom وGoogle Meet، وJitsi Meet على خادم تحدّده (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية)، وMicrosoft Teams عبر Azure Communication Services الذي تُعدّه بنفسك (اختُبر على بديل فقط).",
        other: "تقول صفحة Rally Bar 2 إنه معتمد للاستخدام مع Microsoft Teams وZoom وGoogle Meet.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Microsoft Teams",
        croom: "ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف. اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "صفحة Rally Bar 2 تذكر Microsoft Teams Rooms بين منصاته. ويُعَدّ الشريط نظام غرفة قائمًا على حاسوب PC أو قائمًا على Android.",
        edge: "other",
      },
      {
        criterion: "استخدام حاسوبك المحمول",
        croom: "Laptop mode، عبر مبدّل USB ومرحّل (relay) على جهاز الغرفة. وهو يحجز الغرفة في تقويمها طوال تلك المدة.",
        other: "وضع BYOD على Rally Bar 2. وRally Bar Huddle يتصل بحاسوب PC للغرفة أو بحاسوب محمول فيكون كاميرته وميكروفونه وسماعته.",
      },
      {
        criterion: "وحدة التحكم على الطاولة وشاشة الباب",
        croom: "شاشة طاولة ولافتة باب يقدّمهما جهاز الغرفة، على جهاز Pi ثانٍ أو جهاز لوحي أو شاشة جدارية.",
        other: "Tap IP، وهو وحدة تحكم لمسية، وTap Scheduler، وهو لوحة جدولة بأضواء LED ملوّنة تُظهر توفر الغرفة من بعيد.",
      },
      {
        criterion: "الإدارة والوصول",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "Logitech Sync، وهي منصة سحابية. المراقبة والإعدادات والتحديثات ضمن الخطة المشمولة مع الشراء؛ أما الوصول عن بعد إلى شاشة الجهاز والتنبيهات بالبريد الإلكتروني فتحتاج إلى خطة خدمة مدفوعة.",
        edge: "other",
      },
      {
        criterion: "الضمان والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "ضمان قياسي لسنتين ودعم من مكتب المساعدة في ساعات العمل. وخطة الخدمة Select، المدفوعة لكل غرفة ولكل سنة، تضيف دعمًا على مدار الساعة طوال أيام الأسبوع واستبدالًا في يوم العمل التالي حيثما أمكن.",
        edge: "other",
      },
      {
        criterion: "الحسابات والخوادم",
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا.",
        other: "تُدار الأجهزة من Logitech Sync، وهي منصة سحابية. ويقول Logitech إن Rally Bar Huddle المُعَدّ مع Teams Rooms أو Zoom Rooms أو Google Meet يحتاج أيضًا إلى ترخيص تلك المنصة.",
      },
    ],
    chooseOther: [
      "تريد جهازًا جاهزًا واحدًا فيه الكاميرا والميكروفونات والسماعات، لا مجموعة قطع.",
      "مؤسستك تجتمع على Microsoft Teams وتريد جهاز Teams Rooms.",
      "تريد برنامج الغرف المعتمد الخاص بمنصتك، على أجهزة بضمان لسنتين.",
      "تريد إدارة سحابية، وخطة خدمة مدفوعة فيها دعم على مدار الساعة.",
      "سياسة الأمان عندك لا تسمح بأدوات تحكم في الغرفة تُقدَّم بلا تسجيل دخول، أو تشترط شهادات من هيئة شهادات تديرها مؤسستك.",
    ],
    chooseCroom: [
      "عندك أصلًا كاميرا USB وسماعة مؤتمرات، مثل Logitech MeetUp، وتريد أن تضع خلفها جهاز Raspberry Pi.",
      "لا تريد ترخيص غرفة من أي منصة ولا حسابًا لدى مورِّد من أجل نظام الغرفة.",
      "مؤسستك تعمل على Google Workspace وتجتمع على Google Meet أو على حسابك أنت في Zoom.",
      "تريد برنامجًا مفتوح المصدر تستطيع قراءته وتغييره.",
      "غرفك على شبكة تثق بها، وتقبل مشروعًا حديث العهد بلا دعم من مورِّد.",
    ],
    faq: [
      {
        q: "هل يحتاج Logitech Rally Bar إلى ترخيص؟",
        a: "تقول صفحة Rally Bar Huddle من Logitech إن ترخيص منصة مطلوب حين يُعَدّ الشريط مع خدمة مؤتمرات فيديو من طرف ثالث، مثل Microsoft Teams Rooms أو Zoom Rooms أو Google Meet، وإنه لا يلزم ترخيص إضافي في وضع BYOD. والخطة الأساسية من Logitech Sync مشمولة مع الشراء.",
      },
      {
        q: "هل يستطيع Croom استخدام كاميرا من Logitech؟",
        a: "نعم، عبر USB. Croom مبني على Logitech MeetUp، وأي كاميرا USB وسماعة مؤتمرات تنضمان إلى الاجتماعات. وCroom لا يعمل على Rally Bar: بل يعمل على جهاز Raspberry Pi أو حاسوب PC بجانب الكاميرا. واستخدام Rally Bar ككاميرا USB لم يُجرَّب مع Croom.",
      },
      {
        q: "ما هو CollabOS؟",
        a: "يسمّي Logitech نظام CollabOS نظام التشغيل الموحِّد لأجهزته. وتقول صفحته إن CollabOS يوحّد الفيديو والصوت ولوحات اللمس والمستشعرات، وتسمّي التأطير وكبت الضجيج فيه RightSight 2 وRightSound 2. وليس في Croom ما يعادل ذلك: الكاميرا تُؤطَّر بأوضاع محفوظة من شاشة الطاولة، وتأطيره التلقائي لم يُختبر إلا على بدائل تحاكي الأصل.",
      },
      {
        q: "هل يستطيع Croom الانضمام إلى اجتماعات Microsoft Teams مثل Rally Bar يشغّل Teams Rooms؟",
        a: "فقط عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها: فتنضم الغرفة حينئذ بصفتها مشاركًا خارجيًا، حين تسمح مؤسسة الاجتماع بدخول الضيوف. وهذا مختبَر على بديل يحاكيها ولم يُجرَّب قط في اجتماع Teams حقيقي. وإلا فلهذه المكالمات يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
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
    title: "Croom أم Poly Studio X: هل غرفة Raspberry Pi بديل معقول لأشرطة الفيديو من HP؟",
    metaTitle: "Croom أم Poly Studio X: مقارنة مع غرفة مفتوحة المصدر",
    description:
      "أشرطة الفيديو HP Poly Studio X فيها تطبيقات Teams وZoom وGoogle Meet مدمجة، بترخيص من مزوّد الخدمة نفسه. وCroom مجاني وينضم إلى Zoom وMeet.",
    intro:
      "Poly Studio X عائلة أشرطة الفيديو المتكاملة (all-in-one) من HP: Studio X32 للغرف الصغيرة، وX52 للغرف المتوسطة، وX72 للغرف الكبيرة، وفي كل منها كاميرا وميكروفونات وسماعات وتطبيقات فيديو مدمجة. وCroom برنامج مجاني مفتوح المصدر يبني غرفة من جهاز Raspberry Pi وكاميرا USB وسماعة مؤتمرات تختارهما أنت.",
    verdict:
      "شريط Poly Studio X هو الخيار الأفضل إذا أردت جهازًا جاهزًا معتمدًا لـ Microsoft Teams وZoom وGoogle Meet، مع إدارة سحابية وخطط دعم من مورِّد تقف خلفه. وCroom بلا رسوم ترخيص ويعمل على قطع تختارها أنت، لكنك أنت من يثبّته ويصونه، وهو لا ينضم إلا إلى Zoom وGoogle Meet، وإلى Jitsi Meet على خادم تحدّده (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية)، وإلى Teams عبر خدمة تُعدّها أنت (مختبَر على بديل فقط). وCroom مشروع حديث العهد بلا دعم من مورِّد، واجتماعات Zoom التي تستضيفها حسابات أخرى تحتاج أولًا إلى تطبيق Meeting SDK خاص بك يوافق عليه Zoom.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "أجهزة: أشرطة فيديو متكاملة (all-in-one) من HP، تحت اسم Poly، فيها كاميرا وميكروفونات وسماعات وتطبيقات فيديو مدمجة.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "شراء أجهزة. ويقول دليل HP إن وضع مزوّد خدمة مثل Teams Rooms أو Zoom Rooms أو Google Meet يحتاج إلى حساب وترخيص وفق متطلبات ذلك المزوّد.",
      },
      {
        criterion: "الأجهزة",
        croom: "جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات، وأي شاشة HDMI.",
        other: "أشرطة HP نفسها: Studio X32 للغرف المصغّرة (huddle rooms) أو الغرف الصغيرة، وX52 للغرف المتوسطة، وX72 للغرف الكبيرة، مع وحدة تحكم لمسية TC8 أو TC10.",
      },
      {
        criterion: "منصات الاجتماعات",
        croom: "Zoom وGoogle Meet، وJitsi Meet على خادم تحدّده (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية)، وMicrosoft Teams عبر Azure Communication Services الذي تُعدّه بنفسك (اختُبر على بديل فقط).",
        other: "صفحة كل شريط تذكره معتمدًا لـ Microsoft Teams وZoom وGoogle Meet. ودليل HP يسمّي أيضًا Dialpad وGoToRoom وRingCentral Rooms وTencent، وليست كلها على كل نظام.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Microsoft Teams",
        croom: "ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف. اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "Microsoft Teams Rooms أحد أوضاع مزوّدي الخدمة في دليل HP.",
        edge: "other",
      },
      {
        criterion: "مكالمات SIP وH.323",
        croom: "غير مدعومة.",
        other: "Poly Video Mode، وهو الوضع الافتراضي، يقدّم مؤتمرات فيديو قائمة على المعايير عبر SIP وH.323.",
        edge: "other",
      },
      {
        criterion: "استخدام حاسوبك المحمول",
        croom: "Laptop mode، عبر مبدّل USB ومرحّل (relay) على جهاز الغرفة. وهو يحجز الغرفة في تقويمها طوال تلك المدة.",
        other: "Poly Device Mode: حاسوب محمول موصول عبر USB يستخدم الشريط كاميرا وميكروفونًا وسماعة خارجية له.",
      },
      {
        criterion: "وحدة التحكم على الطاولة وشاشة الباب",
        croom: "شاشة طاولة ولافتة باب يقدّمهما جهاز الغرفة، على جهاز Pi ثانٍ أو جهاز لوحي أو شاشة جدارية.",
        other: "وحدة التحكم اللمسية TC10. إذا اقترنت بنظام فيديو تحكّمت في الغرفة؛ وإذا عملت وحدها خارج غرفة شغّلت Zoom Rooms Scheduler أو لوحة Microsoft Teams.",
      },
      {
        criterion: "الإدارة والوصول",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "HP Poly Lens، وهي خدمة سحابية: جرد ومراقبة وتشخيص للأعطال وتحديثات برامج لأجهزة HP Poly من مكان واحد، مع تسجيل دخول موحَّد (SSO).",
        edge: "other",
      },
      {
        criterion: "الضمان والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "يبيع HP دعم HP Poly+، وفيه دعم فني على مدار الساعة طوال أيام الأسبوع (24x7) واستبدال مسبق للأجهزة. والصفحات التي قرأناها لا تذكر مدة للضمان.",
        edge: "other",
      },
      {
        criterion: "الحسابات والخوادم",
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا.",
        other: "تُسجَّل الأنظمة في HP Poly Lens في السحابة. ولـ Google Meet، ينصّ دليل HP على تسجيل النظام في بوابة المشرف في Google Workspace.",
      },
    ],
    chooseOther: [
      "تريد شريط فيديو جاهزًا بحجم يناسب الغرفة، لا مجموعة قطع.",
      "مؤسستك تجتمع على Microsoft Teams، أو على الغرفة أن تجري مكالمات SIP أو H.323.",
      "تريد برنامج الغرف المعتمد الخاص بمنصتك، مع أدوات الإدارة فيه.",
      "تريد إدارة سحابية لكل جهاز، وخطة دعم من مورِّد فيها استبدال الأجهزة.",
      "لا أحد في الفريق عنده وقت لتجميع نظام غرفة وتثبيته وصيانته.",
    ],
    chooseCroom: [
      "عندك غرفة صغيرة، ويكفيك جهاز Raspberry Pi مع كاميرا USB وسماعة مؤتمرات.",
      "مؤسستك تعمل على Google Workspace وتجتمع على Google Meet أو على حسابك أنت في Zoom.",
      "لا تريد ترخيص غرفة من أي منصة ولا حسابًا لدى مورِّد من أجل نظام الغرفة.",
      "تريد برنامجًا مفتوح المصدر تستطيع قراءته وتغييره، وأنت مستعد لصيانته بنفسك.",
    ],
    faq: [
      {
        q: "هل يحتاج Poly Studio X إلى ترخيص؟",
        a: "يقول دليل Poly Partner Mode من HP إنه لاستخدام النظام في وضع مزوّد خدمة من طرف ثالث، مثل Teams Rooms أو Zoom Rooms أو Google Meet، يجب أن يكون عندك حساب وترخيص وفق متطلبات ذلك المزوّد. ولـ Google Meet يقول إنك تحتاج إلى حساب Google Workspace فيه تراخيص Google Meet. وافتراضيًا يكون النظام مضبوطًا على Poly Video Mode.",
      },
      {
        q: "هل يستطيع Poly Studio X الانضمام إلى Zoom وTeams وGoogle Meet؟",
        a: "صفحة كل Studio X تذكر الشريط معتمدًا لـ Microsoft Teams وZoom وGoogle Meet، وصفحة Studio X32 تقول إن تطبيقات الفيديو السحابية مدمجة، بلا حاجة إلى حاسوب PC أو بوابة (gateway) منفصلة. ويصف دليل HP اختيار مزوّد خدمة واحد عند الإعداد وتغييره لاحقًا في واجهة الويب الخاصة بالنظام، وبعد ذلك يعيد النظام تشغيل نفسه.",
      },
      {
        q: "هل Croom معتمد لـ Zoom أو Google Meet؟",
        a: "لا. Croom مشروع مستقل مفتوح المصدر. ينضم إلى Zoom عبر Meeting SDK من Zoom، وإلى Google Meet بصفته مستخدم Google Workspace مسجّل الدخول، دون أي اعتماد من أي من الشركتين.",
      },
      {
        q: "هل يستطيع Croom إجراء مكالمات SIP أو H.323؟",
        a: "لا. Croom لا ينضم إلا إلى اجتماعات Zoom وGoogle Meet، وإلى Jitsi Meet على خادم تحدّده (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية)، وإلى Microsoft Teams عبر Azure Communication Services الذي تُعدّه بنفسك (اختُبر على بديل فقط). ولأي مكالمة أخرى، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة، في الغرف المجهّزة بمبدّل USB الخاص به.",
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
    title: "Croom أم Yealink MeetingBar: شريط معتمد لـ Teams أو Zoom، أم غرفة مفتوحة المصدر تبنيها بنفسك؟",
    metaTitle: "Croom أم Yealink MeetingBar: مقارنة منصفة",
    description:
      "أشرطة الفيديو Yealink MeetingBar معتمدة لـ Microsoft Teams وZoom وتعمل بنظام Android. وCroom برنامج مجاني لـ Raspberry Pi: Zoom وGoogle Meet.",
    intro:
      "MeetingBar من Yealink عائلة أشرطة فيديو متكاملة (all-in-one) مبنية على Android: MeetingBar A40 للغرف الصغيرة وA50 للغرف المتوسطة إلى الكبيرة، ويُباعان بوصفهما أجهزة Microsoft Teams Rooms على Android، ويُباع A40 أيضًا بوصفه جهاز Zoom Rooms مخصَّصًا. وCroom برنامج مجاني مفتوح المصدر يبني غرفة من جهاز Raspberry Pi وكاميرا USB وسماعة مؤتمرات تختارهما أنت.",
    verdict:
      "MeetingBar هو الخيار الأفضل إذا كانت مؤسستك تجتمع على Microsoft Teams، أو أرادت جهاز Zoom Rooms جاهزًا ومعتمدًا بضمان على الأجهزة لسنتين. وCroom يناسب فريقًا صغيرًا على Google Workspace يجتمع على Google Meet أو على حسابه هو في Zoom: فصفحات MeetingBar التي قرأناها تسمّي Microsoft Teams وZoom منصتين، ولا تذكر Google Meet. وCroom مشروع حديث العهد بلا دعم من مورِّد، وأنت من يثبّته ويصونه بنفسك.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) تثبّته على جهاز Raspberry Pi أو حاسوب PC خلف التلفاز.",
        other: "أجهزة: أشرطة فيديو متكاملة (all-in-one) مبنية على Android 13، تُباع بوصفها أجهزة Microsoft Teams Rooms على Android أو أجهزة Zoom Rooms مخصَّصة.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "شراء أجهزة. وتقول صفحة الإرشادات من Yealink إن Zoom Rooms وMicrosoft Teams Rooms كليهما يتطلبان تراخيص للمنصة المعنية.",
      },
      {
        criterion: "الأجهزة",
        croom: "جهاز Raspberry Pi 4 (4 GB) أو Pi 5، أو حاسوب PC لم يُتحقق من التثبيت عليه إلا في حاويات. وأي كاميرا USB وسماعة مؤتمرات، وأي شاشة HDMI.",
        other: "أشرطة Yealink نفسها: MeetingBar A40 للغرف الصغيرة وA50 للغرف المتوسطة إلى الكبيرة، مع وحدة التحكم اللمسية CTP25.",
      },
      {
        criterion: "اجتماعات Microsoft Teams",
        croom: "ينضم بصفته مشاركًا خارجيًا عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها، حين تسمح مؤسسة الاجتماع بدخول الضيوف. اختُبر على بديل يحاكيها، ولم يُجرَّب قط في اجتماع Teams حقيقي. ولما عدا ذلك، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "يُباع A40 وA50 بوصفهما أجهزة Microsoft Teams Rooms على Android. ويقول Yealink إن A40 ووحدة التحكم CTP25 الخاصة به معتمدان لـ Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Zoom",
        croom: "الانضمام عبر Meeting SDK من Zoom. الاجتماعات على حسابك أنت في Zoom تعمل. أما الاجتماعات التي يستضيفها حساب آخر فتحتاج إلى تطبيق Meeting SDK خاص بك توافق عليه مراجعة Zoom.",
        other: "يُباع MeetingBar A40 أيضًا بوصفه جهاز Zoom Rooms مخصَّصًا، ويقول Yealink إنه معتمد لـ Zoom.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Google Meet",
        croom: "تنضم الغرفة وهي مسجّلة الدخول بمستخدمها الخاص في Google Workspace، مع كتم الصوت والكاميرا والتسميات التوضيحية والتخطيط والمحادثة وإجراءات المضيف من الطاولة.",
        other: "صفحات MeetingBar التي قرأناها لا تذكر Google Meet. ولتطبيق مؤتمرات آخر، جواب Yealink هو وضع BYOD: حاسوب محمول يشغّل المكالمة والشريط كاميرته وصوته.",
      },
      {
        criterion: "مكالمات SIP وH.323",
        croom: "غير مدعومة.",
        other: "General Mode يجري مكالمات SIP وH.323 ويستقبلها. ويذكره Yealink لأجهزة MeetingBar A10 وA30 وA40 ولسلسلة MeetingBoard.",
        edge: "other",
      },
      {
        criterion: "استخدام حاسوبك المحمول",
        croom: "Laptop mode، عبر مبدّل USB ومرحّل (relay) على جهاز الغرفة. وهو يحجز الغرفة في تقويمها طوال تلك المدة.",
        other: "وضع BYOD السلكي: حاسوب محمول على كابل USB-C يستخدم الشريط كاميرا وميكروفونًا وسماعة له.",
      },
      {
        criterion: "وحدة التحكم على الطاولة وشاشة الباب",
        croom: "شاشة طاولة ولافتة باب يقدّمهما جهاز الغرفة، على جهاز Pi ثانٍ أو جهاز لوحي أو شاشة جدارية.",
        other: "وحدة التحكم اللمسية CTP25، على المكتب أو على الجدار. وفي قائمة منتجات Yealink أيضًا RoomPanel E2، وهي لوحة جدولة لغرف الاجتماعات.",
      },
      {
        criterion: "الإدارة والوصول",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "Yealink Management Cloud Service، أو لوحة الإدارة الخاصة بالمنصة، مثل Teams admin center: تحديثات للبرامج الثابتة (firmware) بالجملة، وإنذارات بالبريد الإلكتروني، ومهام مجدولة.",
        edge: "other",
      },
      {
        criterion: "الضمان والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "ضمان على الأجهزة لسنتين افتراضيًا، بحسب صفحة PrimeCare من Yealink لأنظمة الغرف الخاصة بـ Teams وZoom. وPrimeCare، الذي يعيد بيعه شركاء معتمدون في بعض المناطق، يضيف دعمًا ذا أولوية واستبدالًا في يوم العمل التالي.",
        edge: "other",
      },
      {
        criterion: "الحسابات والخوادم",
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا (الانضمام إلى Jitsi Meet اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية).",
        other: "Yealink Management Cloud Service تعمل على Microsoft Azure. والشريط المُعَدّ لـ Teams Rooms أو Zoom Rooms يُسجَّل دخوله أو يُفعَّل لدى تلك المنصة.",
      },
    ],
    chooseOther: [
      "مؤسستك تجتمع على Microsoft Teams. وCroom لا ينضم إلى اجتماعات Teams إلا بصفته مشاركًا خارجيًا، عبر خدمة تُعدّها أنت، ولم يُجرَّب قط في اجتماع حقيقي.",
      "تريد جهاز Zoom Rooms مخصَّصًا ومعتمدًا، لا غرفة تنضم إلى Zoom عبر تطبيق SDK تقدّم طلبه بنفسك.",
      "تريد جهازًا جاهزًا بضمان على الأجهزة لسنتين، لا مجموعة قطع.",
      "على الغرفة أن تجري مكالمات SIP أو H.323.",
      "سياسة الأمان عندك لا تسمح بأدوات تحكم في الغرفة تُقدَّم بلا تسجيل دخول، أو تشترط شهادات من هيئة شهادات تديرها مؤسستك.",
    ],
    chooseCroom: [
      "مؤسستك تعمل على Google Workspace وتجتمع على Google Meet، وهو ما لا تذكره صفحات MeetingBar التي قرأناها.",
      "لا تريد ترخيص غرفة من أي منصة ولا حسابًا لدى مورِّد من أجل نظام الغرفة.",
      "تريد استخدام جهاز Raspberry Pi وكاميرا USB وسماعة مؤتمرات تملكها أصلًا أو تختارها بحرية.",
      "تريد برنامجًا مفتوح المصدر تستطيع قراءته وتغييره، وأنت مستعد لصيانته بنفسك.",
    ],
    faq: [
      {
        q: "هل يحتاج Yealink MeetingBar إلى ترخيص؟",
        a: "تقول صفحة الإرشادات من Yealink عن توصيل أجهزته إن Zoom Rooms وMicrosoft Teams Rooms كليهما يتطلبان تراخيص محدَّدة للمنصة المعنية: ترخيص Zoom Rooms، أو ترخيص Microsoft Teams Rooms من Microsoft 365 admin center.",
      },
      {
        q: "هل يستطيع MeetingBar الانضمام إلى Google Meet؟",
        a: "صفحات MeetingBar A40 وA50 التي قرأناها تسمّي Microsoft Teams وZoom، ولا تذكر Google Meet. ولتطبيق مؤتمرات من طرف ثالث، تجيب صفحة A50 من Yealink بوضع BYOD: صِل حاسوبًا محمولًا بالشريط، وافتح التطبيق، واختر الشريط جهازًا للصوت والفيديو.",
      },
      {
        q: "هل Croom معتمد لـ Zoom أو Google Meet؟",
        a: "لا. Croom مشروع مستقل مفتوح المصدر. ينضم إلى Zoom عبر Meeting SDK من Zoom، وإلى Google Meet بصفته مستخدم Google Workspace مسجّل الدخول، دون أي اعتماد من أي من الشركتين.",
      },
      {
        q: "هل يستطيع Croom الانضمام إلى اجتماعات Microsoft Teams مثل MeetingBar؟",
        a: "فقط عبر Azure Communication Services، التي تُعدّها مؤسستك وتدفع ثمنها: فتنضم الغرفة حينئذ بصفتها مشاركًا خارجيًا، حين تسمح مؤسسة الاجتماع بدخول الضيوف. وهذا مختبَر على بديل يحاكيها ولم يُجرَّب قط في اجتماع Teams حقيقي. وإلا فلهذه المكالمات يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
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
    title: "Croom أم Joan: شاشة لحجز الغرف، أم نظام غرفة معه لافتة باب؟",
    metaTitle: "Croom أم Joan: شاشة لحجز الغرف أم نظام غرفة؟",
    description:
      "Joan منصة لحجز الغرف بشاشات باب من نوع ePaper واشتراك لكل جهاز. وCroom نظام غرفة مجاني، ولافتة الباب فيه تحجز في Google Calendar.",
    intro:
      "Joan منصة لأماكن العمل لحجز الغرف والمكاتب ومواقف السيارات والأصول، ولها شاشات ePaper خاصة بها لأبواب غرف الاجتماعات. وصفحاتها تصف الحجز والشاشات، لا كاميرا ولا طريقة للانضمام إلى مكالمة فيديو. وCroom برنامج مجاني مفتوح المصدر يشغّل الاجتماع على تلفاز الغرفة ويقدّم أيضًا لافتة باب. ولذلك تقارن هذه الصفحة جزءًا واحدًا من Croom، هو لافتة الباب والحجز فيه، بما صُنع Joan من أجله.",
    verdict:
      "في الحجز وحده، يفعل Joan أكثر بكثير من Croom. فهو يتزامن مع Google Workspace وMicrosoft 365 وExchange، ويحرّر الغرف التي لم يسجّل أحد حضوره فيها، ويعرض تحليلات الاستخدام، وشاشات ePaper الخاصة به تعمل ببطارية بلا كابل. أما لافتة الباب في Croom فصفحة واحدة يقدّمها حاسوب الغرفة. وهي تحجز في تقويم Google، أو في صندوق بريد غرفة في Microsoft 365 لم يُجرَّب بعد مع مستأجر (tenant) حقيقي، على شاشة تحضرها أنت وتمدّها بالكهرباء، وهي مفتوحة على الشبكة المحلية بلا تسجيل دخول. وCroom خيار معقول حين تريد نظام الفيديو في الغرفة ولافتة بابها من مشروع مجاني واحد تستضيفه بنفسك، وتقبل مشروعًا حديث العهد بلا دعم من مورِّد.",
    table: [
      {
        criterion: "ما هو",
        croom: "برنامج مفتوح المصدر (Apache License 2.0) لحاسوب الغرفة خلف التلفاز. ينضم إلى الاجتماع ويقدّم شاشة طاولة ولافتة باب.",
        other: "منصة سحابية لحجز الغرف والمكاتب ومواقف السيارات والأصول، مع إدارة الزوار واللافتات الرقمية، وشاشات الباب ePaper الخاصة بـ Joan.",
      },
      {
        criterion: "الترخيص والرسوم",
        croom: "لا ترخيص، ولا حساب Croom، ولا رسوم.",
        other: "اشتراك. خطة واحدة تشمل المستخدمين وتراخيص الأجهزة، وكل شاشة موصولة بـ Joan تحتاج إلى ترخيص جهاز. والأجهزة تُشترى على حدة. ويقدّم Joan فترة تجريبية مجانية مدتها 30 يومًا.",
        edge: "croom",
      },
      {
        criterion: "أجهزة شاشة الباب",
        croom: "أي شاشة صغيرة فيها متصفح، موصولة بالكهرباء والشبكة. وعلى الشاشة الجدارية SMT1019، يضيء تطبيقٌ حافة الشاشة أيضًا بلون الحالة.",
        other: "شاشات ePaper من Joan. Joan 6 Pro لاسلكي، ببطارية يقول Joan إنها تدوم حتى 6 أشهر بشحنة واحدة، وله حامل PoE اختياري. ويعمل Joan أيضًا على الأجهزة اللوحية وشاشات LCD.",
        edge: "other",
      },
      {
        criterion: "اجتماعات الفيديو",
        croom: "تنضم الغرفة إلى Zoom وGoogle Meet على تلفازها، وأدوات التحكم على شاشة الطاولة. وتنضم أيضًا إلى Jitsi Meet على خادم تحدّده (وهذا الانضمام اختُبر على بديل يحاكي الخادم وعلى خادم مستضاف ذاتيًا في حاويات، ولم يُجرَّب بعد في غرفة حقيقية).",
        other: "ليس هذا ما صُنع Joan له. الصفحات التي قرأناها لا تصف كاميرا ولا ميكروفونًا ولا طريقة للانضمام إلى مكالمة من جهاز Joan.",
        edge: "croom",
      },
      {
        criterion: "التقويم",
        croom: "Google Calendar أو صندوق بريد غرفة في Microsoft 365، مع الحجز من شاشات الغرفة. ومسار Microsoft 365 لم يُختبر إلا على بديل يحاكي الخدمة.",
        other: "Google Workspace وMicrosoft 365 وExchange وiCal.",
        edge: "other",
      },
      {
        criterion: "الحجز عند الباب",
        croom: "Use now وBook على لافتة الباب، من 15 دقيقة إلى 4 ساعات، اليوم أو في أحد الأيام الستة التالية. ويحتاج ذلك إلى تقويم يُسمح للغرفة بالكتابة فيه: Google Calendar، أو صندوق بريد غرفة في Microsoft 365 (لم يُختبر إلا على بديل يحاكي الخدمة).",
        other: "حجز مباشر على الشاشة عند الباب لمدة 15 أو 30 أو 45 أو 60 دقيقة، بلا تطبيق وبلا تسجيل دخول.",
      },
      {
        criterion: "تسجيل الحضور وتحرير الغرف غير المستخدمة",
        croom: "تحرير حجز لم يحضره أحد موجود، بكاميرا تعدّ الأشخاص في الغرفة. وهو متوقف افتراضيًا ولم يُختبر إلا على بدائل تحاكي الأصل.",
        other: "تسجيل الحضور (check-in) عند الباب، وتحرير الغرف تلقائيًا حين لا يسجّل أحد حضوره خلال المهلة التي تحدّدها.",
        edge: "other",
      },
      {
        criterion: "طرق أخرى للحجز",
        croom: "Google Calendar نفسه، وشاشة الطاولة في الغرفة.",
        other: "تطبيق للهاتف، وبوابة الويب MyJoan، وOutlook أو Google Calendar، وروبوت (bot) لـ Microsoft Teams وSlack.",
        edge: "other",
      },
      {
        criterion: "تحليلات الاستخدام",
        croom: "لا تحليلات للحجز. لوحة التحكم التي تستضيفها تعرض حالة كل غرفة واجتماعاتها، وعدد الأشخاص الذين عدّتهم الكاميرا حيث يكون ذلك مفعّلًا.",
        other: "معدلات الإشغال، وذروة الطلب، واتجاهات التغيّب عن الحجوزات، بحسب الغرفة أو الطابق أو المبنى.",
        edge: "other",
      },
      {
        criterion: "الإدارة والوصول",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية، بلا تسجيل دخول؛ ولا يقف خلف رمز PIN إلا Settings. وهي تُجيب عبر HTTP غير المشفّر، وعبر HTTPS بهيئة الشهادات الخاصة بالغرفة، ويجب أن تُضبط كل شاشة لتثق بهذه الهيئة.",
        other: "بوابة الويب MyJoan، مع تسجيل دخول موحَّد (SSO) عبر Google أو Microsoft 365 ووصول بحسب الأدوار. والأجهزة والخوادم تتخاطب عبر TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "أين توجد البيانات",
        croom: "على حاسوب الغرفة. لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub، وبخادم Jitsi Meet إذا حدّدت واحدًا.",
        other: "في سحابة Joan، المستضافة في مراكز بيانات في الاتحاد الأوروبي على Google Cloud. ويخزّن Joan أحداث تقويم الغرف للأشهر الثلاثة القادمة، مع أسماء المنظّمين والحاضرين وعناوين بريدهم الإلكتروني.",
      },
      {
        criterion: "الاعتماد والدعم",
        croom: "لا شيء. مشروع مجتمعي حديث العهد، بلا دعم من مورِّد، وبلا اعتماد، وبلا ضمان. والمشروع نفسه لم يتحقق منه بعد على أجهزة حقيقية.",
        other: "منتج تجاري من Visionect، الحاصلة على شهادة ISO/IEC 27001:2022. وصفحة Joan 6 Pro تذكر ضمانًا محدودًا لسنة واحدة.",
        edge: "other",
      },
    ],
    chooseOther: [
      "لا تحتاج إلا إلى حجز الغرف وشاشات الباب. والغرف فيها نظام فيديو أصلًا، أو لا تحتاج إلى واحد.",
      "تقاويم غرفك في Microsoft 365 أو Exchange. وCroom يقرأ صندوق بريد غرفة في Microsoft 365 ويحجز فيه، لكنه لم يُجرَّب بعد مع صندوق حقيقي.",
      "تريد شاشات تعمل شهورًا ببطارية، بلا كابل إلى الباب.",
      "تريد تسجيل الحضور، وتحرير الغرف غير المستخدمة تلقائيًا، وتحليلات الاستخدام لغرف كثيرة.",
      "تريد أيضًا حجز المكاتب أو إدارة الزوار أو اللافتات الرقمية من المنتج نفسه.",
      "سياسة الأمان عندك لا تسمح بصفحات تُقدَّم بلا تسجيل دخول، أو تشترط شهادات من هيئة شهادات تديرها مؤسستك.",
    ],
    chooseCroom: [
      "تريد نظام الفيديو في الغرفة ولافتة بابها من مشروع واحد، بلا اشتراك لأي منهما.",
      "غرفك تُحجز في Google Calendar، والحجز عند الباب وعلى الطاولة هو كل ما تحتاج إليه.",
      "تريد أن تبقى الحجوزات بين حاسوب الغرفة وGoogle، بلا خدمة سحابية أخرى بينهما.",
      "عندك جهاز لوحي أو شاشة جدارية تضعها عند الباب، مع الكهرباء والشبكة.",
      "غرفك على شبكة تثق بها، وتقبل مشروعًا حديث العهد بلا دعم من مورِّد.",
    ],
    faq: [
      {
        q: "هل ينضم Joan إلى اجتماعات الفيديو؟",
        a: "صفحات Joan تصف منصة لحجز الغرف والمكاتب ومواقف السيارات والأصول، مع إدارة الزوار واللافتات الرقمية. والصفحات التي قرأناها لا تصف كاميرا ولا ميكروفونًا ولا طريقة للانضمام إلى مكالمة من جهاز Joan. وتكامله مع Zoom موصوف بأنه يعرض أحداث تقويم Zoom Room على أجهزة Joan.",
      },
      {
        q: "هل تحتاج شاشة Joan إلى اشتراك؟",
        a: "نعم، بحسب صفحات Joan. تقول صفحة Joan 6 Pro إن الجهاز يحتاج إلى اشتراك، مع ترخيص جهاز Joan واحد لكل شاشة أو لوحة. وتقول صفحة الأسعار إن الشاشة نفسها تُشترى على حدة، وإن من يحجزون الغرف عبر Outlook أو Google Calendar لا يُحتسبون مستخدمين في الفاتورة.",
      },
      {
        q: "هل يمكن استخدام لافتة الباب في Croom بدون بقية Croom؟",
        a: "لا. لافتة الباب صفحة يقدّمها حاسوب الغرفة، على عنوانه المنتهي بـ /sign، وهي تعرض تلك الغرفة وحدها. لا توجد نسخة مستضافة ولا خدمة حجز مركزية: كل غرفة تقدّم لافتتها هي.",
      },
      {
        q: "هل يستطيع Croom حجز غرفة في تقويم Microsoft 365؟",
        a: "نعم، حين يُسمح للغرفة بالكتابة في صندوق بريد الغرفة؛ ومع صلاحية القراءة وحدها تقول لافتة الباب Book this room in Outlook في موضع الأزرار. وقراءة تقويم Microsoft 365 والحجز فيه لم يُختبرا إلا على بديل يحاكي الخدمة، لا على مستأجر (tenant) حقيقي بعد.",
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
