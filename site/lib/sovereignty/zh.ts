// The sovereignty page, in Simplified Chinese (zh), translated from lib/sovereignty/en.ts.
// What is said of other vendors' rooms is their own documentation's, read on
// the date in lib/sovereignty/data.ts: the translation says neither more nor less.
// What is said of Croom is the reference's, with its limits: a Zoom or Google
// Meet call still runs on Zoom's or Google's servers, and only a call on a Jitsi
// Meet or BigBlueButton server you host runs on your own machines (a join not yet tried in a real room).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "数字主权",
  home: {
    title: "会议室始终是您的",
    lead: "Croom 最适合政府部门、医疗、金融、律师事务所、科研实验室，以及一切必须保密的机构。",
    points: [
      "没有需要续订的许可。外面的人谁也没法把会议室关掉。",
      "没有厂商的云。管理面板运行在您自己的一台电脑上。",
      "不被锁定。硬件是一台 Raspberry Pi 或 PC，每一行代码都公开。",
    ],
    limit: "有了 Croom，会议室在您手里，而会议只有在您自己托管的服务器上才在您手里。它没有任何认证，没有经过独立的安全审计，也没有在真实硬件上试过，所以请像审查您自己运行的任何软件一样审查它。Zoom、Google Meet 或 Teams 上的会议仍然运行在这些公司的服务器上。",
    link: "哪些掌握在您手里，哪些不是",
  },
  title: "始终属于您的会议室",
  lead: "对一间会议室来说，数字主权归结为三件简单的事。会议室运行在您自己拥有的硬件上。外面的人谁也没法把它关掉。它在做什么，您都可以读到。下面说明 Croom 把哪些留在您手里，哪些没有。",
  ownTitle: "掌握在您手里的",
  own: [
    { title: "硬件", body: "您自己买的一台 Raspberry Pi 或 PC，一台电视，一个 USB 摄像头。每一样都可以换成别的，在哪家店买都行。" },
    { title: "软件", body: "每一行都公开，采用 Apache 2.0 许可。您可以运行它、阅读它、修改它，并保留自己的修改。" },
    { title: "管理", body: "管理面板运行在您自己的一台电脑上。没有需要登录的厂商门户，也没有 Croom 账号。" },
    { title: "密钥", body: "日历密钥或您自己日历服务器的密码、Zoom 密钥、用于 Teams 的 Azure Communication Services 密钥、要求密钥的 Jitsi Meet 服务器的密钥、会议纪要服务的密钥和邮件中继服务器的密码、纪要可发送到的文件夹或 Webhook 的密码或密钥、MQTT 代理服务器的密码、会议室用于 Element Call 的 Matrix 账号的密码、报告问题所用的服务台密钥、电视的配对密钥、会议室自己的管理面板密钥，以及会议室自己用于 HTTPS 的证书颁发机构的密钥，都留在会议室主机上。它们不会发给我们：根本没有地方可发。" },
    { title: "开关", body: "没有需要续订的许可。会议室开始一场会议，不必征得任何人同意。" },
  ],
  dependTitle: "会议室依赖谁",
  dependLead: "从厂商那里获得许可的会议室，厂商说能用多久，它就能用多久。以下是各厂商自己的说法，出自它们的公开页面。",
  colCroom: "Croom 会议室",
  colLicensed: "需要许可的会议室",
  depend: [
    {
      criterion: "开始一场会议",
      croom: "不必征得任何人同意。没有许可。",
      licensed: "一份已付清费用的许可。Google 的帮助说，Meet hardware 的许可如果没有续订，设备就无法加入会议，之后还会被取消配置，数据也会被删除。",
    },
    {
      criterion: "管理会议室",
      croom: "您自己电脑上的一个管理面板。只有一间会议室时不需要。",
      licensed: "厂商的云。Meet hardware 要在 Google 管理控制台中注册。Microsoft 说，没有 Pro 许可的 Teams Rooms 设备会失去对 Pro 管理功能的访问权限。",
    },
    {
      criterion: "硬件变旧时",
      croom: "没有厂商来定期限。把 Raspberry Pi 换成另一台，或者换成一台 PC。",
      licensed: "期限由厂商来定。Google 说，过了 Meet 支持终止日期的设备，随时可能完全停止工作。Microsoft 说，一些经过认证的 Teams Rooms 设备无法升级到 Windows 11，需要更换。",
    },
    {
      criterion: "如果做它的人往前走了",
      croom: "会议室继续运行现有的版本。代码始终公开，会议室里也没有任何东西会联系我们。",
      licensed: "会议室得跟着走。Zoom 曾宣布，在一些较旧的 Android 设备上，它的控制器应用会在该版本终止支持时停止运行，时间是 2025 年 2 月。",
    },
    {
      criterion: "继续用下去要花多少钱",
      croom: "不花钱。不按会议室收费。",
      licensed: "每间会议室每年都要交一笔费用。Microsoft Teams Rooms Basic 是例外：免费，但会议室数量有限。",
    },
  ],
  othersTitle: "哪些仍然依赖别人",
  othersLead: "实话实说，会议室是您的，而会议只有在您自己的 Jitsi Meet、BigBlueButton、La Suite Meet、Nextcloud Talk 或 Element Call 服务器上才是您的。下面是 Croom 会议室仍然需要别人提供的东西。",
  others: [
    { title: "会议本身", body: "Zoom 会议运行在 Zoom 的服务器上，Google Meet 会议运行在 Google 的服务器上。Croom 加入这些会议，并不取代它们。会议室也加入您指定的服务器上的 Jitsi Meet：如果这台服务器由您自己托管，会议就运行在您自己的机器上。加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过。会议室也以同样的方式加入您指定的服务器上的 BigBlueButton；这一点用模拟程序测试过，并在容器中的真实服务器上的会议里试过，从未在真实的会议室里试过。会议室也以同样的方式加入您指定的服务器上的 La Suite Meet；这一点用模拟程序测试过，并在容器中的真实服务器上的通话里试过，从未在真实的会议室里试过。会议室也以同样的方式、以访客身份加入您指定的服务器上的 Nextcloud Talk；这一点用模拟程序测试过，并在容器中的真实服务器上没有其他人的通话里试过，从未在真实的会议室里试过。除非您的服务器指定了别的服务器，Talk 页面会使用 Nextcloud GmbH 的 STUN 服务器，它能看到会议室的公网地址。会议室也加入您指定的服务器上的 Element Call，以会议室自己的 Matrix 账号登录，或以其页面在那里注册的访客身份加入；这一点用模拟程序测试过，并在容器中通过 Element Call 自己的页面加入过一次（会议中只有会议室，摄像头和麦克风是模拟的），从未在有其他人的会议里试过。" },
    { title: "日历", body: "会议室读取 Google Calendar、Microsoft 365，或您自己的、支持 CalDAV 的服务器上的日历（例如 Nextcloud）：这样日历也留在您自己的机器上。这一点用模拟程序和运行在容器中的 Radicale 与 Nextcloud 测试过，尚未在真实的会议室里试过。没有日历也能用：用链接或会议 ID 加入。" },
    { title: "会议服务的规则", body: "要加入 Zoom，会议室需要一个 Zoom Meeting SDK 应用的密钥。这个应用要先经过 Zoom 审核，才可以加入由其他账号主持的会议。" },
    { title: "AI 服务（如果您选择托管服务）", body: "会议纪要可以用您自己网络上的模型运行，这样就没有任何东西离开您的网络。托管服务的提供商会收到使用它的每场会议的声音或文字。" },
    { title: "更新", body: "会议室会到 GitHub 上查找 Croom 的新版本。有会议室电脑的 root 权限，您就可以改为指定您自己的 git 镜像，并把会议室固定在某个版本；这时门牌从您自己提供的发布列表获取应用，否则就不更新。更新仍然需要 Python 软件包索引和 Playwright 的下载服务器，或者您自己运行的这两者的镜像。如果连不上更新来源，会议室就继续运行现有的版本。" },
    { title: "您自己", body: "Croom 是一个年轻的项目，背后没有公司，也没有支持热线。会议室要您自己安装、自己照看，或者请会的人来做。" },
  ],
  fitTitle: "面向必须保密的机构",
  fitLead: "政府部门、医疗、金融、律师事务所和科研实验室，往往不能让会议室依赖某个厂商的云，也不能运行没有人可以查看的软件。这正是 Croom 最适合的地方。",
  fit: [
    { title: "每一行都可以审计", body: "代码以 Apache 2.0 许可公开。您的安全团队可以读完全部代码，从源代码构建，并保留他们审查过的版本。" },
    { title: "它运行在您的数据所在之处", body: "会议室、它的密钥和管理面板都运行在您自己的硬件和您自己的网络上。用您自己的 Jitsi Meet 服务器，再让会议纪要使用您自己的模型，会议和纪要就都留在您的机器上。在您自己的 BigBlueButton、La Suite Meet、Nextcloud Talk 或 Element Call 服务器上的会议也留在您的机器上，但不做会议纪要。" },
    { title: "它不向开发者发送任何东西", body: "没有 Croom 服务器，没有账号，也没有发给我们的遥测。隐私页面逐项列出会议室与谁通信。" },
    { title: "您不点头，什么都不会变", body: "会议室只有在有人按下 Update 时才安装新版本；如果新版本无法启动，会议室主机和桌上的 Raspberry Pi 会自己退回之前的版本。" },
  ],
  fitLimits: "实话实说，还有一些没有做到：Croom 没有任何认证，没有经过独立的安全审计，也没有在真实硬件上试过。会议室的页面在您的局域网上开放，除非屏幕信任会议室自己的证书颁发机构，否则使用明文 HTTP；除非您指定自己的镜像，它的更新来自 GitHub。从镜像更新这一点，用模拟程序和容器中的 Forgejo 测试过，尚未在真实的机构里试过；而且还不校验提交的签名。",
  whatIfTitle: "如果出了问题",
  whatIf: [
    { q: "互联网连接断了", a: "会议室自己的页面由会议室主机提供，就在您的网络上，所以桌上屏幕和门牌仍然打得开。Zoom 或 Google Meet 会议需要互联网，因为这些服务都在互联网上。" },
    { q: "管理面板停了", a: "没有它，会议室照样加入会议。管理面板显示会议室，并不运行它们。" },
    { q: "一台 Raspberry Pi 坏了", a: "再买一台，或者用一台 PC，然后用会议室的配置文件和密钥重新安装。" },
    { q: "一次更新出了问题", a: "如果新版本无法启动，会议室主机和桌上的 Raspberry Pi 会自己退回之前运行的版本。" },
    { q: "某个会议服务改了价格或条款", a: "会议室不是那个服务的产品。它加入 Zoom、Google Meet 以及您指定的服务器上的 Jitsi Meet，您可以停用其中任何一个，而不必更换会议室。" },
    { q: "Croom 项目停了", a: "会议室里没有任何东西会联系我们，所以什么都不会停。软件仍然在您手里，修改它的权利也在。" },
  ],
  privacyLink: "会议室与谁通信，逐项说明",
  costLink: "一间会议室要花多少钱",
  faq: [
    {
      q: "对会议室来说，数字主权是什么意思？",
      a: "就是会议室由您掌控：它运行在您自己拥有的硬件上，在您的网络里，用的是您可以阅读的软件，没有哪家厂商能把它关掉，或者决定它什么时候算太旧。Croom 就是这样做的。会议本身仍然运行在您加入的会议服务上。在您自己的 Jitsi Meet、BigBlueButton、La Suite Meet、Nextcloud Talk 或 Element Call 服务器上，这项服务也是您的。",
    },
    {
      q: "Croom 能把我的会议留在内部吗？",
      a: "只有当会议运行在您自己托管的 Jitsi Meet、BigBlueButton、La Suite Meet、Nextcloud Talk 或 Element Call 服务器上时才能。Zoom 会议运行在 Zoom 的服务器上，Google Meet 会议运行在 Google 的服务器上，不管是用什么加入的。会议室也加入您指定的服务器上的 Jitsi Meet；如果这台服务器是您自己的，会议就运行在您自己的机器上。加入 Jitsi Meet 这一点，用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过。您自己服务器上的 BigBlueButton 也是如此，加入它用模拟程序测试过，并在容器中的真实服务器上的会议里试过。您自己服务器上的 La Suite Meet 和 Nextcloud Talk 也是如此，加入它们用模拟程序测试过，并在容器中的真实服务器上的通话里试过。您自己服务器上的 Element Call 也是如此，加入它用模拟程序测试过，并在容器中加入过一次（会议中只有会议室）。无论哪种情况，会议室本身都留在内部：它的软件、密钥、设置和管理面板。如果您打开会议纪要，它们取决于您选择的服务：使用您自己网络上的模型，会议纪要也留在内部。发邮件给预订组织者的纪要副本，会去到其邮箱所在的地方。",
    },
    {
      q: "没有互联网，Croom 会议室还能用吗？",
      a: "它自己的页面可以，在您的网络上：桌上屏幕和门牌仍然打得开。Zoom 或 Google Meet 会议不行，因为这些服务都在互联网上。在您自己网络里的 Jitsi Meet、BigBlueButton、La Suite Meet、Nextcloud Talk 或 Element Call 服务器上开会，还没有在断开互联网的情况下试过。",
    },
    {
      q: "Croom 会把数据发给它的开发者吗？",
      a: "不会。没有 Croom 服务器，没有账号，也没有发给我们的遥测。会议室与会议服务、它的日历、您自己的管理面板通信，并到 GitHub 或您指定的镜像上获取更新；如果您打开会议纪要，还会与您选择的语音识别服务和语言模型通信。如果桌边有人要求用邮件发送纪要，还会与您指定的邮件中继服务器通信；如果有人要求把纪要发送到您指定的文件夹或 Webhook，还会与它通信。",
    },
    {
      q: "Croom 适合受监管的行业和保密工作吗？",
      a: "它回应了这些机构最先提出的要求：任何人都能审计的代码、运行在您自己机器上的会议室和管理面板，以及不向开发者发送任何东西。它没有任何认证，没有经过独立的安全审计，也没有在真实硬件上试过，所以请像审查您自己运行的任何软件一样审查它。Zoom、Google Meet 或 Teams 上的会议仍然运行在这些公司的服务器上。",
    },
    {
      q: "许可到期后，需要许可的会议室会怎样？",
      a: "这取决于厂商。Google 的帮助页面说，许可没有续订的 Meet hardware 无法加入会议。Croom 会议室没有许可，所以也就没有什么会到期。",
    },
  ],
  meta: {
    title: "会议室的数字主权 | Croom",
    description: "Croom 会议室运行在您自己拥有的硬件上，没有需要续订的许可，没有厂商的云，也没有账号。哪些掌握在您手里，哪些仍然依赖别人。",
  },
  sharePoints: [
    "开源，每一行都可以审计",
    "运行在您自己的机器上，没有厂商的云，也没有账号",
    "没有可以被收回的许可",
    "通话可以留在您自己托管的服务器上",
  ],
};

export default COPY;
