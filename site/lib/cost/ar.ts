// The cost page, in Modern Standard Arabic, translated from lib/cost/en.ts.
// No price is written here: each one arrives as a parameter from lib/cost/data.ts.
// The counts of rooms and years are written after their noun (the number of rooms, then
// the figure), so that the sentence stays correct whatever the figure is.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "التكلفة",
  home: {
    title: "ما توفّره",
    caption: (rooms, years) => `عدد الغرف ${rooms}، وعدد السنوات ${years}، بالأسعار المعلنة`,
    link: "كل الأسعار، وحاسبة",
  },
  title: "كم تكلّف غرفة الاجتماعات؟",
  lead: "الغرفة المرخَّصة أجهزة ببضعة آلاف من الدولارات، ثم رسوم عن كل غرفة، كل سنة. أما غرفة Croom فهي الأجهزة، تُشترى مرة واحدة. إليك الأسعار المعلنة، مع مصادرها، وحاسبة لغرفك أنت.",
  calc: {
    title: "غرفك، على مدى السنوات",
    lead: "غيّر الأرقام. كل شيء بالسعر المعلن، بالدولار الأمريكي، وبلا أي خصم.",
    rooms: "الغرف",
    years: "السنوات",
    croomRoom: "غرفة Croom",
    full: "شريط كاميرا وشاشة طاولة",
    small: "كاميرا صغيرة، وهاتفك جهاز التحكم عن بعد",
    chartTitle: (rooms, years) => `التكلفة: عدد الغرف ${rooms}، وعدد السنوات ${years}`,
    headline: (amount, name) => `مع Croom تنفق أقل بمقدار ${amount} مما تنفقه مع ${name}.`,
    legendHardware: "الأجهزة، تُشترى مرة واحدة",
    legendFees: "رسوم الترخيص",
    colSystem: "النظام",
    colHardware: "الأجهزة",
    colFees: "رسوم الترخيص",
    colTotal: "المجموع",
    colVsCroom: "مقارنةً بـ Croom",
    dearer: (amount, percent) => `أكثر بمقدار ${amount}. تكلفة Croom أقل بنسبة ${percent}.`,
    cheaper: (amount) => `أقل من Croom بمقدار ${amount}`,
    notPublished: "غير منشور",
    from: (amount) => `ابتداءً من ${amount}`,
    googleNote: (kit) => `لا ينشر Google الرسوم السنوية لجهاز Meet hardware، ولذلك لا يوجد مجموع. والرقم الذي يذكره Google نفسه للطقم هو أن الأطقم تبدأ من نحو ${kit}.`,
    basicNote: (rooms) => `Teams Rooms Basic مجاني لما يصل إلى ${rooms} غرفة، بخصائص أقل. ويقول Microsoft إن الغرف التي تزيد على ذلك تحتاج إلى Teams Rooms Pro، وهكذا حُسبت هنا.`,
    listNote: "الغرف المرخَّصة كلها مسعَّرة بشريط الفيديو نفسه ووحدة التحكم اللمسية نفسها.",
  },
  parts: {
    title: "ما الذي يشمله كل سعر",
    lead: "كل قطعة، بالسعر الذي عرضه بائعها يوم اطّلعنا عليه.",
    full: "غرفة Croom بشريط كاميرا وشاشة طاولة",
    small: "أصغر غرفة Croom",
    licensed: "أجهزة الغرفة المرخَّصة",
    colPart: "القطعة",
    colPrice: "السعر",
    sum: "المجموع",
    notBuilt: "بصراحة، لم يبنِ المشروع غرفة من هذه القائمة بعينها. الغرفة التي بُني عليها Croom تستخدم جهاز Logitech MeetUp السابق وشاشة لمس قياسها 10.1 بوصة.",
    feesTitle: "الرسوم",
    fees: (f) => [
      `Zoom Rooms: ${f.zoomMonth} للغرفة في الشهر، بفوترة سنوية. أي ${f.zoomYear} للغرفة في السنة. وبفوترة شهرية، يكون السعر ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro: ${f.teamsMonth} للغرفة في الشهر، تُدفع سنويًا. أي ${f.teamsYear} للغرفة في السنة.`,
      `Microsoft Teams Rooms Basic: مجاني، لما يصل إلى ${f.basicRooms} غرفة، على جهاز معتمد.`,
      `Google Meet hardware: ترخيص ورسوم سنوية لكل جهاز. ولا ينشر Google المبلغ.`,
      `Croom: لا ترخيص ولا رسوم.`,
    ],
  },
  leftOut: {
    title: "ما لا تشمله هذه الأرقام",
    items: [
      "التلفاز، والتركيب، والكابلات، والضريبة، والشحن. كل غرفة تحتاج إليها، أيًّا كان النظام الذي يشغّلها.",
      "وقتك. أنت تثبّت غرفة Croom وتعتني بها بنفسك. أما الغرفة المرخَّصة فتأتي مع دعم من المورِّد، وضمان، وأجهزة معتمدة. ولهذا قيمة مالية، وهي ليست في هذه الأرقام.",
      "ما تنضم إليه كل غرفة. Zoom Rooms وTeams Rooms ينضمان إلى أنواع من الاجتماعات أكثر مما ينضم إليه Croom، الذي ينضم إلى Zoom وGoogle Meet، وإلى Jitsi Meet على خادم تحدّده، وإلى Teams عبر Azure Communication Services (مختبَر على بديل يحاكيها فقط). وكل صفحة مقارنة تذكر متى يكون النظام الآخر هو الخيار الأفضل.",
      "الاشتراكات التي يملكها موظفوك أصلًا لدى Zoom أو Google أو Microsoft. تدفعها في الحالتين.",
      "الخصوم. كثيرًا ما يبيع الموزّعون بأقل من السعر المعلن، والمورّدون يتفاوضون على السعر حين تكون الغرف كثيرة.",
      "الفرق بين شريطَي الكاميرا. الغرف المرخَّصة مسعَّرة بشريط فيديو حاسوبه مدمج فيه. أما غرفة Croom ففيها شريط USB من الصانع نفسه، وحاسوبها جهاز Raspberry Pi.",
    ],
  },
  switch: {
    title: "الرسوم زر إيقاف أيضًا",
    paras: [
      "الترخيص لا يكلّف مالًا فحسب. هو الذي يقرّر هل تعمل الغرفة. تقول صفحة المساعدة من Google إن جهاز Meet hardware الذي لا يُجدَّد ترخيصه لا يستطيع الانضمام إلى الاجتماعات.",
      "غرفة Croom ليس لها ترخيص يُجدَّد، فلا أحد يستطيع إيقافها.",
    ],
    link: "ما يبقى في يدك",
  },
  faq: (f) => [
    {
      q: "كم تكلّف غرفة Zoom Rooms؟",
      a: `السعر المعلن لترخيص Zoom Rooms لدى Zoom هو ${f.zoomMonth} للغرفة في الشهر بفوترة سنوية، أو ${f.zoomMonthMonthly} بفوترة شهرية. والأجهزة تُشترى على حدة. ومع شريط فيديو صغير ووحدة تحكم لمسية بالسعر المعلن، يكون ذلك ${f.barKit} للغرفة، ثم ${f.zoomYear} كل سنة.`,
    },
    {
      q: "كم يكلّف Microsoft Teams Rooms؟",
      a: `السعر المعلن لـ Teams Rooms Pro لدى Microsoft هو ${f.teamsMonth} للغرفة في الشهر، يُدفع سنويًا. وTeams Rooms Basic مجاني لما يصل إلى ${f.basicRooms} غرفة، بخصائص أقل. وكلاهما يحتاج إلى جهاز معتمد، يُشترى على حدة.`,
    },
    {
      q: "كم تكلّف غرفة اجتماعات على Raspberry Pi؟",
      a: `بالأسعار المعلنة في هذه الصفحة، ${f.croomSmall} لأصغر غرفة: جهاز Raspberry Pi 5، مع مزوّد الطاقة والمبرّد وبطاقة الذاكرة، وكاميرا معها سماعة مؤتمرات. والغرفة التي فيها شريط كاميرا وشاشة طاولة تكلّف ${f.croomFull}. أما التلفاز فيُضاف إلى ذلك، كما في كل غرفة.`,
    },
    {
      q: "هل يوجد نظام لغرف الاجتماعات بلا اشتراك؟",
      a: `نعم. Croom بلا ترخيص وبلا رسوم: أنت تدفع ثمن الأجهزة. وMicrosoft Teams Rooms Basic مجاني أيضًا، لما يصل إلى ${f.basicRooms} غرفة على أجهزة معتمدة.`,
    },
    {
      q: "لماذا أسعار Raspberry Pi أعلى مما أتذكّر؟",
      a: "ارتفع سعر الذاكرة في عامَي 2025 و2026، ورفع Raspberry Pi أسعاره عدة مرات. وهذه الصفحة تستخدم ما عرضه موزّع معتمد يوم اطّلعنا على الأسعار.",
    },
  ],
  meta: {
    title: "تكلفة غرفة الاجتماعات: Croom وZoom Rooms وTeams Rooms",
    description: "كم تكلّف غرفة الاجتماعات على مدى السنوات، بالأسعار المعلنة مع مصادرها: Zoom Rooms وMicrosoft Teams Rooms وGoogle Meet hardware وRaspberry Pi مع Croom.",
  },
};

export default COPY;
