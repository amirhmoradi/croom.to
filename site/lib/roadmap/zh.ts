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
  "webex": {
    title: "Webex",
    body: "由会议室自己加入 Webex 会议。目前这类会议由 Laptop mode 应对。",
  },
  "settings-in-more-languages": {
    title: "Settings（设置）支持更多语言",
    body: "门牌、电视页面和桌上屏幕的日常界面会跟随会议室的语言。Settings（设置）以及会议室软件给出的消息仍然是英文。",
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
    description: "Croom 是运行在 Raspberry Pi 上的开源会议室系统。它接下来的计划：在真实硬件上验证、由您选择服务商的 AI 辅助，以及加入 Webex。",
  },
};

export default { items: ITEMS, copy: COPY };
