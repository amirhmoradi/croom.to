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
      "تقاويم غرفك في Microsoft 365 أو Exchange. وCroom يقرأ صندوق بريد غرفة في Microsoft 365 ويحجز فيه، لكنه لم يُجرَّب بعد مع صندوق حقيقي.",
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
        a: "جزئيًا. تنضم الغرفة إلى Zoom بمفاتيح تطبيق Zoom Meeting SDK، وتستطيع قراءة تقويم غرفة في Microsoft 365 والحجز فيه، وإن كان ذلك لم يُختبر إلا على بديل يحاكي الخدمة. أما الانضمام إلى Google Meet فيحتاج إلى Google: مستخدم Google Workspace لكل غرفة.",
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
      "لمؤسسة تعمل على Microsoft 365، Teams Rooms هو الأداة الصحيحة. فهو ينضم إلى اجتماعات Teams بدعم أصلي، ويقرأ تقاويم الغرف في Exchange، ويستطيع الانضمام ضيفًا إلى اجتماعات Zoom وWebex وGoogle Meet. وCroom لا ينضم إلى Teams، وتقويم Microsoft 365 فيه، أي قراءة صندوق بريد غرفة والحجز فيه، لم يُجرَّب بعد مع مستأجر (tenant) حقيقي. ولا معنى لاختيار Croom إلا حيث تعمل المؤسسة على Google Workspace، وتجتمع على Zoom أو Meet، وتقبل أن تصون بنفسها مشروعًا مفتوح المصدر حديث العهد.",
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
        croom: "Google Calendar أو صندوق بريد غرفة في Microsoft 365، مع الحجز من شاشات الغرفة. ومسار Microsoft 365 لم يُختبر إلا على بديل يحاكي الخدمة.",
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
        a: "جزئيًا. تستطيع الغرفة قراءة صندوق بريد غرفة في Microsoft 365: تعرض الحجوزات، وتنضم إلى ما فيه رابط Zoom أو Google Meet منها. وتحجز في ذلك التقويم من شاشاتها حين يُسمح لها بالكتابة في صندوق البريد. والحجز الذي ليس فيه إلا رابط Teams يُعرض ولا يُنضم إليه. وهذا لم يُختبر إلا على بديل يحاكي الخدمة، لا على مستأجر (tenant) حقيقي بعد.",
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
        croom: "Google Calendar أو صندوق بريد غرفة في Microsoft 365، مع الحجز من شاشات الغرفة. ومسار Microsoft 365 لم يُختبر إلا على بديل يحاكي الخدمة.",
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
];
