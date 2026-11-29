import type { Comparison } from "./types";

// Arabic comparison pages (ar, Modern Standard Arabic), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Comparative advertising: the Arabic says what the English says about each vendor,
// no more and no less. Same rows, same advantages, same sources, same date of checking.
// The product's own button names (Join now, Laptop mode, Settings…) and the vendors'
// product and feature names stay in English.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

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
        croom: "غير مدعومة. وبدلًا من ذلك يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
        other: "خطة Zoom Rooms تذكر الانضمام إلى اجتماعات Teams وWebex. ومقالة الخصائص تذكر SIP والهاتف لكليهما، وعميل الويب لـ Teams.",
        edge: "other",
      },
      {
        criterion: "التقويم",
        croom: "Google Calendar، مع الحجز من شاشات الغرفة. أما صندوق بريد غرفة في Microsoft 365 فللقراءة فقط، ولم يُختبر ذلك إلا على بديل يحاكي الخدمة.",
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
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية عبر HTTP غير المشفّر؛ ولا يقف خلف رمز PIN إلا Settings.",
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
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub.",
        other: "تُضاف الغرف وتُدار في بوابة الويب من Zoom، تحت حسابك في Zoom.",
      },
    ],
    chooseOther: [
      "اجتماعاتك تستضيفها كثيرًا مؤسسات أخرى على Zoom أو Teams أو Webex، وعلى الغرفة أن تنضم إليها من دعوة التقويم.",
      "تقاويم غرفك في Microsoft 365 أو Exchange. وCroom يكتفي بقراءة صندوق بريد غرفة في Microsoft 365، ولم يُجرَّب بعد مع صندوق حقيقي.",
      "تريد أجهزة معتمدة، ومورِّدًا يقف خلف المنتج، وإدارة مركزية لغرف كثيرة.",
      "سياسة الأمان عندك لا تسمح بأدوات تحكم في الغرفة تُقدَّم عبر HTTP غير المشفّر بلا تسجيل دخول.",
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
        croom: "غير مدعومة. وبدلًا من ذلك يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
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
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية عبر HTTP غير المشفّر؛ ولا يقف خلف رمز PIN إلا Settings.",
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
      "سياسة الأمان عندك لا تسمح بأدوات تحكم في الغرفة تُقدَّم عبر HTTP غير المشفّر بلا تسجيل دخول.",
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
        a: "جزئيًا. تنضم الغرفة إلى Zoom بمفاتيح تطبيق Zoom Meeting SDK، وتستطيع قراءة تقويم غرفة في Microsoft 365. أما الانضمام إلى Google Meet والحجز من شاشات الغرفة فيحتاجان إلى Google: مستخدم Google Workspace وتقويم مورد لكل غرفة.",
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
      "Teams Rooms يعمل على أجهزة معتمدة بترخيص Basic أو Pro وينضم إلى Teams وZoom وWebex وMeet. وCroom مجاني لكنه لا ينضم إلى Teams.",
    intro:
      "Microsoft Teams Rooms هو نظام الغرف من Microsoft لاجتماعات Teams، يعمل على أجهزة Windows أو Android معتمدة بترخيص Teams Rooms. وCroom برنامج مجاني مفتوح المصدر لجهاز Raspberry Pi ينضم إلى Zoom وGoogle Meet. والجواب المختصر: إذا كانت اجتماعاتك على Teams، فـ Croom لا يستطيع اليوم أن يحل محل Teams Room.",
    verdict:
      "لمؤسسة تعمل على Microsoft 365، Teams Rooms هو الأداة الصحيحة. فهو ينضم إلى اجتماعات Teams بدعم أصلي، ويقرأ تقاويم الغرف في Exchange، ويستطيع الانضمام ضيفًا إلى اجتماعات Zoom وWebex وGoogle Meet. وCroom لا ينضم إلى Teams، وهو يكتفي بقراءة تقويم غرفة في Microsoft 365: لا يستطيع الحجز فيه. ولا معنى لاختيار Croom إلا حيث تعمل المؤسسة على Google Workspace، وتجتمع على Zoom أو Meet، وتقبل أن تصون بنفسها مشروعًا مفتوح المصدر حديث العهد.",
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
        croom: "غير مدعومة. وبدلًا من ذلك يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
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
        croom: "Google Calendar، مع الحجز من شاشات الغرفة. أما صندوق بريد غرفة في Microsoft 365 فللقراءة فقط، ولم يُختبر ذلك إلا على بديل يحاكي الخدمة.",
        other: "صندوق بريد غرفة في Exchange Online على حساب المورد الخاص بالغرفة. وExchange Server يحتاج إلى إعداد هجين.",
      },
      {
        criterion: "الإدارة والأمان",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية عبر HTTP غير المشفّر؛ ولا يقف خلف رمز PIN إلا Settings.",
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
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub.",
        other: "يسجّل الجهاز الدخول إلى Microsoft 365 بحساب المورد الخاص به، ويحتاج إلى وصول عبر الشبكة إلى خدمات Microsoft.",
      },
    ],
    chooseOther: [
      "مؤسستك تجتمع على Microsoft Teams. وCroom لا ينضم إلى اجتماعات Teams.",
      "تقاويم غرفك في Exchange أو Microsoft 365. وCroom يكتفي بقراءة صندوق بريد غرفة في Microsoft 365، ولم يُجرَّب بعد مع صندوق حقيقي.",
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
        a: "لا. Teams غير مدعوم. ولمكالمة Teams، يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة، ويحجز الغرفة في تقويمها طوال تلك المدة.",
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
        a: "جزئيًا. تستطيع الغرفة قراءة صندوق بريد غرفة في Microsoft 365: تعرض الحجوزات، وتنضم إلى ما فيه رابط Zoom أو Google Meet منها. لكنها لا تحجز في ذلك التقويم، والحجز الذي ليس فيه إلا رابط Teams يُعرض ولا يُنضم إليه. وهذا لم يُختبر إلا على بديل يحاكي الخدمة، لا على مستأجر (tenant) حقيقي بعد.",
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
      "أجهزة Cisco هي الخيار للغرف الأكبر، وللمنصات المختلطة، ولفرق تقنية المعلومات التي تحتاج إلى إدارة مركزية وإدارة مشفّرة وضمان. وCroom يغطي غرفة صغيرة على Google Workspace تجتمع على Zoom أو Google Meet، مقابل ثمن القطع ووقتك أنت. Croom لا ينضم إلى Webex ولا Teams، وليس له دعم من مورِّد، وهو مشروع حديث العهد.",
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
        croom: "غير مدعومة.",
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
        croom: "Google Calendar، مع الحجز من شاشات الغرفة. أما صندوق بريد غرفة في Microsoft 365 فللقراءة فقط، ولم يُختبر ذلك إلا على بديل يحاكي الخدمة.",
        other: "Google Calendar أو Microsoft Exchange أو Office 365، عبر Hybrid Calendar من Cisco.",
        edge: "other",
      },
      {
        criterion: "أين يُسجَّل",
        croom: "لا مكان. لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub.",
        other: "في سحابة Webex، أو محليًا في مقر المؤسسة على Cisco Unified Communications Manager.",
      },
      {
        criterion: "الإدارة والأمان",
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية عبر HTTP غير المشفّر؛ ولا يقف خلف رمز PIN إلا Settings.",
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
      "تجتمع على Webex أو Microsoft Teams. وCroom لا ينضم إلى أي منهما.",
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
        a: "لا. أوراق البيانات من Cisco تذكر الإدارة عبر HTTPS وSSH ووسائط مشفّرة. أما صفحات الغرفة في Croom فمفتوحة على الشبكة المحلية عبر HTTP غير المشفّر، ولا يقف خلف رمز PIN إلا Settings، ولذلك يستطيع كل من يصل إلى الجهاز أن يتحكم في الاجتماع. ضع غرف Croom على شبكة تثق بها.",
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
      "جهاز Neat هو الطريق الأبسط إذا أردت منتجًا جاهزًا بضمان يشغّل برنامج الغرف الخاص بمنصتك، ومن ذلك Microsoft Teams. وCroom بلا رسوم ترخيص ويتيح لك اختيار كل قطعة، لكنك أنت من يجمعه ويصونه، وهو ينضم إلى Zoom وGoogle Meet فقط. وCroom مشروع حديث العهد بلا دعم من مورِّد، فهو يناسب الفرق التي تحب التجريب والتعديل بنفسها، لا الفرق التي تريد أن تنسى وجود الغرفة.",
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
        croom: "Zoom وGoogle Meet.",
        other: "معتمدة لـ Google Meet وMicrosoft Teams وZoom، إضافةً إلى Neat Open للاستخدام دون منصة فيديو واحدة بعينها.",
        edge: "other",
      },
      {
        criterion: "اجتماعات Microsoft Teams",
        croom: "غير مدعومة. وبدلًا من ذلك يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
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
        croom: "لوحة تحكم تستضيفها بنفسك. صفحات الغرفة مفتوحة لكل من هو على الشبكة المحلية عبر HTTP غير المشفّر؛ ولا يقف خلف رمز PIN إلا Settings.",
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
        croom: "لا خوادم لـ Croom، ولا حساب، ولا بيانات استخدام تُجمع (telemetry). الغرفة تتصل بـ Zoom وGoogle ولوحة التحكم الخاصة بك وGitHub.",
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
        a: "لا. Croom لا يدعم Teams. ولهذه المكالمات يعير Laptop mode كاميرا الغرفة وسماعة المؤتمرات والتلفاز لحاسوب محمول على الطاولة.",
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
