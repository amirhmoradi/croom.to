import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "在真实硬件上验证",
    body: "快速上手、用 PC 作会议室主机、电视控制、Microsoft 365 日历以及在其中预订、系统软件包和 SD 卡镜像，目前只在容器中或用模拟程序测试过。会议室页面的 HTTPS、其他语言的会议室屏幕、加入 Microsoft Teams 以及会议纪要也是如此。加入 Jitsi Meet，以及会议室如何告知 Jitsi Meet 通话它正在做纪要，还用运行在容器中的服务器试过。SD 卡镜像还从未在 Raspberry Pi 上启动过，还没有哪个会议室进入过真实的 Teams 会议，也还没有哪个会议室用真实的麦克风做过纪要。下一步是在真实的会议室里逐一确认。",
  },
  "zoom-outside-hosts": {
    title: "由其他账号主持的 Zoom 会议，在真实会议上验证",
    body: "入会的途径已经做好：您自己的 Meeting SDK 应用，并通过 Zoom 的审核。但还没有在由外部账号主持的真实会议上验证过。",
  },
  "ai-with-your-provider": {
    title: "会议室里更多的 AI 辅助，服务商由您选择",
    body: "会议纪要已经做好：为在会议室里举行的会议，或在您自己的 Jitsi Meet 服务器上的通话，生成摘要、决定和待办事项，使用您选择的 AI 服务，或您自己托管的模型。纪要保存在会议室里，也可以通过邮件发给会议的组织者。接下来：实时字幕和翻译。只要您不开启，它就是关闭的；在任何人开始之前，桌上屏幕会说明哪些内容会发送到哪里。",
  },
  "door-sign-https": {
    title: "门牌应用的 HTTPS",
    body: "会议室的页面可以通过 HTTPS 提供，桌上屏幕也可以设置为使用它。门牌应用与会议室之间仍然使用明文 HTTP。",
  },
  "caldav-calendars": {
    title: "使用您自己服务器上的日历",
    body: "会议室目前读取 Google Calendar 或 Microsoft 365。下一步：通过 CalDAV 读取您自己运行的服务器上的日历，例如 Nextcloud、SOGo 或 Radicale，并像另外两种一样，可以从桌上屏幕和门牌预订。",
  },
  "notes-on-your-network": {
    title: "在您自己网络上运行的会议纪要，开箱即用",
    body: "会议纪要已经可以使用您自己机器上的语音识别服务和语言模型。下一步：提供一份指南和一套现成的配置，在您的一台电脑上同时启动这两者，让会议中说的任何内容都不离开您的网络。",
  },
  "bigbluebutton": {
    title: "BigBlueButton",
    body: "像 Jitsi Meet 一样，由会议室自己加入您指定的服务器上的 BigBlueButton 会议。在您自己的服务器上开会，会议就运行在您自己的机器上。",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "加入 La Suite Meet 上的会议。La Suite Meet 是法国政府为其公务人员打造的开源视频服务，可以运行在您托管的服务器上，或您指定的服务器上。",
  },
  "building-systems": {
    title: "把会议室的状态告诉楼宇系统",
    body: "会议室是否已被预订、是否正在使用、里面有多少人，通过 MQTT 发送给 Home Assistant 或其他楼宇系统，让灯光、暖气和遮阳帘随之调整。只发送这些信息，绝不发送画面或声音。",
  },
  "fleet-alerts": {
    title: "会议室的告警和监控",
    body: "管理面板显示每间会议室的健康状况。下一步：把同样的数据提供给 Prometheus 和 Grafana，并在会议室离线时，通过 webhook 向聊天群或手机发出告警。",
  },
  "updates-from-your-mirror": {
    title: "从您掌控的来源获取更新",
    body: "会议室只有在有人按下 Update 时才安装新版本，并从 GitHub 获取。下一步：为不能连接互联网的会议室，提供从您自己网络上的镜像获取更新，以及安装您指定的版本。",
  },
  "webex": {
    title: "Webex",
    body: "由会议室自己加入 Webex 会议。目前这类会议由 Laptop mode 应对。",
  },
  "settings-in-more-languages": {
    title: "Settings（设置）支持更多语言",
    body: "门牌、电视页面和桌上屏幕的日常界面会跟随会议室的语言。Settings（设置）以及会议室软件给出的消息仍然是英文。",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "由会议室加入您自己的 Nextcloud 服务器上的 Nextcloud Talk 通话。",
  },
  "element-call": {
    title: "Element Call",
    body: "加入 Element Call 会议，即 Matrix 网络的视频通话，服务器由您自己运行。",
  },
  "jitsi-own-transcripts": {
    title: "用您的 Jitsi 服务器自己的转录生成纪要",
    body: "如果您的 Jitsi Meet 服务器已经在转录会议，会议室可以直接用这些文字生成纪要，而不必再录一遍会议。",
  },
  "signed-releases": {
    title: "签名的发布版本和组件清单",
    body: "每个版本都附有可供校验的签名，以及列出其中每个软件包的软件物料清单（SBOM），方便审查会议室里运行着什么的人。",
  },
  "notes-to-your-tools": {
    title: "把会议纪要发送到您自己的工具",
    body: "目前，纪要保存在会议室里，也可以用邮件发给会议的组织者。一个想法：把纪要发送到您选择的 Nextcloud、La Suite Docs、Outline 或聊天室，并在任何人开始之前在桌上屏幕上说明。",
  },
  "report-a-problem": {
    title: "在桌边报告问题",
    body: "桌上屏幕上的一个按钮，在您的服务台系统（例如 GLPI 或 Zammad）中创建工单，并附上会议室的状态。",
  },
};

const COPY: RoadmapCopy = {
  nav: "路线图",
  title: "接下来要做什么",
  lead: "接下来要做的事、我们正在考虑的想法，以及会议室现在已经能做的事。实话实说，没有时间表：Croom 是由使用它的人开发的。",
  next: "下一步",
  idea: "正在考虑的想法",
  shipped: "会议室现在能做什么",
  suggest: "提个建议",
  suggestBody: "缺了什么？请在 GitHub 上提交 issue。欢迎用任何语言提出想法。",
  meta: {
    title: "路线图：Croom 接下来要做什么",
    description: "Croom 是运行在 Raspberry Pi 上的开源会议室系统。它接下来的计划：在真实硬件上验证、在您自己的服务器上使用日历和会议，以及 AI 辅助。",
  },
};

export default { items: ITEMS, copy: COPY };
