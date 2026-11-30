import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "会议室页面支持 HTTPS",
    body: "目前会议室的页面使用明文 HTTP，所以会议室应该放在您信任的网络上。设备支持 HTTPS 之后，桌上屏幕和门牌在共用网络上也能得到保护。",
  },
  "real-hardware": {
    title: "在真实硬件上验证",
    body: "快速上手、用 PC 作会议室主机、电视控制、Microsoft 365 日历以及在其中预订、系统软件包和 SD 卡镜像，目前只在容器中或用模拟程序测试过。SD 卡镜像还从未在 Raspberry Pi 上启动过。下一步是在真实的会议室里逐一确认。",
  },
  "zoom-outside-hosts": {
    title: "由其他账号主持的 Zoom 会议，在真实会议上验证",
    body: "入会的途径已经做好：您自己的 Meeting SDK 应用，并通过 Zoom 的审核。但还没有在由外部账号主持的真实会议上验证过。",
  },
  "self-hosted-meetings": {
    title: "在您自己托管的服务上开会",
    body: "加入 Jitsi Meet，这样会议本身就可以运行在您自己的服务器上。目前会议室加入的是 Zoom 和 Google Meet，这些会议运行在它们的服务器上。",
  },
  "ai-with-your-provider": {
    title: "会议室里的 AI 辅助，服务商由您选择",
    body: "会后的笔记和摘要、实时字幕和翻译，使用您选择的 AI 服务，或您自己托管的模型。只要您不开启，它就是关闭的，页面会说明哪些内容会发送到哪里。",
  },
  "teams-webex": {
    title: "Microsoft Teams 和 Webex",
    body: "由会议室自己加入 Teams 和 Webex 会议。目前这类会议由 Laptop mode 应对。",
  },
  "screens-in-more-languages": {
    title: "会议室屏幕支持更多语言",
    body: "桌上屏幕、门牌和电视页面提供英语以外的语言。",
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
    description: "Croom 是运行在 Raspberry Pi 上的开源会议室系统。它接下来的计划：会议室页面支持 HTTPS、加入 Jitsi Meet，以及由您选择服务商的 AI 辅助。",
  },
};

export default { items: ITEMS, copy: COPY };
