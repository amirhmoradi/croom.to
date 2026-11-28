import type { Comparison } from "./types";

// Simplified Chinese comparison pages (zh), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Comparative advertising: the translation says neither more nor less than the English
// about another product. The table rows, the advantages, the sources and the date are the same.
// The product's screens are in English: the names of buttons and screens stay as they are written there.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

export const COMPARISONS_ZH: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom 与 Zoom Rooms 对比：该购买 Zoom Rooms 许可，还是用 Raspberry Pi 自建会议室？",
    metaTitle: "Croom 与 Zoom Rooms 对比：开源替代方案",
    description:
      "Zoom Rooms 按会议室授权，可加入 Zoom、Teams、Meet 和 Webex。Croom 免费，运行在 Raspberry Pi 上，可加入 Zoom 和 Meet。一份公正的对比。",
    intro:
      "Zoom Rooms 是 Zoom 自家的会议室软件，按会议室授权，运行在 Zoom Rooms 专用设备上，或运行在 Windows 或 Mac 电脑上。Croom 是免费的开源软件，能把 Raspberry Pi 变成支持 Zoom 和 Google Meet 的会议室系统。两者满足的是同一种需求，但规模相差很大。",
    verdict:
      "如果贵组织以 Zoom 为主，想要一款带认证硬件、还能加入 Teams、Google Meet 和 Webex 会议的商业产品，Zoom Rooms 是更稳妥的选择。Croom 适合使用 Google Workspace 的小团队：能够自如地在 Raspberry Pi 上安装软件，并且不想按会议室付许可费。Croom 是一个年轻的项目，没有厂商支持；由其他账号主持的 Zoom 会议，需要您自己的 Meeting SDK 应用先获得 Zoom 的批准。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 上。",
        other: "Zoom 的会议室软件，运行在 Zoom Rooms 专用设备上，或运行在 Windows 或 Mac 电脑上，并配有控制器。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有账号，没有费用。",
        other: "每间会议室一份 Zoom Rooms 许可，按月或按年计费。Zoom 提供 30 天试用。",
        edge: "croom",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
        other: "Zoom Rooms 专用设备、iPad，或者 macOS 或 Windows 电脑。Zoom 列出了与主要厂商一起测试过的认证硬件。",
      },
      {
        criterion: "Zoom 会议",
        croom: "通过 Zoom 的 Meeting SDK 加入。您自己 Zoom 账号下的会议可以加入。由其他账号主持的会议，需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
        other: "Zoom 自家的会议室软件。其设置指南列出的前提条件是：Zoom Rooms 许可、受支持的设备和管理员角色。",
        edge: "other",
      },
      {
        criterion: "Google Meet 会议",
        croom: "会议室以自己的 Google Workspace 用户身份登录后加入，可在桌上操作静音、摄像头、字幕、布局、聊天和主持人操作。",
        other: "通过 Zoom 的互操作设置加入。Zoom 的文章说，这种方式支持单个摄像头、麦克风和扬声器，且仅在第一块显示屏上显示。",
      },
      {
        criterion: "Microsoft Teams 和 Webex 会议",
        croom: "不支持。作为替代，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "Zoom Rooms 套餐中列有加入 Teams 和 Webex 会议。功能说明文章中，两者都列有 SIP 和电话方式，Teams 还列有网页客户端方式。",
        edge: "other",
      },
      {
        criterion: "日历",
        croom: "仅支持 Google Calendar，通过 Google Workspace 资源日历。",
        other: "Microsoft 365、Exchange、Google Calendar 和 Zoom Calendar。",
        edge: "other",
      },
      {
        criterion: "门牌与预订",
        croom: "门牌页面，门牌上直接就有 Use now 和 Book，也可以在桌上屏幕上预订。",
        other: "日程显示屏（Rooms 套餐中列明数量不限），另有工作空间预订和自助终端（kiosk）模式。",
      },
      {
        criterion: "管理与访问",
        croom: "由您自己托管的管理面板。会议室的页面通过明文 HTTP 对本地网络上的任何人开放；只有 Settings（设置）受 PIN 码保护。",
        other: "在 Zoom 的网页门户中集中管理会议室，面向角色中包含 Zoom Rooms 的管理员，提供远程监控、更新和分析。",
        edge: "other",
      },
      {
        criterion: "认证与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。",
        other: "Zoom 的商业产品，设有硬件认证计划。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信。",
        other: "会议室在 Zoom 网页门户中添加和管理，归属于您的 Zoom 账号。",
      },
    ],
    body: [
      { type: "h2", text: "它们各是什么" },
      {
        type: "p",
        text: "Zoom Rooms 是 Zoom 出品的软件，用来运行会议室的屏幕、摄像头和控制器。Zoom 的设置指南说，每间会议室需要一台 Zoom Rooms 专用设备、一台 iPad，或者一台 macOS 或 Windows 电脑；除非屏幕本身是触控设备，否则还需要一个控制器。会议室在 Zoom 网页门户中添加和管理。Croom 是一个开源程序，运行在电视后面的 Raspberry Pi 上。它在没有会议时显示屏保，读取会议室的 Google Calendar，并在有人按下桌上屏幕的 Join now 时入会。没有 Croom 云端，也没有账号。",
      },
      { type: "h2", text: "真正的区别" },
      {
        type: "p",
        text: "第一是覆盖范围。Zoom Rooms 套餐中列有：除 Zoom 自己的会议外，还可加入 Microsoft Teams、Google Meet 和 Webex 会议，并可与 Microsoft 365、Exchange 和 Google 的日历集成。Croom 只能加入 Zoom 和 Google Meet，只读取 Google Calendar，所以需要 Google Workspace。遇到 Teams 或 Webex 会议，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视交给桌上的笔记本电脑。",
      },
      {
        type: "p",
        text: "第二是加入 Zoom 本身的方式。Croom 使用 Zoom 的 Meeting SDK。您自己 Zoom 账号下的会议可以加入。由其他账号主持的会议，需要您自己的 Meeting SDK 应用通过 Zoom 的审核，每间会议室一个免费的 Zoom 用户，以及一个 Server-to-Server 应用；而且这条途径尚未在由外部账号主持的真实会议上验证。实话实说，如果您的 Zoom 会议大多由客户或合作伙伴主持，这在今天是一个实实在在的障碍。",
      },
      {
        type: "p",
        text: "第三是成熟度。Zoom Rooms 是一款商业产品，有认证硬件和集中管理。Croom 是一个年轻的项目。它的会议室页面通过明文 HTTP 在本地网络上开放，只有 Settings 受 PIN 码保护；它的电视控制目前仅用模拟程序代替真电视做过测试。",
      },
      { type: "h2", text: "各自的成本构成" },
      {
        type: "p",
        text: "Zoom Rooms 除了会议室硬件之外，每间会议室还需要一份许可，按月或按年计费。Croom 没有许可费。您需要购买 Raspberry Pi、USB 摄像头和全向麦克风扬声器、一块屏幕；如果需要，再加一块放在桌上的触摸屏和一块门口的面板。您还要付出时间：自己安装，自己更新，坏了自己修。",
      },
      { type: "h2", text: "谁该选哪个" },
      {
        type: "p",
        text: "如果会议室必须让任何走进来的人都能用、支持各大主流平台，并且背后有厂商支持，请选 Zoom Rooms。如果您只有几间会议室，使用 Google Workspace，会议大多在自己的 Zoom 账号或 Meet 上，并且团队里有人熟悉 Raspberry Pi 和命令行，请选 Croom。",
      },
    ],
    chooseOther: [
      "您的会议经常由其他组织在 Zoom、Teams 或 Webex 上主持，而会议室必须能从日历邀请直接加入。",
      "您的会议室日历在 Microsoft 365 或 Exchange 中。",
      "您想要认证硬件、有厂商为产品负责，并能集中管理许多会议室。",
      "您的安全策略不允许通过明文 HTTP、无需登录就能使用的会议室控制页面。",
      "团队里没有人愿意在 Raspberry Pi 上安装和维护软件。",
    ],
    chooseCroom: [
      "您使用 Google Workspace，会议在 Google Meet 或您自己的 Zoom 账号上。",
      "您不想为会议室系统按会议室付许可费，也不想要厂商账号。",
      "您想阅读并修改运行会议室的软件。它采用 Apache License 2.0。",
      "您想用一套小系统，在自己选的硬件上，同时得到桌上屏幕、门牌和电视屏保。",
      "您的会议室在您信任的网络上，而且团队里有人喜欢折腾这类东西。",
    ],
    faq: [
      {
        q: "Croom 会议室是 Zoom Room 吗？",
        a: "不是。Croom 通过 Zoom 的 Meeting SDK 加入 Zoom 会议。它不是 Zoom Rooms 软件，不使用 Zoom Rooms 许可，也没有获得 Zoom 的认证。",
      },
      {
        q: "Croom 能加入由其他公司主持的 Zoom 会议吗？",
        a: "不能开箱即用。您自己 Zoom 账号下的会议可以加入。对于由其他账号主持的会议，贵组织需要自己的 Meeting SDK 应用通过 Zoom 的审核（应用可以保持 Unlisted，即不公开上架），每间会议室一个免费的 Zoom 用户，以及一个 Server-to-Server 应用。这条途径尚未在由外部账号主持的真实会议上验证。",
      },
      {
        q: "Zoom Rooms 每间会议室都需要许可吗？",
        a: "Zoom 的设置指南说，要部署完整的 Zoom Room，您的账号必须包含 Zoom Rooms 许可或 30 天免费试用。其产品页面显示，该套餐按会议室计费，按月或按年。",
      },
      {
        q: "Zoom Rooms 能在 Raspberry Pi 上运行吗？",
        a: "Zoom 的系统要求页面推荐会议室电脑使用 Windows 11、macOS 12 或更高版本，或者基于 Android 的专用设备。我们读到的页面没有提到 Raspberry Pi。Croom 则是专为它开发的。",
      },
    ],
    sources: [
      { label: "Zoom Rooms 产品页面与套餐", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Zoom 支持：Zoom Rooms 入门",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Zoom 支持：Zoom Rooms 系统要求",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Zoom 支持：Zoom Rooms 功能",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Zoom 支持：从 Zoom Room 加入第三方会议",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Zoom 支持：Zoom Rooms 与 Google Meet 的互操作",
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
    title: "Croom 与 Google Meet hardware 对比：把 Google Meet 放到会议室电视上，需要 Meet hardware 许可吗？",
    metaTitle: "Croom 与 Google Meet hardware：一份公正的对比",
    description:
      "Google Meet hardware 需要合作伙伴的设备，每台设备每年一份许可。Croom 运行在 Raspberry Pi 上，不收费。两者都需要 Google Workspace。",
    intro:
      "Google Meet hardware 是 Google 的会议室系统：由 Asus、Logitech、Neat 和 HP Poly 等合作伙伴提供设备，每台设备配一份 Meet hardware 许可。Croom 是免费的开源软件，用一台 Raspberry Pi 把 Google Meet 和 Zoom 放到电视上。两者都面向使用 Google Workspace 的组织。",
    verdict:
      "Google Meet hardware 是 Google 自己提供的在会议室里运行 Meet 的方式。它通过 Google 管理控制台管理，还可以加入 Zoom、Webex 和 Teams 会议。Croom 不需要设备许可，也不需要合作伙伴的硬件，但它是一个年轻的项目，要您自己安装和维护，没有厂商支持。如果您的会议室不止寥寥几间，或者没有人照看它们，Meet hardware 更合适。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 上。",
        other: "由 Google 的硬件合作伙伴提供、运行 Google Meet 的会议室设备，每台都带有 Google 的许可。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有账号，没有费用。",
        other: "每台设备一份 Meet hardware 许可，按一年期出售，需在 Google Workspace 订阅之外另行购买。",
        edge: "croom",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
        other: "Google 列出的合作伙伴所提供的 Google Meet 兼容设备：Asus、Logitech、Neat 和 HP Poly。",
      },
      {
        criterion: "Google Workspace",
        croom: "必需：会议室要有一个资源日历，每间会议室要有一个 Google Workspace 用户。",
        other: "必需。许可的分配和设备的管理都在 Google 管理控制台中进行。",
      },
      {
        criterion: "会议室如何加入 Google Meet",
        croom: "一次性登录之后，通过持久保存的浏览器配置文件，以会议室自己的 Google Workspace 用户身份登录加入。",
        other: "作为已注册的 Meet hardware 设备加入，其日历在管理控制台中分配。",
      },
      {
        criterion: "Zoom 会议",
        croom: "通过 Zoom 的 Meeting SDK 加入。您自己 Zoom 账号下的会议可以加入。由其他账号主持的会议，需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
        other: "内置互操作，默认开启，无需额外费用。这类通话不支持隐藏式字幕、发送聊天消息和双屏。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams 和 Webex 会议",
        croom: "不支持。作为替代，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "对 Webex 和 Teams 内置互操作，默认开启。在 Teams 通话中，通过 HDMI 演示被列为不支持。",
        edge: "other",
      },
      {
        criterion: "日历与预订",
        croom: "Google Calendar。会议室可以在自己的屏幕上预订、取消和结束会议，并保留一份本地副本，以备连不上 Google 时使用。",
        other: "Google Calendar。每台设备分配一个日历，人们通过 Calendar 安排和加入会议。",
      },
      {
        criterion: "管理与访问",
        croom: "由您自己托管的管理面板。会议室的页面通过明文 HTTP 对本地网络上的任何人开放；只有 Settings（设置）受 PIN 码保护。",
        other: "设备的注册、许可分配和管理都在 Google 管理控制台中进行。",
        edge: "other",
      },
      {
        criterion: "认证与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。",
        other: "Google Workspace 的一款商业产品，运行在 Google 指明的硬件合作伙伴的设备上。",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "它们各是什么" },
      {
        type: "p",
        text: "按 Google 的说法，Meet hardware 是其合作伙伴提供的会议室设备，可以把 Google Meet 带进任何大小的会议室。这些设备有套件、视频条（video bar）和会议平板（board）几种形态。每台设备都要注册到您的 Google Workspace，在 Google 管理控制台中分配许可和日历，之后人们就可以通过 Calendar 在设备上加入会议。Croom 是一个开源程序，运行在电视后面的 Raspberry Pi 上。它用服务账号读取会议室的 Google Calendar，在没有会议时显示屏保，并在有人按下桌上屏幕的 Join now 时入会。",
      },
      { type: "h2", text: "真正的区别" },
      {
        type: "p",
        text: "两者都需要 Google Workspace。区别在于会议室如何进入会议。Meet hardware 设备是获得许可的 Google 设备。Croom 没有这种身份：Meet 会拒绝自动化访客，所以每间 Croom 会议室都以自己的 Google Workspace 用户身份登录后加入，使用的浏览器配置文件只需在电视上登录一次。",
      },
      {
        type: "p",
        text: "Meet hardware 的覆盖范围也更广。Google 的帮助页面说，这些设备通过默认开启的内置互操作加入 Zoom、Webex 和 Microsoft Teams 会议，但在这类通话中缺少部分功能。Croom 只能加入 Zoom 和 Google Meet。Teams 和 Webex 不支持；作为替代，Laptop mode 把会议室借给一台笔记本电脑。至于 Zoom，您自己账号下的会议可以加入，但由其他账号主持的会议需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
      },
      {
        type: "p",
        text: "实话实说，Croom 是一个年轻的项目。它的会议室页面通过明文 HTTP 在本地网络上开放，只有 Settings 受 PIN 码保护。没有厂商支持，没有认证，也没有保修；它的电视控制目前仅用模拟程序代替真电视做过测试。",
      },
      { type: "h2", text: "各自的成本构成" },
      {
        type: "p",
        text: "选择 Meet hardware，意味着要从合作伙伴那里购买设备，并为它购买一份 Meet hardware 许可。Google 说，许可按一年期出售，需在 Google Workspace 订阅之外另行购买；少量许可可以直接在管理控制台中购买，数量较多时则通过经销商购买。Croom 没有许可费。您需要购买 Raspberry Pi、USB 摄像头和全向麦克风扬声器以及一块屏幕，并给每间会议室一个 Google Workspace 用户。您还要付出时间：自己安装、更新和维修。",
      },
      { type: "h2", text: "谁该选哪个" },
      {
        type: "p",
        text: "如果会议室必须集中管理，邀请里写的是哪个平台就能加入哪个平台，并且保持它们正常运转是别人的工作，请选 Meet hardware。如果您只有几间会议室，它们在您信任的网络上，会议在 Google Meet 或您自己的 Zoom 账号上，并且有人熟悉 Raspberry Pi，请选 Croom。",
      },
    ],
    chooseOther: [
      "您想要 Google 自己的会议室产品，在 Google 管理控制台中注册和管理。",
      "会议室必须能加入 Teams 或 Webex 会议，或者由其他组织主持的 Zoom 会议。",
      "您有很多会议室，想用一个控制台管理全部。",
      "您的安全策略不允许通过明文 HTTP、无需登录就能使用的会议室控制页面。",
      "您宁愿购买成品设备，也不想自己组装和维护。",
    ],
    chooseCroom: [
      "您只有几间会议室，不想为每台设备按年购买许可。",
      "您想使用已有的或可以自由选择的 Raspberry Pi、USB 摄像头和全向麦克风扬声器。",
      "您希望会议室能在桌上屏幕和门牌上预订、取消和结束会议，并保留日历的本地副本。",
      "您也在自己的 Zoom 账号上开会，希望同一间会议室两者都能加入。",
      "您想要没有厂商账号的开源软件，并且愿意自己照看它。",
    ],
    faq: [
      {
        q: "Google Meet hardware 需要许可吗？",
        a: "需要。Google 的帮助文档说，您需要为每台设备购买并分配一份 Meet hardware 许可；许可按一年期出售，并且需要在 Google Workspace 订阅之外另行购买。",
      },
      {
        q: "Meet hardware 能加入 Zoom 或 Teams 会议吗？",
        a: "Google 的帮助文档说，Meet hardware 设备可以加入 Webex、Zoom 和 Microsoft Teams 通话，无需额外费用，并且此功能默认开启。文档列出了这类通话不支持的功能，例如隐藏式字幕和发送聊天消息。",
      },
      {
        q: "没有 Google Workspace，Croom 能用吗？",
        a: "不能。Croom 读取会议室的 Google Workspace 资源日历，每间会议室也以自己的 Google Workspace 用户身份加入 Google Meet。Microsoft 365 日历不支持。",
      },
      {
        q: "Croom 是 Google Meet 的官方设备吗？",
        a: "不是。Croom 是一个独立的开源项目。它不是 Meet hardware，没有获得 Google 的认证，也没有厂商支持或保修。",
      },
    ],
    sources: [
      { label: "Google Workspace：Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Google Workspace 帮助：Meet hardware 简介",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Google Workspace 帮助：购买 Meet hardware 许可",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Google Workspace 帮助：Meet 互操作常见问题",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Google Workspace 帮助：允许 Meet hardware 加入第三方视频会议服务",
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
    title: "Croom 与 Microsoft Teams Rooms 对比：开源会议室系统能取代 Teams Room 吗？",
    metaTitle: "Croom 与 Microsoft Teams Rooms：一份坦诚的对比",
    description:
      "Teams Rooms 运行在认证设备上，需要 Basic 或 Pro 许可，可加入 Teams、Zoom、Webex 和 Meet。Croom 免费，但不能加入 Teams。",
    intro:
      "Microsoft Teams Rooms 是 Microsoft 面向 Teams 会议的会议室系统，运行在经过认证的 Windows 或 Android 设备上，需要 Teams Rooms 许可。Croom 是免费的开源软件，运行在 Raspberry Pi 上，可加入 Zoom 和 Google Meet。简短的回答是：如果您的会议在 Teams 上，Croom 目前无法取代 Teams Room。",
    verdict:
      "对于使用 Microsoft 365 的组织，Teams Rooms 是合适的工具。它原生加入 Teams 会议，读取 Exchange 会议室日历，还能以访客身份加入 Zoom、Webex 和 Google Meet 会议。Croom 既不支持 Teams，也不支持 Microsoft 365 日历。只有当组织使用 Google Workspace、在 Zoom 或 Meet 上开会，并且愿意自己维护一个年轻的开源项目时，Croom 才是合理的选择。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 上。",
        other: "Microsoft 面向 Teams 的会议室软件，运行在带触控控制台的 Windows 计算模块、Android 设备或 Surface Hub 上。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有账号，没有费用。",
        other: "每台共享会议设备都需要一份 Teams Rooms 许可。Basic 随认证系统提供，无需额外费用，最多用于 25 间会议室。Pro 是按会议室付费的许可，按年支付。",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
        other: "来自 Microsoft 设备合作伙伴的 Teams Rooms 认证系统和外围设备。Microsoft 公布了这份清单。",
      },
      {
        criterion: "Microsoft Teams 会议",
        croom: "不支持。作为替代，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "原生支持：一键加入、近距离加入（proximity join）和通过会议 ID 加入。",
        edge: "other",
      },
      {
        criterion: "Zoom 会议",
        croom: "通过 Zoom 的 Meeting SDK 加入。您自己 Zoom 账号下的会议可以加入。由其他账号主持的会议，需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
        other: "使用 Basic 或 Pro 时可通过 Direct Guest Join 加入，最高 720p，单屏显示；或者使用 Pro 加付费的 SIP 拨号套餐，通过 SIP 加入。",
      },
      {
        criterion: "Google Meet 会议",
        croom: "会议室以自己的 Google Workspace 用户身份登录后加入，可在桌上操作静音、摄像头、字幕、布局、聊天和主持人操作。",
        other: "从日历或通过会议 ID 以 Direct Guest Join 加入；或者使用 Pro 加付费的 SIP 拨号套餐，通过 SIP 加入。",
      },
      {
        criterion: "Webex 会议",
        croom: "不支持。",
        other: "从日历以 Direct Guest Join 加入；或者使用 Pro 加付费的 SIP 拨号套餐，通过 SIP 加入。",
        edge: "other",
      },
      {
        criterion: "日历",
        croom: "仅支持 Google Calendar，通过 Google Workspace 资源日历。不支持 Microsoft 365 日历。",
        other: "会议室资源账号上的 Exchange Online 会议室邮箱。Exchange Server 需要混合配置。",
      },
      {
        criterion: "管理与安全",
        croom: "由您自己托管的管理面板。会议室的页面通过明文 HTTP 对本地网络上的任何人开放；只有 Settings（设置）受 PIN 码保护。",
        other: "Teams 管理中心和 Pro Management Portal。两种许可都包含安全启动和 Assigned Access；Pro 还包含远程配置、分析和 Conditional Access。",
        edge: "other",
      },
      {
        criterion: "认证与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。",
        other: "Microsoft 的 Teams Devices Certification Program 涵盖硬件设计和性能，包括安全性、音频和视频质量。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信。",
        other: "设备用它的资源账号登录 Microsoft 365，并且需要能通过网络访问 Microsoft 的服务。",
      },
    ],
    body: [
      { type: "h2", text: "它们各是什么" },
      {
        type: "p",
        text: "Microsoft Teams Rooms 是面向共享会议室的 Teams 应用。按 Microsoft 的定义，Teams Rooms 系统是带触控控制台的 Windows 计算模块、带控制台的 Android 设备，或者 Surface Hub。每台设备用一个带 Exchange 邮箱的资源账号登录，人们预订会议室时邀请的也正是这个账号。Croom 是一个开源程序，运行在电视后面的 Raspberry Pi 上。它读取会议室的 Google Calendar，在没有会议时显示屏保，并在有人按下桌上屏幕的 Join now 时加入 Zoom 或 Google Meet 会议。",
      },
      { type: "h2", text: "真正的区别" },
      {
        type: "p",
        text: "两者身处不同的世界。Teams Rooms 属于 Microsoft 365：Teams 会议、Exchange 日历、Teams 管理中心。Croom 属于 Google Workspace：Google Calendar 和 Google Meet，外加 Zoom。Croom 不能加入 Teams 会议，也不读取 Microsoft 365 日历。它的变通办法是 Laptop mode：把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑，并在这段时间内占住会议室的日历。",
      },
      {
        type: "p",
        text: "Teams Rooms 还能跨平台。Microsoft 的文档介绍了用于 Webex、Zoom 和 Google Meet 会议的 Direct Guest Join，最高 720p，单屏显示；以及使用 Pro 许可的 SIP 途径。Croom 通过 Zoom 的 Meeting SDK 加入 Zoom，而由其他 Zoom 账号主持的会议，需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
      },
      {
        type: "p",
        text: "其余方面，实话实说：Croom 是一个年轻的项目，没有厂商支持，没有认证，也没有保修。它的会议室页面通过明文 HTTP 在本地网络上开放，只有 Settings 受 PIN 码保护；它的电视控制目前仅用模拟程序代替真电视做过测试。",
      },
      { type: "h2", text: "各自的成本构成" },
      {
        type: "p",
        text: "选择 Teams Rooms，意味着要购买一套认证系统，并为它分配一份 Teams Rooms 许可。Microsoft 说，Basic 无需额外费用，最多可用于 25 间会议室；Pro 是按会议室付费的许可，增加了双屏、远程管理和设备分析等功能。Croom 没有许可费。您需要购买 Raspberry Pi、USB 摄像头和全向麦克风扬声器以及一块屏幕，需要 Google Workspace，还要花自己的时间安装和维护。",
      },
      { type: "h2", text: "谁该选哪个" },
      {
        type: "p",
        text: "如果贵组织使用 Microsoft 365 并在 Teams 上开会，请选 Teams Rooms。在这种情况下，Croom 不是替代方案。如果您使用 Google Workspace，在 Google Meet 或自己的 Zoom 账号上开会，只是偶尔收到 Teams 邀请，那么 Croom 加上 Laptop mode 可以满足一间小会议室的需要。",
      },
    ],
    chooseOther: [
      "贵组织在 Microsoft Teams 上开会。Croom 不能加入 Teams 会议。",
      "您的会议室日历在 Exchange 或 Microsoft 365 中。Croom 只读取 Google Calendar。",
      "您想要认证硬件和集中管理，并通过 Pro 许可获得 Conditional Access 和设备分析。",
      "您的会议室不超过 25 间，Basic 许可已能满足需要，且无需额外的许可费用。",
      "会议室还必须能加入 Webex 会议，或者由其他组织主持的 Zoom 会议。",
    ],
    chooseCroom: [
      "贵组织使用 Google Workspace，并在 Google Meet 或您自己的 Zoom 账号上开会。",
      "Teams 邀请很少，遇到时通过 Laptop mode 把笔记本电脑接入会议室是可以接受的。",
      "您想使用 Raspberry Pi 和自己选的 USB 摄像头、全向麦克风扬声器，并且不需要会议室许可。",
      "您想要可以阅读和修改的开源软件，并且愿意自己维护它。",
    ],
    faq: [
      {
        q: "Croom 能加入 Microsoft Teams 会议吗？",
        a: "不能。Teams 不支持。遇到 Teams 会议，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑，并在这段时间内占住会议室的日历。",
      },
      {
        q: "Teams Rooms Basic 是免费的吗？",
        a: "Microsoft 说，Teams Rooms Basic 向购买了认证 Teams Rooms 系统的组织提供核心会议体验，无需额外费用，并且最多可以分配 25 份 Basic 许可。超过这个数量，或者需要 Pro 功能时，就需要 Teams Rooms Pro 许可。",
      },
      {
        q: "Teams Room 能加入 Zoom 或 Google Meet 会议吗？",
        a: "根据 Microsoft 的文档，可以。Direct Guest Join 涵盖 Webex、Zoom 和 Google Meet，但有一些限制，例如视频为 720p、单屏显示、不能通过 HDMI 共享内容。使用 Pro 许可加付费的 SIP 拨号套餐，还可以走 SIP 途径。",
      },
      {
        q: "Croom 支持 Microsoft 365 日历吗？",
        a: "不支持。Croom 读取的是 Google Workspace 资源日历。目前没有 Microsoft 365 日历支持。",
      },
    ],
    sources: [
      {
        label: "Microsoft Teams Rooms 产品页面",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn：Microsoft Teams Rooms 许可",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn：Teams Rooms 上的第三方会议",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn：Teams Rooms 认证系统和外围设备",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn：为 Teams Rooms 创建和配置资源账号",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn：为 Teams Rooms 准备环境",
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
    title: "Croom 与 Cisco Room Kit 对比：Raspberry Pi 会议室能成为 Cisco 协作设备的现实替代方案吗？",
    metaTitle: "Croom 与 Cisco Room Kit：开源会议室对比",
    description:
      "Cisco Room Kit 设备运行 RoomOS，可加入 Webex、Teams、Zoom 和 Google Meet。Croom 是运行在 Raspberry Pi 上的免费软件，可加入 Zoom 和 Meet。",
    intro:
      "Cisco Room Kit 设备是专门设计的会议室系统：编解码器、摄像头和触控控制器，运行 Cisco 的 RoomOS，并通过 Control Hub 管理。Croom 是免费的开源软件，用一台 Raspberry Pi 和一个 USB 摄像头搭建一间更简单的会议室。两者面向的是截然不同的会议室。",
    verdict:
      "对于较大的会议室、多平台混用的环境，以及需要集中管理、加密的管理方式和保修的 IT 团队，Cisco 的设备是合适的选择。Croom 能满足一间使用 Google Workspace、在 Zoom 或 Google Meet 上开会的小会议室，代价是零部件的费用和您自己的时间。Croom 不能加入 Webex 或 Teams，没有厂商支持，而且是一个年轻的项目。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 上。",
        other: "软硬件一体：套件包含编解码器、摄像头和 Room Navigator 触控控制器，运行 Cisco RoomOS。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有账号，没有费用。",
        other: "需要购买硬件。Cisco 的数据手册列出部分软件选项需单独订购，而 Zoom 的登录模式需要 Zoom Rooms 订阅。",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，以及任何 USB 摄像头和全向麦克风扬声器。基于 Logitech MeetUp 开发。",
        other: "Cisco 自己的编解码器、摄像头和控制器。Room Kit EQ 数据手册介绍了面向大型会议室的多镜头摄像头和计算单元。",
      },
      {
        criterion: "Webex 会议",
        croom: "不支持。作为替代，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "原生支持；数据手册中列有 Webex 上通话和会议的端到端加密。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams 会议",
        croom: "不支持。",
        other: "在 Control Hub 中启用后，通过 WebRTC 或 Cisco 的视频集成（CVI）加入。部分型号可以直接运行 Microsoft Teams Rooms。",
        edge: "other",
      },
      {
        criterion: "Zoom 会议",
        croom: "通过 Zoom 的 Meeting SDK 加入。您自己 Zoom 账号下的会议可以加入。由其他账号主持的会议，需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
        other: "按 Cisco 帮助文档的说法有四种方式：SIP、Zoom 的 Conference Room Connector、访客模式，或需要 Zoom Rooms 订阅的登录模式；适用于受支持的型号。",
        edge: "other",
      },
      {
        criterion: "Google Meet 会议",
        croom: "会议室以自己的 Google Workspace 用户身份登录后加入，可在桌上操作静音、摄像头、字幕、布局、聊天和主持人操作。",
        other: "在 Control Hub 中启用后，通过 WebRTC 加入。一键加入需要 Cisco 的 Hybrid Calendar，并搭配 Google 或 Microsoft 365。",
      },
      {
        criterion: "日历",
        croom: "仅支持 Google Calendar，通过 Google Workspace 资源日历。",
        other: "Google Calendar、Microsoft Exchange 或 Office 365，通过 Cisco 的 Hybrid Calendar。",
        edge: "other",
      },
      {
        criterion: "注册到哪里",
        croom: "不注册到任何地方。没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信。",
        other: "注册到 Webex 云，或在本地注册到 Cisco Unified Communications Manager。",
      },
      {
        criterion: "管理与安全",
        croom: "由您自己托管的管理面板。会议室的页面通过明文 HTTP 对本地网络上的任何人开放；只有 Settings（设置）受 PIN 码保护。",
        other: "用 Control Hub 进行配置部署、监控和分析。按数据手册所述，管理通过 HTTPS 和 SSH 进行，媒体经过加密。",
        edge: "other",
      },
      {
        criterion: "保修与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。",
        other: "在我们读过数据手册的套件上，提供一年有限保修，以及 Cisco Support。",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "它们各是什么" },
      {
        type: "p",
        text: "Cisco Room Kit 是一组 Cisco 硬件。Room Kit Pro G2 数据手册列出了编解码器、摄像头和 Room Navigator 触控控制器。这些设备运行 RoomOS，并在 Cisco 的云端管理面板 Control Hub 中管理。Room Kit EQ 数据手册说，该设备可以注册到 Webex 云，也可以在本地注册。Croom 是一个开源程序，运行在电视后面的 Raspberry Pi 上，搭配 USB 摄像头和全向麦克风扬声器。它读取会议室的 Google Calendar，在没有会议时显示屏保，并在有人按下桌上屏幕的 Join now 时入会。",
      },
      { type: "h2", text: "真正的区别" },
      {
        type: "p",
        text: "先说平台。Cisco 的设备原生加入 Webex；Cisco 的帮助页面介绍了通过 WebRTC 加入 Microsoft Teams 和 Google Meet，以及加入 Zoom 的四种不同方式。部分型号可以把 Microsoft Teams Rooms 或 Zoom Rooms 作为会议室自身的界面来运行。Croom 只能加入 Zoom 和 Google Meet。Webex 和 Teams 不支持；作为替代，Laptop mode 把会议室的摄像头、全向麦克风扬声器和电视交给一台笔记本电脑。在 Zoom 上，由其他账号主持的会议需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
      },
      {
        type: "p",
        text: "再说安全与管理。Cisco 的数据手册列有通过 HTTPS 和 SSH 进行管理、媒体加密，以及 Webex 会议的端到端加密。Croom 的会议室页面通过明文 HTTP 在本地网络上开放，只有 Settings 受 PIN 码保护。设备上的 HTTPS 尚未开发。Croom 的管理面板需要您自己托管。",
      },
      {
        type: "p",
        text: "实话实说，这不是一场势均力敌的较量。Cisco 销售的是经过工程设计的硬件，带保修，背后有支持团队。Croom 是一个年轻的项目，没有厂商支持，没有认证，也没有保修；它的电视控制目前仅用模拟程序代替真电视做过测试。",
      },
      { type: "h2", text: "各自的成本构成" },
      {
        type: "p",
        text: "选择 Cisco，您购买的是套件。数据手册列出部分软件选项需单独订购，Cisco 的帮助文档说，登录模式的 Zoom 体验还需要 Zoom Rooms 订阅。其他任何许可或订阅条款，需要向 Cisco 或经销商咨询。选择 Croom，没有许可费。您需要购买 Raspberry Pi、USB 摄像头和全向麦克风扬声器以及一块屏幕，需要 Google Workspace，还要花自己的时间安装和维护。",
      },
      { type: "h2", text: "谁该选哪个" },
      {
        type: "p",
        text: "董事会议室、使用 Webex 或 Teams 的组织，以及 IT 部门需要加密管理和合同保障的场合，请选 Cisco。如果是可信网络上的一间小会议室，所在组织使用 Google Workspace，在 Google Meet 或自己的 Zoom 账号上开会，并且有人乐意照管一台 Raspberry Pi，请选 Croom。",
      },
    ],
    chooseOther: [
      "您在 Webex 或 Microsoft Teams 上开会。这两者 Croom 都不能加入。",
      "您要装备一间大会议室，希望摄像头、音频和控制器是作为一个整体系统设计的。",
      "IT 部门要求加密的管理方式，并集中管理每一间会议室。",
      "您需要保修，并且需要会议室背后有厂商的支持团队。",
      "您希望可以选择把设备注册在本地，而不是云端。",
    ],
    chooseCroom: [
      "您的会议室小、预算也少，一台 Raspberry Pi 加上 USB 摄像头和全向麦克风扬声器就够用。",
      "贵组织使用 Google Workspace，并在 Google Meet 或您自己的 Zoom 账号上开会。",
      "您想要没有许可费、没有厂商账号的开源软件。",
      "您的会议室在您信任的网络上，而且团队里有人能安装和维护这套系统。",
    ],
    faq: [
      {
        q: "Croom 能加入 Webex 会议吗？",
        a: "不能。Webex 不支持。Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑，这样就可以有人用自己的电脑开 Webex 会议。",
      },
      {
        q: "Cisco Room Kit 设备必须使用 Webex 云吗？",
        a: "不一定。Cisco 的 Room Kit EQ 数据手册说，该设备可以在本地注册，也可以注册到 Webex 云，并列有在 Cisco Unified Communications Manager 上的原生注册。",
      },
      {
        q: "Cisco 会议室设备能加入 Zoom 和 Google Meet 会议吗？",
        a: "根据 Cisco 的帮助页面，可以。在 Control Hub 中启用后，Google Meet 通过 WebRTC 加入。Zoom 可以通过 SIP、通过 Zoom 的 Conference Room Connector 加入，或者在受支持的型号上以访客模式或登录模式加入。",
      },
      {
        q: "Croom 会议室和 Cisco 设备一样安全吗？",
        a: "不一样。Cisco 的数据手册列有通过 HTTPS 和 SSH 进行管理以及媒体加密。Croom 的会议室页面通过明文 HTTP 在本地网络上开放，只有 Settings 受 PIN 码保护，所以任何能访问设备的人都可以控制会议。请把 Croom 会议室放在您信任的网络上。",
      },
    ],
    sources: [
      {
        label: "Cisco：协作终端",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Cisco Room Kit EQ 数据手册",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Cisco Room Kit Pro G2 数据手册",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Webex 帮助：启用 WebRTC 和 CVI，从 Board、Desk 和 Room 系列加入 Microsoft Teams 会议",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Webex 帮助：启用 WebRTC，在 Board、Desk 和 Room 系列上加入 Google Meet 会议",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Webex 帮助：在 Board、Desk 和 Room 系列上启用 Zoom 会议",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Webex 帮助：Cisco 设备上的 Zoom Rooms 简介",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Webex 帮助：搭载 Microsoft Teams Rooms 的 Cisco 视频协作设备",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Webex 帮助：向工作空间添加共享设备和服务",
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
    title: "Croom 与 Neat 对比：该买一台 Neat Bar，还是自己搭建会议室？",
    metaTitle: "Croom 与 Neat Bar：买设备还是自己搭建？",
    description:
      "Neat 设备运行 Zoom Rooms、Teams Rooms 或 Google Meet，需要相应平台的许可。Croom 是运行在 Raspberry Pi 上的免费软件。一份坦诚的对比。",
    intro:
      "Neat 生产会议室设备，例如 Neat Bar，这些设备通过了 Zoom、Microsoft Teams 和 Google Meet 的认证。Croom 是免费的开源软件，用一台 Raspberry Pi 和您自己选的 USB 摄像头搭建会议室。一个是成品设备；另一个是要您自己运行的项目。",
    verdict:
      "如果您想要一款带保修的成品，运行您所用平台自己的会议室软件（包括 Microsoft Teams），Neat 设备是更省事的途径。Croom 没有许可费，每个部件都由您来选，但要您自己组装和维护，而且只能加入 Zoom 和 Google Meet。Croom 是一个年轻的项目，没有厂商支持，所以它适合喜欢动手折腾的团队，而不适合希望忘掉会议室存在的团队。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 上。",
        other: "硬件：视频条（video bar）、会议平板（board）和触控控制器，运行会议平台的会议室软件。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有账号，没有费用。",
        other: "需要购买硬件，外加平台的许可：Zoom Rooms 许可、Teams Rooms Basic 或 Pro，或者 Google Meet hardware 许可。Neat Open 不需要付费订阅。",
      },
      {
        criterion: "硬件",
        croom: "您自己选的部件：Raspberry Pi 4（4 GB）或 Pi 5，任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
        other: "Neat 自己的设备。按其介绍，Neat Bar 是面向中小型空间的会议室设备。",
      },
      {
        criterion: "会议平台",
        croom: "Zoom 和 Google Meet。",
        other: "通过 Google Meet、Microsoft Teams 和 Zoom 的认证，另有 Neat Open，可在不绑定单一视频平台的情况下使用。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams 会议",
        croom: "不支持。作为替代，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "Neat Bar 页面把 Android 版 Microsoft Teams Rooms 列为原生平台。",
        edge: "other",
      },
      {
        criterion: "使用自己的笔记本电脑",
        croom: "Laptop mode，通过 USB 切换器和会议室主机上的继电器实现。它会在这段时间内占住会议室的日历。",
        other: "通过 USB 的 BYOD 模式，以及 Neat Open，后者让人可以用笔记本电脑开会，同时使用设备的摄像头和音频。",
      },
      {
        criterion: "桌面控制器与门口显示屏",
        croom: "由会议室主机提供的桌上屏幕和门牌，可运行在第二台 Pi、平板或壁挂面板上。",
        other: "Neat Pad，一款专用触控控制器，也可以兼作会议室占用状态显示屏。",
      },
      {
        criterion: "管理与访问",
        croom: "由您自己托管的管理面板。会议室的页面通过明文 HTTP 对本地网络上的任何人开放；只有 Settings（设置）受 PIN 码保护。",
        other: "Neat Pulse，一项云管理服务：免费的 Starter 套餐包含自动更新、远程控制和审计日志；付费套餐包含单点登录和 API 访问。",
        edge: "other",
      },
      {
        criterion: "保修与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。",
        other: "Neat Bar 页面列明购买即附带一年保修。付费的 Neat Pulse 套餐增加优先支持；Pro 套餐还增加延长保修和硬件先行更换。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信。",
        other: "Neat Open 通过 Neat Pulse 配置。Zoom、Teams 和 Google Meet 设备使用相应平台的许可和管理工具。",
      },
    ],
    body: [
      { type: "h2", text: "它们各是什么" },
      {
        type: "p",
        text: "Neat 生产会议室的硬件：视频条、会议平板和 Neat Pad 触控控制器。Neat 说，它的设备通过了 Google Meet、Microsoft Teams 和 Zoom 的认证，并运行相应平台的会议室软件。Neat Open 则是另一种选择，面向不绑定某一个视频平台的会议室。Croom 只是软件。它运行在电视后面的 Raspberry Pi 上，搭配 USB 摄像头和全向麦克风扬声器，读取会议室的 Google Calendar，并在有人按下桌上屏幕的 Join now 时加入 Zoom 或 Google Meet 会议。",
      },
      { type: "h2", text: "真正的区别" },
      {
        type: "p",
        text: "Neat 设备是一家公司的一件产品。Croom 则是一组部件：一台 Pi、一个摄像头、一个全向麦克风扬声器、一台电视，也许再加上放在桌上的第二台带触摸屏的 Pi 和门口的一块面板。这些都由您来选，也由您来组装。Croom 的摄像头控制是基于 Logitech MeetUp 开发的，它对 LG 和 Samsung 电视的控制目前仅用模拟程序代替真电视做过测试。",
      },
      {
        type: "p",
        text: "平台也不同。Neat 设备可以运行 Microsoft Teams Rooms、Zoom Rooms 或 Google Meet。Croom 只能加入 Zoom 和 Google Meet，需要 Google Workspace，不支持 Teams 或 Webex。对于由其他账号主持的 Zoom 会议，贵组织需要自己的 Meeting SDK 应用通过 Zoom 的审核。",
      },
      {
        type: "p",
        text: "实话实说，Croom 是一个年轻的项目。它的会议室页面通过明文 HTTP 在本地网络上开放，只有 Settings 受 PIN 码保护，而且没有厂商支持，没有认证，也没有保修。Neat 销售的设备带有保修和一项管理服务 Neat Pulse。",
      },
      { type: "h2", text: "各自的成本构成" },
      {
        type: "p",
        text: "选择 Neat，您购买的是设备；Neat 的许可指南说，平台许可需要另外购买：每个空间一份 Zoom Rooms 许可、Teams Rooms Basic 或 Pro，或者 Google Meet hardware 许可。Neat Pulse 有免费的 Starter 套餐，也有提供更多支持的付费套餐。Neat Open 不需要付费订阅。选择 Croom，没有许可费。您购买部件，并花自己的时间安装、更新和维修会议室。",
      },
      { type: "h2", text: "谁该选哪个" },
      {
        type: "p",
        text: "如果您想装上一台设备、登录一下，并且有保修，请选 Neat。如果您喜欢自己动手搭东西，贵组织使用 Google Workspace，会议在 Google Meet 或您自己的 Zoom 账号上，并且可以接受会议室偶尔需要照看一下，请选 Croom。",
      },
    ],
    chooseOther: [
      "您想要带保修的成品设备，而不是一套零部件。",
      "贵组织在 Microsoft Teams 上开会，并想要一台 Teams Rooms 设备。",
      "您想要所用平台自己的认证会议室软件及其管理工具。",
      "您想要带审计日志的云管理，并在付费套餐中使用单点登录。",
      "团队里没有人有时间组装、安装和维护一套会议室系统。",
    ],
    chooseCroom: [
      "您想自己挑选并重复利用部件：一台 Raspberry Pi、一个 USB 摄像头和全向麦克风扬声器，以及已经挂在墙上的电视。",
      "您不想要任何平台的会议室许可，也不想为会议室系统注册厂商账号。",
      "贵组织使用 Google Workspace，并在 Google Meet 或您自己的 Zoom 账号上开会。",
      "您想要可以阅读和修改的开源软件。",
      "您的会议室在您信任的网络上，并且您能接受一个没有厂商支持的年轻项目。",
    ],
    faq: [
      {
        q: "Neat Bar 需要订阅吗？",
        a: "Neat 的页面说，它的设备需要会议平台的许可，需另行向 Zoom 或 Microsoft 购买；用于 Google Meet 时则需要 Google Meet hardware 许可。Neat Pulse Starter 是免费的，Neat 还说 Neat Open 不需要付费订阅。",
      },
      {
        q: "Croom 通过了 Zoom 或 Google Meet 的认证吗？",
        a: "没有。Croom 是一个独立的开源项目。它通过 Zoom 的 Meeting SDK 加入 Zoom，以已登录的 Google Workspace 用户身份加入 Google Meet，没有获得这两家公司的任何认证。",
      },
      {
        q: "Croom 怎么安装？",
        a: "在 Raspberry Pi OS 的终端里安装：克隆代码仓库，复制并编辑一份会议室配置文件，然后运行安装程序。之后，设置、更新和回滚都在桌上屏幕上进行，受 PIN 码保护。如果您对终端感到陌生，成品设备是更好的选择。",
      },
      {
        q: "Croom 能像运行 Teams Rooms 的 Neat 设备那样加入 Microsoft Teams 会议吗？",
        a: "不能。Croom 不支持 Teams。遇到这类会议，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
      },
    ],
    sources: [
      { label: "Neat：首页和设备系列", url: "https://neat.no/" },
      { label: "Neat Bar 产品页面", url: "https://neat.no/bar/" },
      { label: "Neat Pulse 套餐", url: "https://neat.no/pulse/" },
      {
        label: "Neat 专用平台许可指南",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "适用于 Google Meet 的 Neat", url: "https://neat.no/google-meet/" },
      { label: "Neat 支持：Neat Open 概览", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },
];
