import type { Comparison } from "./types";

// Simplified Chinese comparison pages (zh), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Comparative advertising: the translation says neither more nor less than the English
// about another product. The table rows, the advantages, the sources and the date are the same.
// The product's screens are in English: the names of buttons and screens stay as they are written there.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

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
        croom: "Webex：不支持。Teams：通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "Zoom Rooms 套餐中列有加入 Teams 和 Webex 会议。功能说明文章中，两者都列有 SIP 和电话方式，Teams 还列有网页客户端方式。",
        edge: "other",
      },
      {
        criterion: "日历",
        croom: "Google Calendar 或 Microsoft 365 的会议室邮箱，可在会议室的屏幕上预订。Microsoft 365 这条途径仅用模拟程序测试过。",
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
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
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
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过）。",
        other: "会议室在 Zoom 网页门户中添加和管理，归属于您的 Zoom 账号。",
      },
    ],
    chooseOther: [
      "您的会议经常由其他组织在 Zoom、Teams 或 Webex 上主持，而会议室必须能从日历邀请直接加入。",
      "您的会议室日历在 Microsoft 365 或 Exchange 中。Croom 可以读取 Microsoft 365 的会议室邮箱并在其中预订，但还没有用真实的邮箱试过。",
      "您想要认证硬件、有厂商为产品负责，并能集中管理许多会议室。",
      "您的安全策略不允许无需登录就能使用的会议室控制页面，或者要求证书由贵组织管理的证书颁发机构签发。",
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
        croom: "Webex：不支持。Teams：通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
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
      "您的安全策略不允许无需登录就能使用的会议室控制页面，或者要求证书由贵组织管理的证书颁发机构签发。",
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
        a: "部分可以。会议室用一个 Zoom Meeting SDK 应用的密钥加入 Zoom，也能读取 Microsoft 365 的会议室日历并在其中预订，不过这一点仅用模拟程序测试过。它也加入您指定的服务器上的 Jitsi Meet，这不需要 Google 账号（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过）。加入 Google Meet 则需要 Google：每间会议室一个 Google Workspace 用户。",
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
      "Teams Rooms 运行在认证设备上，需要 Basic 或 Pro 许可，可加入 Teams、Zoom、Webex 和 Meet。Croom 免费，它加入 Teams 的功能仅用模拟程序测试过。",
    intro:
      "Microsoft Teams Rooms 是 Microsoft 面向 Teams 会议的会议室系统，运行在经过认证的 Windows 或 Android 设备上，需要 Teams Rooms 许可。Croom 是免费的开源软件，运行在 Raspberry Pi 上，可加入 Zoom 和 Google Meet。简短的回答是：如果您的会议在 Teams 上，Croom 目前无法取代 Teams Room。",
    verdict:
      "对于使用 Microsoft 365 的组织，Teams Rooms 是合适的工具。它原生加入 Teams 会议，读取 Exchange 会议室日历，还能以访客身份加入 Zoom、Webex 和 Google Meet 会议。Croom 只能通过 Azure Communication Services 以外部参会者身份加入 Teams，还从未在真实的会议中试过；它的 Microsoft 365 日历（读取会议室邮箱并在其中预订）也还没有用真实的租户试过。只有当组织使用 Google Workspace、在 Zoom 或 Meet 上开会，并且愿意自己维护一个年轻的开源项目时，Croom 才是合理的选择。",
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
        croom: "通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
        croom: "Google Calendar 或 Microsoft 365 的会议室邮箱，可在会议室的屏幕上预订。Microsoft 365 这条途径仅用模拟程序测试过。",
        other: "会议室资源账号上的 Exchange Online 会议室邮箱。Exchange Server 需要混合配置。",
      },
      {
        criterion: "管理与安全",
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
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
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过）。",
        other: "设备用它的资源账号登录 Microsoft 365，并且需要能通过网络访问 Microsoft 的服务。",
      },
    ],
    chooseOther: [
      "贵组织在 Microsoft Teams 上开会。Croom 只能通过您自己开通的服务以外部参会者身份加入 Teams 会议，从未在真实的会议中试过。",
      "您的会议室日历在 Exchange 或 Microsoft 365 中。Croom 可以读取 Microsoft 365 的会议室邮箱并在其中预订，但还没有用真实的邮箱试过。",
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
        a: "只能通过您的组织自己开通并付费的 Azure Communication Services：会议室以外部参会者身份加入，前提是会议的主办组织允许访客加入。这一点仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑，并在这段时间内占住会议室的日历。",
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
        a: "部分支持。会议室可以读取 Microsoft 365 的会议室邮箱：它会显示预订，并加入其中带有 Zoom 或 Google Meet 链接的会议。获准写入该邮箱后，它可以在自己的屏幕上向这个日历预订。只带 Teams 链接的预订，在会议室加入 Teams 时会加入，否则只显示出来，不会加入。这一点仅用模拟程序测试过，尚未用真实的租户测试。",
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
      "对于较大的会议室、多平台混用的环境，以及需要集中管理、加密的管理方式和保修的 IT 团队，Cisco 的设备是合适的选择。Croom 能满足一间使用 Google Workspace、在 Zoom 或 Google Meet 上开会的小会议室，代价是零部件的费用和您自己的时间。Croom 不能加入 Webex，只能通过您自己开通的服务加入 Teams 且从未在真实的会议中试过，没有厂商支持，而且是一个年轻的项目。",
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
        croom: "通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
        croom: "Google Calendar 或 Microsoft 365 的会议室邮箱，可在会议室的屏幕上预订。Microsoft 365 这条途径仅用模拟程序测试过。",
        other: "Google Calendar、Microsoft Exchange 或 Office 365，通过 Cisco 的 Hybrid Calendar。",
        edge: "other",
      },
      {
        criterion: "注册到哪里",
        croom: "不注册到任何地方。没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过）。",
        other: "注册到 Webex 云，或在本地注册到 Cisco Unified Communications Manager。",
      },
      {
        criterion: "管理与安全",
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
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
      "您在 Webex 或 Microsoft Teams 上开会。Croom 不能加入 Webex，它加入 Teams 的功能从未在真实的会议中试过。",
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
        a: "不一样。Cisco 的数据手册列有通过 HTTPS 和 SSH 进行管理以及媒体加密。Croom 的会议室页面在本地网络上开放，无需登录，只有 Settings 受 PIN 码保护，所以任何能访问设备的人都可以控制会议。Croom 也通过 HTTPS 提供这些页面，使用会议室自己的证书颁发机构签发的证书，每块屏幕都要设置成信任这个机构，而且这一点尚未在真实设备上试过。请把 Croom 会议室放在您信任的网络上。",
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
      "如果您想要一款带保修的成品，运行您所用平台自己的会议室软件（包括 Microsoft Teams），Neat 设备是更省事的途径。Croom 没有许可费，每个部件都由您来选，但要您自己组装和维护，而且只能加入 Zoom、Google Meet、您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过），以及通过您自己开通的服务加入的 Teams（仅用模拟程序测试过）。Croom 是一个年轻的项目，没有厂商支持，所以它适合喜欢动手折腾的团队，而不适合希望忘掉会议室存在的团队。",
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
        croom: "Zoom、Google Meet，以及您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过），以及通过您自己设置的 Azure Communication Services 加入的 Microsoft Teams（仅用模拟程序测试过）。",
        other: "通过 Google Meet、Microsoft Teams 和 Zoom 的认证，另有 Neat Open，可在不绑定单一视频平台的情况下使用。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams 会议",
        croom: "通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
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
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信。",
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
        a: "只能通过您的组织自己开通并付费的 Azure Communication Services：会议室以外部参会者身份加入，前提是会议的主办组织允许访客加入。这一点仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom 与 Logitech Rally Bar 对比：该买一台视频条，还是用 Raspberry Pi 自建会议室？",
    metaTitle: "Croom 与 Logitech Rally Bar：视频条还是 Raspberry Pi？",
    description:
      "Logitech Rally Bar 视频条通过了 Microsoft Teams、Zoom 和 Google Meet 的认证。Croom 是运行在 Raspberry Pi 上的免费软件，可加入 Zoom 和 Meet。",
    intro:
      "Logitech 的 Rally Bar 系列是一组一体式视频条（video bar）：Rally Bar Huddle 面向讨论室（huddle room）和小型会议室，Rally Bar 和 Rally Bar 2 面向中型到大型会议室。Logitech 把 CollabOS 称为其设备的统一操作系统。Croom 是免费的开源软件，用一台 Raspberry Pi 和您自己选的 USB 摄像头、全向麦克风扬声器搭建会议室。",
    verdict:
      "如果您想要一台成品设备，内置摄像头、麦克风和扬声器，通过了 Microsoft Teams、Zoom 和 Google Meet 的认证，并带有两年保修和云管理，Rally Bar 是更省事的途径。Croom 没有许可费，运行在您自己选的部件上，但要您自己安装和维护，而且只能加入 Zoom、Google Meet、您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过），以及通过您自己开通的服务加入的 Teams（仅用模拟程序测试过）。Croom 是一个年轻的项目，没有厂商支持，所以它适合喜欢动手折腾的团队，而不适合希望忘掉会议室存在的团队。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "硬件：一体式视频条，带摄像头、麦克风和扬声器。Logitech 把 CollabOS 称为其设备的统一操作系统。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "需要购买硬件。Logitech 说，Rally Bar Huddle 配置为 Microsoft Teams Rooms、Zoom Rooms 或 Google Meet 时需要平台许可，在 BYOD 模式下则不需要。",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器。基于 Logitech MeetUp 开发。",
        other: "Logitech 自己的视频条：Rally Bar Huddle 面向讨论室和小型会议室，Rally Bar 和 Rally Bar 2 面向中型到大型会议室。",
      },
      {
        criterion: "会议平台",
        croom: "Zoom、Google Meet，以及您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过），以及通过您自己设置的 Azure Communication Services 加入的 Microsoft Teams（仅用模拟程序测试过）。",
        other: "Rally Bar 2 页面说，它通过了认证，可用于 Microsoft Teams、Zoom 和 Google Meet。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams 会议",
        croom: "通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "Rally Bar 2 页面把 Microsoft Teams Rooms 列在它的平台之中。这款视频条配置成基于 PC 的会议室系统，或基于 Android 的会议室系统。",
        edge: "other",
      },
      {
        criterion: "使用自己的笔记本电脑",
        croom: "Laptop mode，通过 USB 切换器和会议室主机上的继电器实现。它会在这段时间内占住会议室的日历。",
        other: "Rally Bar 2 有 BYOD 模式。Rally Bar Huddle 接到会议室的 PC 或笔记本电脑上，充当它的摄像头、麦克风和扬声器。",
      },
      {
        criterion: "桌面控制器与门口显示屏",
        croom: "由会议室主机提供的桌上屏幕和门牌，可运行在第二台 Pi、平板或壁挂面板上。",
        other: "触控控制器 Tap IP，以及日程面板 Tap Scheduler，后者带有彩色 LED 灯，在远处就能看出会议室是否空闲。",
      },
      {
        criterion: "管理与访问",
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
        other: "Logitech Sync，一个云平台。监控、设置和更新包含在随购买附带的套餐中；远程访问设备的屏幕和邮件提醒则需要付费的服务套餐。",
        edge: "other",
      },
      {
        criterion: "保修与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "标准的两年保修，以及工作时间内的服务台支持。Select 服务套餐按会议室、按年付费，增加全天候（24/7）支持，并在可行的情况下提供下一个工作日更换。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信。",
        other: "设备通过云平台 Logitech Sync 管理。Logitech 说，配置为 Teams Rooms、Zoom Rooms 或 Google Meet 的 Rally Bar Huddle 还需要相应平台的许可。",
      },
    ],
    chooseOther: [
      "您想要一台内置摄像头、麦克风和扬声器的成品设备，而不是一套零部件。",
      "贵组织在 Microsoft Teams 上开会，并想要一台 Teams Rooms 设备。",
      "您想要所用平台自己的认证会议室软件，运行在带两年保修的硬件上。",
      "您想要云管理，以及提供全天候支持的付费服务套餐。",
      "您的安全策略不允许无需登录就能使用的会议室控制页面，或者要求证书由贵组织管理的证书颁发机构签发。",
    ],
    chooseCroom: [
      "您已经有 USB 摄像头和全向麦克风扬声器，例如 Logitech MeetUp，想在它后面接上一台 Raspberry Pi。",
      "您不想要任何平台的会议室许可，也不想为会议室系统注册厂商账号。",
      "贵组织使用 Google Workspace，并在 Google Meet 或您自己的 Zoom 账号上开会。",
      "您想要可以阅读和修改的开源软件。",
      "您的会议室在您信任的网络上，并且您能接受一个没有厂商支持的年轻项目。",
    ],
    faq: [
      {
        q: "Logitech Rally Bar 需要许可吗？",
        a: "Logitech 的 Rally Bar Huddle 页面说，把这款视频条配置为第三方视频会议服务（例如 Microsoft Teams Rooms、Zoom Rooms 或 Google Meet）时需要平台许可，而在 BYOD 模式下不需要额外的许可。Logitech Sync 的基础套餐随购买附带。",
      },
      {
        q: "Croom 能用 Logitech 的摄像头吗？",
        a: "能，通过 USB。Croom 是基于 Logitech MeetUp 开发的；任何 USB 摄像头和全向麦克风扬声器都能入会。Croom 不运行在 Rally Bar 上：它运行在摄像头旁边的 Raspberry Pi 或 PC 上。把 Rally Bar 当作 USB 摄像头使用，还没有配合 Croom 试过。",
      },
      {
        q: "CollabOS 是什么？",
        a: "Logitech 把 CollabOS 称为其设备的统一操作系统。它的页面说，CollabOS 把视频、音频、触控面板和传感器统一起来，并把它的取景和降噪功能称为 RightSight 2 和 RightSound 2。Croom 没有与之对等的东西：摄像头的取景靠桌上屏幕上的预设位来调整，它的自动取景仅用模拟程序测试过。",
      },
      {
        q: "Croom 能像运行 Teams Rooms 的 Rally Bar 那样加入 Microsoft Teams 会议吗？",
        a: "只能通过您的组织自己开通并付费的 Azure Communication Services：会议室以外部参会者身份加入，前提是会议的主办组织允许访客加入。这一点仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
    title: "Croom 与 Poly Studio X 对比：Raspberry Pi 会议室能成为 HP 视频条的合理替代方案吗？",
    metaTitle: "Croom 与 Poly Studio X：开源会议室对比",
    description:
      "HP Poly Studio X 视频条内置 Teams、Zoom 和 Google Meet 应用，需要相应服务商的许可。Croom 免费，可加入 Zoom 和 Meet。",
    intro:
      "Poly Studio X 是 HP 的一体式视频条（video bar）系列：Studio X32 面向小型会议室，X52 面向中型会议室，X72 面向大型会议室，每款都内置摄像头、麦克风、扬声器和视频应用。Croom 是免费的开源软件，用一台 Raspberry Pi 和您自己选的 USB 摄像头、全向麦克风扬声器搭建会议室。",
    verdict:
      "如果您想要一台通过 Microsoft Teams、Zoom 和 Google Meet 认证的成品设备，背后有云管理和厂商的支持套餐，Poly Studio X 视频条是更好的选择。Croom 没有许可费，运行在您自己选的部件上，但要您自己安装和维护，而且只能加入 Zoom、Google Meet、您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过），以及通过您自己开通的服务加入的 Teams（仅用模拟程序测试过）。Croom 是一个年轻的项目，没有厂商支持；由其他账号主持的 Zoom 会议，需要您自己的 Meeting SDK 应用先获得 Zoom 的批准。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "硬件：HP 以 Poly 品牌推出的一体式视频条，内置摄像头、麦克风、扬声器和视频应用。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "需要购买硬件。HP 的指南说，使用 Teams Rooms、Zoom Rooms 或 Google Meet 这类服务商模式，需要按该服务商的要求准备账号和许可。",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
        other: "HP 自己的视频条：Studio X32 面向讨论室或小型会议室，X52 面向中型会议室，X72 面向大型会议室，搭配 TC8 或 TC10 触控控制器。",
      },
      {
        criterion: "会议平台",
        croom: "Zoom、Google Meet，以及您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过），以及通过您自己设置的 Azure Communication Services 加入的 Microsoft Teams（仅用模拟程序测试过）。",
        other: "每款视频条的页面都把它列为通过 Microsoft Teams、Zoom 和 Google Meet 认证。HP 的指南还提到 Dialpad、GoToRoom、RingCentral Rooms 和 Tencent，但并非每套系统上都全有。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams 会议",
        croom: "通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "Microsoft Teams Rooms 是 HP 指南中的服务商模式之一。",
        edge: "other",
      },
      {
        criterion: "SIP 和 H.323 通话",
        croom: "不支持。",
        other: "默认的 Poly Video Mode 通过 SIP 和 H.323 提供基于标准的视频会议。",
        edge: "other",
      },
      {
        criterion: "使用自己的笔记本电脑",
        croom: "Laptop mode，通过 USB 切换器和会议室主机上的继电器实现。它会在这段时间内占住会议室的日历。",
        other: "Poly Device Mode：通过 USB 连接的笔记本电脑把视频条当作外接的摄像头、麦克风和扬声器使用。",
      },
      {
        criterion: "桌面控制器与门口显示屏",
        croom: "由会议室主机提供的桌上屏幕和门牌，可运行在第二台 Pi、平板或壁挂面板上。",
        other: "TC10 触控控制器。与视频系统配对时，它用来控制会议室；单独装在会议室外面时，它运行 Zoom Rooms Scheduler 或 Microsoft Teams 面板。",
      },
      {
        criterion: "管理与访问",
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
        other: "HP Poly Lens，一项云服务：在一处完成 HP Poly 设备的资产清点、监控、故障排查和软件更新，并支持单点登录。",
        edge: "other",
      },
      {
        criterion: "保修与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "HP 出售 HP Poly+ 支持服务，包含 24x7 技术支持和硬件先行更换。我们读到的页面没有写明保修期限。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信。",
        other: "系统注册到云端的 HP Poly Lens。用于 Google Meet 时，按 HP 的指南，系统要在 Google Workspace 的管理门户中注册。",
      },
    ],
    chooseOther: [
      "您想要一台大小与会议室相称的成品视频条，而不是一套零部件。",
      "贵组织在 Microsoft Teams 上开会，或者会议室必须能发起 SIP 或 H.323 通话。",
      "您想要所用平台自己的认证会议室软件及其管理工具。",
      "您想用云端管理每一台设备，并且想要厂商提供的、含硬件更换的支持套餐。",
      "团队里没有人有时间组装、安装和维护一套会议室系统。",
    ],
    chooseCroom: [
      "您的会议室不大，一台 Raspberry Pi 加上 USB 摄像头和全向麦克风扬声器就够用。",
      "贵组织使用 Google Workspace，并在 Google Meet 或您自己的 Zoom 账号上开会。",
      "您不想要任何平台的会议室许可，也不想为会议室系统注册厂商账号。",
      "您想要可以阅读和修改的开源软件，并且愿意自己维护它。",
    ],
    faq: [
      {
        q: "Poly Studio X 需要许可吗？",
        a: "HP 的 Poly Partner Mode 指南说，要在第三方服务商模式（例如 Teams Rooms、Zoom Rooms 或 Google Meet）下使用系统，您必须按该服务商的要求拥有账号和许可。对于 Google Meet，指南说您需要一个带有 Google Meet 许可的 Google Workspace 账号。系统默认设为 Poly Video Mode。",
      },
      {
        q: "Poly Studio X 能加入 Zoom、Teams 和 Google Meet 吗？",
        a: "每款 Studio X 的页面都把该视频条列为通过 Microsoft Teams、Zoom 和 Google Meet 认证；Studio X32 页面说，云视频应用是内置的，不需要 PC 或单独的网关。HP 的指南介绍了在初次设置时选择一家服务商，以后在系统的网页界面中更改，更改后系统会重启。",
      },
      {
        q: "Croom 通过了 Zoom 或 Google Meet 的认证吗？",
        a: "没有。Croom 是一个独立的开源项目。它通过 Zoom 的 Meeting SDK 加入 Zoom，以已登录的 Google Workspace 用户身份加入 Google Meet，没有获得这两家公司的任何认证。",
      },
      {
        q: "Croom 能发起 SIP 或 H.323 通话吗？",
        a: "不能。Croom 只能加入 Zoom 和 Google Meet 会议，以及您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过），以及通过您自己设置的 Azure Communication Services 加入的 Microsoft Teams（仅用模拟程序测试过）。对于其他任何通话，在装有相应 USB 切换器的会议室里，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
    title: "Croom 与 Yealink MeetingBar 对比：买一台通过 Teams 或 Zoom 认证的视频条，还是自己搭建开源会议室？",
    metaTitle: "Croom 与 Yealink MeetingBar：一份公正的对比",
    description:
      "Yealink MeetingBar 视频条通过了 Microsoft Teams 和 Zoom 的认证，运行 Android。Croom 是运行在 Raspberry Pi 上的免费软件，可加入 Zoom 和 Google Meet。",
    intro:
      "Yealink 的 MeetingBar 是基于 Android 的一体式视频条（video bar）系列：MeetingBar A40 面向小型会议室，A50 面向中型到大型会议室，两者都作为 Android 版 Microsoft Teams Rooms 设备出售，A40 还作为 Zoom Rooms 专用设备出售。Croom 是免费的开源软件，用一台 Raspberry Pi 和您自己选的 USB 摄像头、全向麦克风扬声器搭建会议室。",
    verdict:
      "如果贵组织在 Microsoft Teams 上开会，或者想要一台带两年硬件保修、通过认证的 Zoom Rooms 成品设备，MeetingBar 是更好的选择。Croom 适合使用 Google Workspace、在 Google Meet 或自己的 Zoom 账号上开会的小团队：我们读到的 MeetingBar 页面把 Microsoft Teams 和 Zoom 列为平台，没有提到 Google Meet。Croom 是一个年轻的项目，没有厂商支持，要您自己安装和维护。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），由您安装在电视后面的 Raspberry Pi 或 PC 上。",
        other: "硬件：基于 Android 13 的一体式视频条，作为 Android 版 Microsoft Teams Rooms 设备或 Zoom Rooms 专用设备出售。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "需要购买硬件。Yealink 的操作说明页面说，Zoom Rooms 和 Microsoft Teams Rooms 都需要相应平台的许可。",
      },
      {
        criterion: "硬件",
        croom: "Raspberry Pi 4（4 GB）或 Pi 5，或者 PC，后者的安装仅在容器中验证过。任何 USB 摄像头和全向麦克风扬声器，任何 HDMI 屏幕。",
        other: "Yealink 自己的视频条：MeetingBar A40 面向小型会议室，A50 面向中型到大型会议室，搭配 CTP25 触控控制台。",
      },
      {
        criterion: "Microsoft Teams 会议",
        croom: "通过 Azure Communication Services 以外部参会者身份加入，这项服务由您的组织自己开通并付费；前提是会议的主办组织允许访客加入。仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode（笔记本模式）把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
        other: "A40 和 A50 作为 Android 版 Microsoft Teams Rooms 设备出售。Yealink 说，A40 及其 CTP25 控制台通过了 Microsoft Teams 的认证。",
        edge: "other",
      },
      {
        criterion: "Zoom 会议",
        croom: "通过 Zoom 的 Meeting SDK 加入。您自己 Zoom 账号下的会议可以加入。由其他账号主持的会议，需要您自己的 Meeting SDK 应用通过 Zoom 的审核。",
        other: "MeetingBar A40 还作为 Zoom Rooms 专用设备出售，Yealink 说它通过了 Zoom 的认证。",
        edge: "other",
      },
      {
        criterion: "Google Meet 会议",
        croom: "会议室以自己的 Google Workspace 用户身份登录后加入，可在桌上操作静音、摄像头、字幕、布局、聊天和主持人操作。",
        other: "我们读到的 MeetingBar 页面没有提到 Google Meet。对于其他会议应用，Yealink 给出的办法是 BYOD 模式：由笔记本电脑进行通话，把视频条当作它的摄像头和音频设备。",
      },
      {
        criterion: "SIP 和 H.323 通话",
        croom: "不支持。",
        other: "General Mode 可以拨打和接听 SIP 和 H.323 通话。Yealink 列出它适用于 MeetingBar A10、A30 和 A40，以及 MeetingBoard 系列。",
        edge: "other",
      },
      {
        criterion: "使用自己的笔记本电脑",
        croom: "Laptop mode，通过 USB 切换器和会议室主机上的继电器实现。它会在这段时间内占住会议室的日历。",
        other: "有线 BYOD 模式：用 USB-C 线连接的笔记本电脑把视频条当作摄像头、麦克风和扬声器使用。",
      },
      {
        criterion: "桌面控制器与门口显示屏",
        croom: "由会议室主机提供的桌上屏幕和门牌，可运行在第二台 Pi、平板或壁挂面板上。",
        other: "CTP25 触控控制台，放在桌上或装在墙上。Yealink 的产品列表中还有 RoomPanel E2，一款会议室日程面板。",
      },
      {
        criterion: "管理与访问",
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
        other: "Yealink Management Cloud Service，或者平台自己的控制台，例如 Teams 管理中心：批量固件更新、邮件告警和定时任务。",
        edge: "other",
      },
      {
        criterion: "保修与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "按 Yealink 面向其 Teams 和 Zoom 会议室系统的 PrimeCare 页面所述，默认提供两年硬件保修。PrimeCare 在部分地区由认证合作伙伴转售，增加优先支持和下一个工作日更换。",
        edge: "other",
      },
      {
        criterion: "账号与服务器",
        croom: "没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过）。",
        other: "Yealink Management Cloud Service 运行在 Microsoft Azure 上。配置为 Teams Rooms 或 Zoom Rooms 的视频条，要在相应平台上登录或激活。",
      },
    ],
    chooseOther: [
      "贵组织在 Microsoft Teams 上开会。Croom 只能通过您自己开通的服务以外部参会者身份加入 Teams 会议，从未在真实的会议中试过。",
      "您想要一台通过认证的 Zoom Rooms 专用设备，而不是一间靠您自己提交的 SDK 应用加入 Zoom 的会议室。",
      "您想要带两年硬件保修的成品设备，而不是一套零部件。",
      "会议室必须能发起 SIP 或 H.323 通话。",
      "您的安全策略不允许无需登录就能使用的会议室控制页面，或者要求证书由贵组织管理的证书颁发机构签发。",
    ],
    chooseCroom: [
      "贵组织使用 Google Workspace，并在 Google Meet 上开会，而我们读到的 MeetingBar 页面没有提到 Google Meet。",
      "您不想要任何平台的会议室许可，也不想为会议室系统注册厂商账号。",
      "您想使用已有的或可以自由选择的 Raspberry Pi、USB 摄像头和全向麦克风扬声器。",
      "您想要可以阅读和修改的开源软件，并且愿意自己维护它。",
    ],
    faq: [
      {
        q: "Yealink MeetingBar 需要许可吗？",
        a: "Yealink 关于连接其设备的操作说明页面说，Zoom Rooms 和 Microsoft Teams Rooms 都需要相应平台的专门许可：一份 Zoom Rooms 许可，或者一份从 Microsoft 365 管理中心获取的 Microsoft Teams Rooms 许可。",
      },
      {
        q: "MeetingBar 能加入 Google Meet 吗？",
        a: "我们读到的 MeetingBar A40 和 A50 页面提到了 Microsoft Teams 和 Zoom，没有提到 Google Meet。对于第三方会议应用，Yealink 的 A50 页面给出的办法是 BYOD 模式：把笔记本电脑接到视频条上，打开应用，再把视频条选为音频和视频设备。",
      },
      {
        q: "Croom 通过了 Zoom 或 Google Meet 的认证吗？",
        a: "没有。Croom 是一个独立的开源项目。它通过 Zoom 的 Meeting SDK 加入 Zoom，以已登录的 Google Workspace 用户身份加入 Google Meet，没有获得这两家公司的任何认证。",
      },
      {
        q: "Croom 能像 MeetingBar 那样加入 Microsoft Teams 会议吗？",
        a: "只能通过您的组织自己开通并付费的 Azure Communication Services：会议室以外部参会者身份加入，前提是会议的主办组织允许访客加入。这一点仅用模拟程序测试过，从未在真实的 Teams 会议中试过。其他情况下，Laptop mode 会把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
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
    title: "Croom 与 Joan 对比：要一块会议室预订显示屏，还是一套带门牌的会议室系统？",
    metaTitle: "Croom 与 Joan：会议室预订显示屏，还是会议室系统？",
    description:
      "Joan 是会议室预订平台，配有电子纸门口显示屏，每台设备需要订阅。Croom 是免费的会议室系统，它的门牌可在 Google Calendar 中预订。",
    intro:
      "Joan 是一个办公场所平台，用来预订会议室、工位、停车位和资产，并有自己的电子纸（ePaper）显示屏，装在会议室门口。它的页面介绍的是预订和显示屏，没有介绍摄像头，也没有介绍加入视频通话的方式。Croom 是免费的开源软件，在会议室的电视上开会，同时也提供门牌。所以本页比较的是 Croom 的一部分，即它的门牌和预订，与 Joan 的本职功能。",
    verdict:
      "单就预订而言，Joan 能做的比 Croom 多得多。它与 Google Workspace、Microsoft 365 和 Exchange 同步，释放没有人签到的会议室，显示使用情况分析，它的电子纸显示屏靠电池运行，不用接线。Croom 的门牌只是会议室主机提供的一个页面。它可以在 Google 日历中预订，也可以在 Microsoft 365 的会议室邮箱中预订（后者还没有用真实的租户试过），显示在由您自己提供并供电的屏幕上，并且在本地网络上开放，无需登录。如果您想从一个由您自己托管的免费项目中，同时得到会议室的视频系统和门牌，并且能接受一个没有厂商支持的年轻项目，Croom 就是合理的选择。",
    table: [
      {
        criterion: "它是什么",
        croom: "开源软件（Apache License 2.0），用于电视后面的会议室主机。它加入会议，并提供桌上屏幕和门牌。",
        other: "一个云平台，用来预订会议室、工位、停车位和资产，带访客管理和数字标牌，还有 Joan 自己的电子纸门口显示屏。",
      },
      {
        criterion: "许可与费用",
        croom: "没有许可，没有 Croom 账号，没有费用。",
        other: "订阅制。一个套餐涵盖用户和设备许可，每一块连接到 Joan 的屏幕都需要一份设备许可。硬件需另行购买。Joan 提供 30 天免费试用。",
        edge: "croom",
      },
      {
        criterion: "门口显示屏的硬件",
        croom: "任何带浏览器的小屏幕，接上电源和网络即可。在 SMT1019 壁挂面板上，还有一个应用会让面板边缘亮起对应状态的颜色。",
        other: "Joan 的电子纸显示屏。Joan 6 Pro 是无线的，Joan 说它的电池充一次电最长可用 6 个月，另有可选的 PoE 安装支架。Joan 也能运行在平板和 LCD 显示屏上。",
        edge: "other",
      },
      {
        criterion: "视频会议",
        croom: "会议室在自己的电视上加入 Zoom 和 Google Meet，会议控制在桌上屏幕上。它也加入您指定的服务器上的 Jitsi Meet（加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过）。",
        other: "这不是 Joan 的用途。我们读到的页面没有介绍摄像头、麦克风，也没有介绍从 Joan 设备加入通话的方式。",
        edge: "croom",
      },
      {
        criterion: "日历",
        croom: "Google Calendar 或 Microsoft 365 的会议室邮箱，可在会议室的屏幕上预订。Microsoft 365 这条途径仅用模拟程序测试过。",
        other: "Google Workspace、Microsoft 365、Exchange 和 iCal。",
        edge: "other",
      },
      {
        criterion: "在门口预订",
        croom: "门牌上有 Use now 和 Book，时长 15 分钟到 4 小时，可订今天或之后六天中的一天。需要一个会议室可以写入的日历：Google Calendar，或 Microsoft 365 的会议室邮箱（仅用模拟程序测试过）。",
        other: "走到门口就能在显示屏上预订 15、30、45 或 60 分钟，不需要应用，也不需要登录。",
      },
      {
        criterion: "签到与释放未使用的会议室",
        croom: "有释放无人到场的预订这项功能，靠一个统计会议室内人数的摄像头实现。它默认关闭，仅用模拟程序测试过。",
        other: "在门口签到；在您设定的时间窗口内无人签到时，会议室会自动释放。",
        edge: "other",
      },
      {
        criterion: "其他预订方式",
        croom: "Google Calendar 本身，以及会议室的桌上屏幕。",
        other: "手机应用、MyJoan 网页门户、Outlook 或 Google Calendar，以及面向 Microsoft Teams 和 Slack 的机器人。",
        edge: "other",
      },
      {
        criterion: "使用情况分析",
        croom: "没有预订分析。您自己托管的管理面板显示每间会议室的状态和会议；在开启了人数统计的会议室，还显示摄像头数到的人数。",
        other: "按会议室、楼层或建筑物统计的使用率、需求高峰和预订后无人到场的趋势。",
        edge: "other",
      },
      {
        criterion: "管理与访问",
        croom: "由您自己托管的管理面板。会议室的页面对本地网络上的任何人开放，无需登录；只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构，每块屏幕都要设置成信任这个机构。",
        other: "MyJoan 网页门户，可通过 Google 或 Microsoft 365 单点登录，并按角色控制访问。设备与服务器之间通过 TLS 1.3 通信。",
        edge: "other",
      },
      {
        criterion: "数据存放在哪里",
        croom: "在会议室主机上。没有 Croom 服务器、账号或遥测。会议室与 Zoom、Google、您自己的管理面板和 GitHub 通信；如果您指定了 Jitsi Meet 服务器，也与它通信。",
        other: "在 Joan 的云端，托管在 Google Cloud 位于欧盟的数据中心。Joan 存储会议室日历未来三个月的活动，连同组织者和参会者的姓名和电子邮箱地址。",
      },
      {
        criterion: "认证与支持",
        croom: "没有。一个年轻的社区项目，没有厂商支持，没有认证，也没有保修。本项目自己还没有在真实硬件上验证过。",
        other: "Visionect 的商业产品，该公司持有 ISO/IEC 27001:2022 认证。Joan 6 Pro 页面列有一年有限保修。",
        edge: "other",
      },
    ],
    chooseOther: [
      "您只需要会议室预订和门口显示屏。会议室已经有视频系统，或者根本不需要。",
      "您的会议室日历在 Microsoft 365 或 Exchange 中。Croom 可以读取 Microsoft 365 的会议室邮箱并在其中预订，但还没有用真实的邮箱试过。",
      "您想要靠电池就能运行几个月的显示屏，不用往门口拉线。",
      "您想要签到、自动释放未使用的会议室，以及覆盖许多会议室的使用情况分析。",
      "您还想用同一款产品做工位预订、访客管理或数字标牌。",
      "您的安全策略不允许无需登录就能使用的页面，或者要求证书由贵组织管理的证书颁发机构签发。",
    ],
    chooseCroom: [
      "您想从同一个项目得到会议室的视频系统和门牌，两者都不需要订阅。",
      "您的会议室在 Google Calendar 中预订，而且只要能在门口和桌上预订就够了。",
      "您希望预订只在会议室主机和 Google 之间往来，中间没有其他云服务。",
      "您有一台平板或壁挂面板可以放在门口，并且那里有电源和网络。",
      "您的会议室在您信任的网络上，并且您能接受一个没有厂商支持的年轻项目。",
    ],
    faq: [
      {
        q: "Joan 能加入视频会议吗？",
        a: "Joan 的页面介绍的是一个预订会议室、工位、停车位和资产的平台，带访客管理和数字标牌。我们读到的页面没有介绍摄像头、麦克风，也没有介绍从 Joan 设备加入通话的方式。按页面的介绍，它的 Zoom 集成是在 Joan 设备上显示 Zoom Room 的日历活动。",
      },
      {
        q: "Joan 显示屏需要订阅吗？",
        a: "按 Joan 的页面所说，需要。Joan 6 Pro 页面说，这款设备需要订阅，每块屏幕或面板一份 Joan 设备许可。价格页面说，显示屏本身需另行购买，并且通过 Outlook 或 Google Calendar 预订会议室的人不按用户计费。",
      },
      {
        q: "Croom 的门牌能脱离 Croom 的其他部分单独使用吗？",
        a: "不能。门牌是会议室主机提供的一个页面，地址是主机的地址加上 /sign，只显示这一间会议室。没有托管版，也没有集中的预订服务：每间会议室提供自己的门牌。",
      },
      {
        q: "Croom 能在 Microsoft 365 日历中预订会议室吗？",
        a: "可以，前提是会议室获准写入会议室邮箱；只有读取权限时，门牌会在原本放按钮的位置显示 Book this room in Outlook（请在 Outlook 中预订此会议室）。读取 Microsoft 365 日历和在其中预订，都仅用模拟程序测试过，尚未用真实的租户测试。",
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
