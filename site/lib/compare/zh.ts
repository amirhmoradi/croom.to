import type { Comparison } from "./types";

// Simplified Chinese comparison pages (zh), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Comparative advertising: the translation says neither more nor less than the English
// about another product. The table rows, the advantages, the sources and the date are the same.
// The product's screens are in English: the names of buttons and screens stay as they are written there.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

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
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "Zoom 的会议室软件，运行在 Zoom Rooms 专用设备上，或运行在 Windows 或 Mac 电脑上，并配有控制器。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "每间会议室一份 Zoom Rooms 许可，按月或按年计费。Zoom 提供 30 天试用。",
        edge: "croom",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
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
        croom: "Google Calendar，可在会议室的屏幕上预订。Microsoft 365 的会议室邮箱只能读取，而且这一点仅用模拟程序测试过。",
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
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "Zoom 的商业产品，设有硬件认证计划。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信。",
        other: "会议室在 Zoom 网页门户中添加和管理，归属于您的 Zoom 账号。",
      },
    ],
    chooseOther: [
      "您的会议经常由其他组织在 Zoom、Teams 或 Webex 上主持，而会议室必须能从日历邀请直接加入。",
      "您的会议室日历在 Microsoft 365 或 Exchange 中。Croom 只能读取 Microsoft 365 的会议室邮箱，而且还没有用真实的邮箱试过。",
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
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "由 Google 的硬件合作伙伴提供、运行 Google Meet 的会议室设备，每台都带有 Google 的许可。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "每台设备一份 Meet hardware 许可，按一年期出售，需在 Google Workspace 订阅之外另行购买。",
        edge: "croom",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
        other: "Google 列出的合作伙伴所提供的 Google Meet 兼容设备：Asus、Logitech、Neat 和 HP Poly。",
      },
      {
        criterion: "Google Workspace",
        croom: "Google Meet 和预订需要它：每间会议室一个 Google Workspace 用户，以及一个资源日历。",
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
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "Google Workspace 的一款商业产品，运行在 Google 指明的硬件合作伙伴的设备上。",
        edge: "other",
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
        a: "部分可以。会议室用一个 Zoom Meeting SDK 应用的密钥加入 Zoom，也能读取 Microsoft 365 的会议室日历。加入 Google Meet 和在会议室的屏幕上预订则需要 Google：每间会议室一个 Google Workspace 用户和一个资源日历。",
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
      "对于使用 Microsoft 365 的组织，Teams Rooms 是合适的工具。它原生加入 Teams 会议，读取 Exchange 会议室日历，还能以访客身份加入 Zoom、Webex 和 Google Meet 会议。Croom 不能加入 Teams，对 Microsoft 365 的会议室日历也只能读取：无法在其中预订。只有当组织使用 Google Workspace、在 Zoom 或 Meet 上开会，并且愿意自己维护一个年轻的开源项目时，Croom 才是合理的选择。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "Microsoft 面向 Teams 的会议室软件，运行在带触控控制台的 Windows 计算模块、Android 设备或 Surface Hub 上。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "每台共享会议设备都需要一份 Teams Rooms 许可。Basic 随认证系统提供，无需额外费用，最多用于 25 间会议室。Pro 是按会议室付费的许可，按年支付。",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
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
        croom: "Google Calendar，可在会议室的屏幕上预订。Microsoft 365 的会议室邮箱只能读取，而且这一点仅用模拟程序测试过。",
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
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "Microsoft 的 Teams Devices Certification Program 涵盖硬件设计和性能，包括安全性、音频和视频质量。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信。",
        other: "设备用它的资源账号登录 Microsoft 365，并且需要能通过网络访问 Microsoft 的服务。",
      },
    ],
    chooseOther: [
      "贵组织在 Microsoft Teams 上开会。Croom 不能加入 Teams 会议。",
      "您的会议室日历在 Exchange 或 Microsoft 365 中。Croom 只能读取 Microsoft 365 的会议室邮箱，而且还没有用真实的邮箱试过。",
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
        a: "部分支持。会议室可以读取 Microsoft 365 的会议室邮箱：它会显示预订，并加入其中带有 Zoom 或 Google Meet 链接的会议。它不能在这个日历中预订；只带 Teams 链接的预订会显示出来，但不会加入。这一点仅用模拟程序测试过，尚未用真实的租户测试。",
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
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "软硬件一体：套件包含编解码器、摄像头和 Room Navigator 触控控制器，运行 Cisco RoomOS。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "需要购买硬件。Cisco 的数据手册列出部分软件选项需单独订购，而 Zoom 的登录模式需要 Zoom Rooms 订阅。",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器。基于 Logitech MeetUp 开发。",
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
        croom: "Google Calendar，可在会议室的屏幕上预订。Microsoft 365 的会议室邮箱只能读取，而且这一点仅用模拟程序测试过。",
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
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "在我们读过数据手册的套件上，提供一年有限保修，以及 Cisco Support。",
        edge: "other",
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
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "硬件：视频条（video bar）、会议平板（board）和触控控制器，运行会议平台的会议室软件。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "需要购买硬件，外加平台的许可：Zoom Rooms 许可、Teams Rooms Basic 或 Pro，或者 Google Meet hardware 许可。Neat Open 不需要付费订阅。",
      },
      {
        criterion: "硬件",
        croom: "您自己选的部件：Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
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
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "Neat Bar 页面列明购买即附带一年保修。付费的 Neat Pulse 套餐增加优先支持；Pro 套餐还增加延长保修和硬件先行更换。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信。",
        other: "Neat Open 通过 Neat Pulse 配置。Zoom、Teams 和 Google Meet 设备使用相应平台的许可和管理工具。",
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
        a: "在会议室主机的终端里安装：一条命令，然后重启。之后电视会显示会议室页面的地址，其余的事情在手机或桌上屏幕上完成，受 PIN 码保护。如果您对终端感到陌生，成品设备是更好的选择。",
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
