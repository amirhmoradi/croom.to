import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "在真实硬件上验证",
    body: "快速上手、用 PC 作会议室主机、电视控制、Microsoft 365 日历以及在其中预订、系统软件包和 SD 卡镜像，目前只在容器中或用模拟程序测试过。会议室页面的 HTTPS、其他语言的会议室屏幕、加入 Microsoft Teams、Jitsi Meet、BigBlueButton、La Suite Meet、Nextcloud Talk 和 Element Call、会议纪要及其发送、您自己服务器上的日历（CalDAV）、发给楼宇系统的会议室状态（MQTT）、报告问题、从镜像获取更新，以及管理面板的数据和告警，也是如此。其中一些还用运行在容器中的真实服务器试过：Jitsi Meet，以及会议室如何告知 Jitsi Meet 通话它正在做纪要；用 Radicale 和 Nextcloud 试 CalDAV；用 Mosquitto 和 Home Assistant 试 MQTT；Forgejo 上的镜像；用 Prometheus、Grafana 和 ntfy 试数据和告警；发送到 GLPI 和 Zammad 的问题报告；发送到 Nextcloud 和 Webhook 接收端的会议纪要；以及在您自己的电脑上运行的会议纪要服务。会议室还用模拟的摄像头和麦克风加入过容器中的真实通话：在 BigBlueButton 4.0.2 和 Greenlight 3.9 上，有一位主持人在第二个浏览器中；在 Nextcloud Talk 上，通话中没有其他人；在 Element Call 上，分别以自己的账号和访客身份加入，只有它自己。一个真实的 La Suite Meet 1.39 对加入请求和等候室的应答与会议室的读取方式一致，但会议室还没有在那里加入过通话。Teams 只用模拟程序测试过。SD 卡镜像还从未在 Raspberry Pi 上启动过，还没有哪个会议室进入过真实的 Teams 会议，或在任何平台上进入过真人能互相听到的通话，也还没有哪个会议室用真实的麦克风做过纪要。下一步是在真实的会议室里逐一确认。",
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
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "加入 La Suite Meet 上的会议。La Suite Meet 是法国政府为其公务人员打造的开源视频服务，可以运行在您托管的服务器上，或您指定的服务器上。",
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
    body: "目前，纪要保存在会议室里，也可以用邮件发给会议的组织者。接下来：把纪要发送到您选择的 Nextcloud、La Suite Docs、Outline 或聊天室，并在任何人开始之前在桌上屏幕上说明。",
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
    description: "Croom 是运行在 Raspberry Pi 上的开源会议室系统。它接下来的计划：在真实硬件上验证、在您自己的服务器上开会、签名的发布版本，以及 AI 辅助。",
  },
};

export default { items: ITEMS, copy: COPY };
