import type { SiteCopy } from "@/lib/site-copy";

export const SITE_ZH: SiteCopy = {
  ui: {
    langMenu: "选择语言",
    share: "分享",
    shareCopied: "链接已复制",
    shareLang: (name: string) => `复制本站 ${name} 版的链接`,
    breadcrumb: "当前位置",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "本页面已迁移。",
  },
  nav: {
    guides: "指南",
    compare: "对比",
    hardware: "硬件",
    why: "为什么做 Croom",
    privacy: "隐私",
    contact: "联系",
    menu: "菜单",
    close: "关闭菜单",
    github: "GitHub",
    githubLabel: "GitHub 上的 Croom",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "属于您自己的会议室",
  },
  hero: {
    title: "用一台 Raspberry Pi 运行的会议室",
    lead: "走进会议室，按下 Join now（立即加入），会议就出现在电视上。Croom 是免费的开源软件，让您用自己的硬件搭建 Zoom 和 Google Meet 会议室。",
    pills: ["免费开源", "无需 Croom 账号", "运行在您自己的网络上", "Zoom 和 Google Meet"],
    ctaSetup: "搭建一间会议室",
    ctaCode: "在 GitHub 上查看代码",
    tableAlt: "Room 1 的桌上屏幕。一场会议将在 6 分钟后开始，屏幕上有 Join now 按钮，旁边是今天的预订。",
    signAlt: "Room 1 的门牌，显示红色的 In use（使用中）标签和今天的预订。",
    chipsLabel: "门牌显示的三种状态",
    chips: { free: "空闲", soon: "即将开始", busy: "使用中" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "可用",
    partly: "部分支持",
    standIn: "仅模拟测试",
    notYet: "暂不支持",
    yes: "支持",
    no: "不支持",
    legendTitle: "这些标记的含义",
    legend: {
      works: "已在真实的会议室里运行过。",
      partly: "可用，但有限制。",
      standIn: "在容器中或用模拟程序测试过。尚未用真实的设备或服务试过。",
      notYet: "尚未开发，或不支持。",
    },
  },
  landing: {
    startTitle: "三步搭好一间会议室",
    startLead: "不需要管理面板，不需要桌上屏幕，也没有文件要编辑。",
    needsLabel: "需要准备什么",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["一台 Raspberry Pi 或 PC", "一台电视", "一个带麦克风的 USB 摄像头", "您的手机或笔记本电脑"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "运行一条命令", body: "在会议室主机上运行，然后重启。" },
      { title: "看电视上显示的地址", body: "电视会显示会议室页面的地址，并附有二维码。" },
      { title: "用手机打开它", body: "在那里按 Get started（开始使用）一步步操作，然后加入第一场会议。" },
    ],
    startCommandLabel: "安装命令",
    startTvAlt: "一间新会议室的电视。画面上写着 Set up this room，用大字显示会议室页面的地址，旁边是二维码。",
    startPhoneAlt: "手机上的会议室页面。一份 Get started 清单：Sign in to Google、Add Zoom keys、Choose a Settings PIN、Connect a calendar、Pair the TV。",
    firstCallTitle: "第一场会议，需要以下两者之一",
    firstCall: ["会议室用的一个 Google 账号，用于加入 Google Meet。", "一个 Zoom Meeting SDK 应用的密钥，用于加入 Zoom。"],
    startNote: "实话实说，本项目还没有在真实硬件上试过这套快速上手流程。每次改动时，它都会在 Debian 13 容器里运行一遍。",
    startMore: "每一步都在同一页上",
    roomTitle: "一间会议室由什么组成",
    room: {
      caption: "会议室主机用线接到电视和摄像头。其他屏幕通过您的网络访问它，每一块都是可选的。",
      wired: "有线连接",
      network: "您的网络",
      optional: "可选",
      talksTo: "它与以下各方通信",
      computer: {
        title: "会议室主机",
        body: "电视后面的一台 Raspberry Pi 或 PC。有人按下 Join now 时，由它加入会议。",
      },
      tv: {
        title: "电视",
        body: "显示会议，没有会议时显示屏保。",
        alt: "没有会议时的电视画面：会议室名称、时间，以及 6 分钟后开始的下一场会议。",
      },
      camera: { title: "摄像头、麦克风和扬声器", body: "任何 USB 摄像头和全向麦克风扬声器。" },
      table: {
        title: "桌上屏幕",
        body: "Join now、会议控制，以及受 PIN 码保护的所有设置。一台平板，或者任何浏览器。",
        alt: "Zoom 会议进行中的桌上屏幕：Mute、Turn camera off、Raise hand、Reactions、摄像头控制、扬声器音量，以及红色的 Leave 按钮。",
      },
      sign: {
        title: "门牌",
        body: "空闲时为绿色，预订开始前十分钟变为琥珀色，使用中为红色。",
        alt: "会议室使用中的门牌：侧边一条红色色带，红色的 In use 标签，以及今天的预订。",
      },
      dashboard: { title: "管理面板", body: "所有会议室一目了然，运行在您自己的一台电脑上。" },
    },
    trustTitle: "您的会议室和会议之间，没有任何中间人",
    trust: [
      { title: "没有 Croom 服务器", body: "会议室和 Zoom、Google 以及您自己的管理面板通信。" },
      { title: "无需 Croom 账号，没有许可费", body: "不按会议室、按月或按席位收费。" },
      { title: "每一行代码都公开", body: "都在同一个代码仓库里，采用 Apache 2.0 许可。" },
      { title: "密钥留在会议室里", body: "保存在设备上，只有会议室自己的用户可以读取。" },
    ],
    featuresTitle: "它能做什么",
    features: [
      { title: "Zoom，走官方支持的方式", body: "Croom 通过 Zoom 自己的 Meeting SDK 加入会议，而不是伪装成普通浏览器。" },
      { title: "Google Meet，以真实身份加入", body: "每间会议室都以自己的 Google Workspace 用户身份加入，所以 Meet 会放行。" },
      { title: "在门口预订", body: "会议室自己的屏幕上就有 Use now、Book、Cancel 和 End now，操作会写入会议室的日历。" },
      { title: "电视是会议室的一部分", body: "Croom 会在网络上找到电视，在会议前把它打开，并在桌上提供遥控器和触控板。" },
      { title: "把每个人都收进画面的摄像头", body: "平移、俯仰、变焦，三个预设位，还有 Frame people（框住所有人），适用于可以转动的摄像头。" },
      { title: "不用终端也能设置", body: "密钥、检查、日志、Wi-Fi 和 Google 登录都在桌上屏幕上，受 PIN 码保护。" },
      { title: "会自己撤回的更新", body: "会议室从桌上更新。如果更新后没有恢复正常，它会自己退回之前的版本。" },
      { title: "欢迎带笔记本电脑", body: "遇到 Webex 会议，或会议室无法加入的 Teams 会议，Laptop mode（笔记本模式）会把会议室的摄像头和电视借给桌上的笔记本电脑。" },
    ],
    worksTitle: "现在能用什么，不能用什么",
    works: {
      /** Four groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "会议",
          rows: [
            { name: "Zoom，您自己账号下的会议" },
            { name: "Zoom，由其他账号主持的会议", note: "您的 Meeting SDK 应用必须通过 Zoom 的审核。尚未在真实会议上验证。" },
            { name: "Google Meet", note: "会议室登录它自己的 Google 账号。目前只用 Google Workspace 账号试过。" },
            { name: "Jitsi Meet，在您指定的服务器上", note: "用运行在容器中的自托管服务器试过。尚未在真实的会议室里试过。" },
            { name: "Microsoft Teams", note: "通过 Azure Communication Services 加入，由您的组织开通并付费。仅用模拟程序测试过，从未在真实的会议中试过。" },
            { name: "Webex", note: "请使用 Laptop mode。" },
          ],
        },
        {
          title: "日历",
          rows: [
            { name: "Google Calendar", note: "可显示预订、加入会议，也可预订。需要 Google Workspace。" },
            { name: "Microsoft 365", note: "可显示预订并加入会议。会议室获准写入会议室邮箱后，可在会议室的屏幕上预订。" },
            { name: "没有日历", note: "用链接或会议 ID 加入。" },
          ],
        },
        {
          title: "会议室主机",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4（4 GB）" },
            { name: "装有 Debian 13 或 Ubuntu 24.04 LTS 的 PC", note: "安装过程已在容器中验证。没有笔记本切换器。" },
          ],
        },
        {
          title: "在桌上控制电视",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
      ],
      tvNote: "任何 HDMI 屏幕都能显示会议。在桌上控制仅限这六种电视。",
      network: "会议室的页面在您的网络上开放，无需登录。只有 Settings（设置）受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问：每个会议室都有自己的证书颁发机构，屏幕信任了这个机构之后才受到保护。门牌应用还没有用上 HTTPS，HTTPS 也尚未在真实设备上试过。请把会议室放在您信任的网络上。",
      closing: "实话实说，Croom 还很年轻。它的大部分功能，是在它所源自的那个分支（fork）里，在真实的会议室中、在 Raspberry Pi 上开发和运行的。本项目自己还没有在真实硬件上验证过。",
    },
    faqTitle: "常见问题",
    faq: [
      { q: "Croom 真的免费吗？", a: "是的。软件免费且开源，采用 Apache 2.0 许可。您需要花钱的是硬件。没有 Croom 账号，没有订阅，也没有付费版。" },
      { q: "我需要哪些账号？", a: "Croom 这边一个都不需要。要加入 Google Meet，会议室需要一个自己的 Google 账号：本项目的会议室用的是 Google Workspace 用户，个人账号还没有试过。要加入 Zoom，它需要一个 Meeting SDK 应用的密钥，这个应用要用 Zoom 开发者账号创建。要加入 Jitsi Meet，它需要在 Settings（设置）中填上您的服务器的名称；除非服务器要求令牌，否则不需要账号。在会议室的屏幕上预订需要一个会议室可以写入的日历：Google Workspace，或 Microsoft 365 的会议室邮箱（仅用模拟程序测试过）。" },
      { q: "会议室会监听或录制吗？", a: "不会。摄像头和麦克风只由会议使用，只在会议自己的页面里使用，别无他用。Croom 不录制、不转写，也不向任何地方发送任何东西。" },
      { q: "把它放在办公室网络上安全吗？", a: "会议室的页面对同一网络上的任何人开放，这样桌上屏幕和门牌才不需要登录。设置受 PIN 码保护。页面通过明文 HTTP 和 HTTPS 都可以访问，HTTPS 使用会议室自己的证书颁发机构签发的证书：信任这个机构的屏幕，可以防止网络上有人窃听。这一点尚未在真实设备上试过。请把会议室放在您信任的网络上，就像对待打印机一样。" },
    ],
    guidesTitle: "指南",
    guidesAll: "全部指南",
    originTitle: "在法国公开开发",
    originBody: "Croom 起初是为了不再向卖会议服务的公司租会议室。它由使用它的人开发。",
    originBy: "开发者：",
    supportTitle: "一起把它做得更好",
    supportBody: "在我们没试过的电视、摄像头或面板上用过 Croom？请告诉我们结果如何。",
    supportIssue: "提交问题反馈",
    supportContributing: "阅读贡献指南",
    cta: "搭建一间会议室",
    backHome: "返回首页",
  },
  hardware: {
    title: "Croom 会议室所需的硬件",
    lead: "Croom 是软件。部件由您自己购买，其中大部分都可以是您手头已有的东西。",
    needTitle: "需要准备什么",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "一间会议室",
      note: "足够开第一场会议。",
      items: [
        "一台 Raspberry Pi 4（4 GB）或 Pi 5，或者一台 PC",
        "一台电视，或任何 HDMI 屏幕",
        "一个带麦克风的 USB 摄像头",
        "您的手机或笔记本电脑，用作遥控器",
      ],
    },
    fleet: {
      title: "多间会议室",
      note: "按每间会议室的需要添加。",
      items: [
        "桌上屏幕：一台平板，或第二台配触摸屏的 Raspberry Pi",
        "门牌：任何带浏览器的小屏幕",
        "管理面板：任何能运行 Docker 的 64 位电脑",
        "每间会议室一份配置文件",
      ],
    },
    firstCall: "要开第一场会议，会议室还需要一个自己的 Google 账号，或者一个 Zoom Meeting SDK 应用的密钥。",
    tableTitle: "参考会议室",
    tableLead: "Croom 就是在这样一间会议室上开发和运行的。表中也写了每个位置还能用什么。",
    colPart: "部件",
    colReference: "参考会议室使用",
    colOther: "还能用什么",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "会议室主机",
        reference: "Raspberry Pi 5，或 4 GB 内存的 Raspberry Pi 4，运行带桌面的 64 位 Raspberry Pi OS（Bookworm 或 Trixie）。",
        other: "装有 Debian 13 或 Ubuntu 24.04 LTS 的 PC（x86-64），安装时不带桌面。仅在容器中验证过，尚未在真实的 PC 硬件上验证。",
      },
      {
        part: "摄像头、麦克风和扬声器",
        reference: "Logitech MeetUp。Croom 的摄像头控制就是基于它开发的。",
        other: "任何 USB 摄像头和全向麦克风扬声器都能入会。平移、俯仰、变焦和 Frame people 需要可以转动的摄像头。",
      },
      {
        part: "电视",
        reference: "LG webOS 或 Samsung Tizen 智能电视，这样就能在桌上开机、切换输入源和调节音量。",
        other: "Sony Bravia、Roku TV、Fire TV 或 Google TV：见下表。其他任何 HDMI 屏幕都能显示会议，但无法在桌上控制。",
      },
      {
        part: "桌上屏幕",
        reference: "第二台 Raspberry Pi，配 10.1 英寸触摸屏。",
        other: "任何带浏览器的平板或笔记本电脑。或者一台装有 Debian 13、配触摸屏的 PC，仅在容器中验证过。",
      },
      {
        part: "门牌",
        reference: "运行 Android 14 的 SMT1019 PoE 壁挂面板，装有 Door Sign 应用。它的 LED 灯条会按状态颜色亮起。",
        other: "任何带浏览器的小屏幕。LED 灯条只有壁挂面板才有。",
      },
      {
        part: "管理面板",
        reference: "一台单独的 Raspberry Pi 4 或 5，内存 4 GB 或以上。",
        other: "任何能运行 Docker 的 64 位电脑。或者用 Kubernetes，配一份从未在真实集群上安装过的 Helm chart。只有一间会议室时不需要管理面板。",
      },
      {
        part: "Laptop mode",
        reference: "一个 ATEN US234 USB 切换器，以及一个接到 Raspberry Pi 上的继电器。PC 没有笔记本切换器。",
        other: "如果会议室里的所有会议都在 Zoom、Google Meet 或您的 Jitsi Meet 服务器上，可以不装。",
      },
    ],
    tvTitle: "桌上可以控制的电视",
    tvLead: "任何 HDMI 屏幕都能显示会议。这六种电视还可以通过您的网络，在桌上开机和控制。",
    costTitle: "要花多少钱",
    costParas: [
      "软件不花钱。不按会议室、按月或按席位收许可费，也没有付费版。",
      "您只需为硬件付一次钱。成本页面列出了每个部件和它的价格，并把合计与需要许可的会议室系统做了比较。",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "对每种电视，桌上能做什么",
    colTv: "电视",
    colOn: "开机",
    colInput: "切换输入源",
    colVolume: "音量",
    colPointer: "电视指针",
    colTested: "测试情况",
    samsungInput: "Input 打开的是电视自己的信号源菜单。",
    tested: "这六种电视，本项目都没有在真电视上运行过。每间会议室要到第一次使用时，才能确认自己的电视。",
  },
  why: {
    title: "为什么会有 Croom",
    lead: "会议室应该能开任何会议，而且用的是您自己的硬件。",
    sections: [
      {
        title: "会议室不该属于某一个平台",
        paras: [
          "大多数会议室系统，都是由卖会议服务的公司出售的。每间会议室要花上好几千，之后每个月还要交许可费。它们还把会议室绑在一个平台上。",
          "我们认为这是本末倒置。会议室是您的。它应该能加入您受邀参加的那场会议。",
        ],
      },
      {
        title: "一台 Raspberry Pi 就够了",
        paras: [
          "加入视频会议并不是什么繁重的工作。电视后面的一台 Raspberry Pi 就能胜任。再加一个带麦克风的摄像头，桌上放一个浏览器，一间会议室就有了。",
        ],
      },
      {
        title: "开源，所以您能读懂它、修改它",
        paras: [
          "会议室里有摄像头和麦克风。您理应能够看到它们背后的软件在做什么。Croom 的每一行代码都是公开的，采用 Apache 2.0 许可。",
          "如果有什么不适合您的会议室，您可以自己改，或者请会改的人来改。谁都不必等厂商。",
        ],
      },
      {
        title: "实话实说，它还很年轻",
        paras: [
          "Croom 还不能加入 Webex，也从未加入过真实的 Teams 会议：它加入 Teams 的功能仅用模拟程序测试过。会议室的页面无需登录，而 HTTPS 只保护信任会议室自己的证书颁发机构的屏幕，所以会议室应该放在您信任的网络上。",
          "Croom 的大部分功能，是在真实的会议室里、在 Raspberry Pi 上开发和运行的。本项目自己还没有在真实硬件上验证过。较新的部分只在容器中或用模拟程序测试过：快速上手、用 PC 作会议室主机、电视控制、Microsoft 365 日历和 Jitsi Meet。首页标明了哪些属于哪一类。",
        ],
      },
      {
        title: "谁在开发它",
        paras: [
          "Croom 由 Amir Moradi 在法国公开开发：每一次改动都是公开的。",
          "它建立在他人的工作之上，对他们的致谢写在代码仓库里。搭建一间会议室，告诉我们结果如何，您也就参与了它的开发。",
        ],
      },
    ],
  },
  privacy: {
    title: "隐私与安全",
    updated: "更新于 2026年11月30日",
    lead: "本网站不保留任何关于您的信息。Croom 会议室背后没有云端。下面说明它们各自做什么。",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "本网站",
        items: [
          "不设置任何 Cookie。",
          "没有访问统计，没有广告，没有跟踪。",
          "不从其他网站加载任何东西。字体、图片和脚本全部来自 croom.to。",
          "只在您的浏览器里保存一样东西：您选择的语言。除此之外什么都不保存。",
        ],
      },
      {
        title: "联系表单",
        paras: [
          "联系表单会把您输入的内容和发送时间，发给维护本项目的人。除此之外不附加任何东西：没有 Cookie，没有标识符，也没有您浏览器的任何信息。",
          "表单经由 contact.croom.to 上的一个小型中转服务发送。它是本网站被允许访问的、croom.to 之外的唯一地址，而且只在您按下「发送消息」时才会访问。",
        ],
      },
      {
        title: "会议室与谁通信",
        paras: [
          "没有 Croom 服务器，没有账号，也没有遥测。会议室从不向我们报告任何东西。它会与以下各方通信：",
        ],
        items: [
          "Zoom：用于加入 Zoom 会议。",
          "Google：用于会议室的日历和 Google Meet。",
          "Jitsi Meet 服务器：仅当您指定了一台时才会访问。会议室从这台服务器加载会议页面，不从其他任何服务器加载。",
          "Microsoft：仅当会议室读取 Microsoft 365 日历时才会访问。",
          "您自己的管理面板（如果您运行了的话）。",
          "GitHub：用于检查 Croom 是否有新版本。",
          "ESPN 的公开数据源：仅当您在门牌上打开橄榄球比分时才会访问。比分默认关闭。",
        ],
      },
      {
        title: "摄像头和麦克风",
        paras: [
          "摄像头和麦克风只由会议使用，只在会议自己的页面里使用，别无他用。Croom 不录制、不转写，也不向任何地方发送任何东西。",
          "在 SMT1019 壁挂面板上，Door Sign 应用可以充当 UniFi Protect 的摄像头。此功能默认关闭，在您打开之前会一直保持关闭。",
        ],
      },
      {
        title: "在您的网络上",
        paras: [
          "会议室的页面对同一网络上的任何人开放。这是有意为之：桌上屏幕和门牌不需要登录。",
          "这也意味着，任何能访问会议室主机 8080 端口的人，都可以控制会议，并看到会议的标题、链接和参会者。只有 Settings（设置）受 PIN 码保护，PIN 码为 4 到 8 位数字。",
          "设备使用明文 HTTP 和 HTTPS。为了提供 HTTPS，每个会议室都会建立一个自己的证书颁发机构，不依赖任何外部服务：信任它的屏幕与会议室之间的通信是加密的，不信任它的屏幕则会看到浏览器的警告。门牌应用仍然使用明文 HTTP，HTTPS 也尚未在真实设备上试过。请把会议室放在您信任的网络上，就像对待打印机一样。",
          "管理面板同样使用明文 HTTP。您可以用自己的反向代理，在它前面加上 TLS 和贵组织的登录。但这保护不了会议室在 8080 端口上的页面。",
        ],
      },
      {
        title: "密钥",
        paras: [
          "日历密钥、Zoom 密钥、电视的配对密钥，以及会议室自己的管理面板密钥，都留在会议室主机上，只有会议室自己的用户可以读取。它们不会发给我们，因为根本没有地方可发。",
        ],
      },
      {
        title: "如何亲自验证",
        items: [
          "源代码公开：会议室软件、门牌应用、管理面板和本网站。",
          "把一间会议室接到一个您能监看流量的网络上，看看它都连接了哪里。",
          "本网站的安全策略禁止您的浏览器连接 croom.to 和联系表单中转服务之外的任何地方。",
        ],
      },
    ],
    source: "源代码",
  },
  contact: {
    title: "联系",
    lead: "有疑问、硬件使用心得或想法？请写信给维护 Croom 的人。",
    required: "必填",
    name: "姓名",
    namePlaceholder: "您的姓名",
    email: "电子邮箱",
    emailPlaceholder: "you@example.com",
    type: "关于什么？",
    typePlaceholder: "请选择",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "一般问题",
      technical: "技术支持",
      enterprise: "企业咨询",
      partnership: "合作",
      contribution: "参与项目贡献",
      other: "其他",
    },
    organization: "公司或机构",
    organizationPlaceholder: "您所在公司或机构的名称",
    subject: "主题",
    subjectPlaceholder: "简单几个字",
    message: "内容",
    messagePlaceholder: "请详细说说",
    check: (a: number, b: number) => `安全验证：${a} + ${b} 等于多少？`,
    checkPlaceholder: "答案",
    checkHelp: "用于阻挡自动发送的垃圾信息。",
    submit: "发送消息",
    sending: "正在发送…",
    note: "表单只会把您输入的内容发给维护本项目的人，除此之外什么都不发。",
    successTitle: "消息已发送",
    successBody: "感谢您的来信。我们会通过电子邮件回复。",
    errorTitle: "消息未能发送",
    errorCheck: "安全验证的答案不对。这里换了一道新的。",
    errorGeneric: "发送途中出了问题。请稍后再试，或使用下面的其他方式。",
    otherTitle: "其他联系方式",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "关于 Croom 的问题、想法和闲聊，全部公开进行。",
    issuesTitle: "报告问题",
    issuesBody: "发现了错误，或者试过我们没用过的硬件？请在 GitHub 上提交 issue。",
  },
  guidesUi: {
    title: "指南",
    lead: "一步一步搭建会议室：Raspberry Pi、日历、Zoom、Google Meet、Jitsi Meet、门牌、电视和管理面板。",
    read: "阅读指南",
    faqTitle: "常见问题",
    related: "延伸阅读",
    cta: "在 GitHub 上获取 Croom",
    ctaNote: "免费、开源。无需 Croom 账号，也不按会议室收费。",
    updated: (date: string) => `更新于 ${date}`,
    allGuides: "全部指南",
  },
  compareUi: {
    title: "Croom 与其他会议室系统对比",
    lead: "与最常用的会议室系统的对比，通俗易懂、经过事实核查：一间会议室要花多少钱、能加入哪些会议，以及什么时候其他系统更合适。",
    read: "阅读对比",
    verdictTitle: "简要结论",
    tableTitle: "逐项对比",
    criterion: "项目",
    edgeCroom: "Croom 占优",
    edgeOther: (name: string) => `${name} 占优`,
    chooseOther: (name: string) => `什么时候选 ${name} 更合适`,
    chooseCroom: "什么时候选 Croom 更合适",
    sourcesTitle: "资料来源",
    checked: (date: string) =>
      `以上信息于 ${date} 根据各厂商的公开页面核实。产品可能变化：如发现信息过时，请在 GitHub 上告诉我们，我们会更正。`,
    disclosure: "本文由 Croom 的开发者撰写。我们力求客观公正：关于其他产品的每一条说法都附有来源链接。",
    allComparisons: "全部对比",
    related: "其他对比",
  },
  footer: {
    tagline: "用一台 Raspberry Pi 运行的会议室。免费、开源。",
    /** One line that explains the name. */
    name: "Croom：属于您自己的会议室（conference room）",
    builtBy: "在法国开发，开发者：",
    icons: "图标",
    typeface: "字体",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "致谢",
    source: "源代码",
    /** Followed by a link to Cachety. */
    licenseSite: "网站代码采用 AGPL-3.0，源自",
    licenseCroom: "Croom 本身采用 Apache-2.0",
  },
  notFound: {
    message: "此页面不存在。",
    back: "返回 Croom",
  },
};
